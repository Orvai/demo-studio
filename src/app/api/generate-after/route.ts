import { NextRequest, NextResponse } from "next/server";
import { Msg } from "@/types/chat";

type GenerateAfterPayload = {
  transcriptRaw?: string;
  beforeMessages?: unknown;
  prompt?: string;
};

type GeneratedShape = {
  afterMessages?: unknown;
  meta?: Record<string, unknown>;
};

function defaultDelayMs(side: Msg["side"]) {
  return side === "sent" ? 450 : 650;
}

function isMsgSide(value: unknown): value is Msg["side"] {
  return value === "sent" || value === "received";
}

function normalizeMessages(input: unknown, prefix: string): Msg[] {
  if (!Array.isArray(input)) return [];

  return input.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];

    const candidate = item as Partial<Msg>;
    if (!isMsgSide(candidate.side) || typeof candidate.text !== "string") return [];

    const text = candidate.text.trim();
    if (!text) return [];

    const time =
      typeof candidate.time === "string" && /^\d{2}:\d{2}$/.test(candidate.time)
        ? candidate.time
        : "";
    const delayMs =
      typeof candidate.delayMs === "number" && candidate.delayMs >= 0
        ? candidate.delayMs
        : defaultDelayMs(candidate.side);

    return [
      {
        id: `${prefix}-${index}-${Date.now()}`,
        side: candidate.side,
        text,
        time,
        delayMs,
      },
    ];
  });
}

function shortenText(text: string, maxLength = 160) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function improveReceivedText(text: string, index: number, prompt?: string) {
  const normalized = shortenText(text);
  const promptHint = prompt?.toLowerCase() ?? "";

  if (index === 0 && promptHint.includes("מספר הזמנה")) {
    return "שלום, בשמחה. כדי לבדוק מהר, אפשר מספר הזמנה?";
  }

  if (/מוקד השירות סגור|סגור כעת/.test(normalized)) {
    return "מוקד השירות סגור כרגע. אפשר להשאיר פרטים ונחזור אליך ביום העסקים הבא.";
  }

  if (/הגיבו|נא לבחור|בחרו/.test(normalized)) {
    return "כדי להתקדם מהר, כתבו בקצרה במה אפשר לעזור.";
  }

  if (/נשמח לעזור|שלום/.test(normalized)) {
    return "שלום, אשמח לעזור. כדי לטפל מהר, אפשר מספר הזמנה או טלפון לחזרה?";
  }

  return normalized;
}

function buildFallbackAfter(beforeMessages: Msg[], prompt?: string): Msg[] {
  return beforeMessages.map((msg, index) => {
    if (msg.side === "sent") {
      return {
        ...msg,
        id: `fallback-${index}-${Date.now()}`,
      };
    }

    return {
      ...msg,
      id: `fallback-${index}-${Date.now()}`,
      text: improveReceivedText(msg.text, index, prompt),
      delayMs: defaultDelayMs("received"),
    };
  });
}

async function generateWithOpenAI(payload: {
  transcriptRaw: string;
  beforeMessages: Msg[];
  prompt?: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You improve a customer-support conversation. Return only valid JSON with the shape {\"afterMessages\": Msg[], \"meta\": {...}}. Each Msg must include side, text, optional time HH:MM, and optional delayMs. Keep chronology, keep customer intent, and improve agent/bot clarity and brevity.",
        },
        {
          role: "user",
          content: JSON.stringify(payload),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("OpenAI returned an empty response");
  }

  return JSON.parse(content) as GeneratedShape;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as GenerateAfterPayload | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const transcriptRaw =
    typeof body.transcriptRaw === "string" ? body.transcriptRaw : "";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : undefined;
  const beforeMessages = normalizeMessages(body.beforeMessages, "before");

  if (beforeMessages.length === 0) {
    return NextResponse.json(
      { error: "beforeMessages is required" },
      { status: 400 },
    );
  }

  try {
    const generated =
      (await generateWithOpenAI({ transcriptRaw, beforeMessages, prompt })) ??
      {
        afterMessages: buildFallbackAfter(beforeMessages, prompt),
        meta: { source: "fallback" },
      };

    const afterMessages = normalizeMessages(generated.afterMessages, "after");
    if (afterMessages.length === 0) {
      throw new Error("No valid afterMessages returned");
    }

    return NextResponse.json({
      afterMessages,
      meta: generated.meta ?? {},
    });
  } catch (error) {
    return NextResponse.json({
      afterMessages: buildFallbackAfter(beforeMessages, prompt),
      meta: {
        source: "fallback",
        reason: error instanceof Error ? error.message : "Unknown error",
      },
    });
  }
}
