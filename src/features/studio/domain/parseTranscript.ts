import type { Msg } from "@/types/chat";

const TIMESTAMP_RE = /^\[(\d{2}\/\d{2}\/\d{4}) (\d{2}):(\d{2}):(\d{2})\]\s*$/;
const SPEAKER_RE = /^(.+?)\s*:\s*$/;

const NOISE_PREFIXES = [
  "commbox",
  "ticket link",
  "summarise",
  "gemini transcript",
  "turn on screen reader",
  "to enable screen reader",
  "work offline and don't miss a beat",
  "work offline and don’t miss a beat",
  "access your docs, sheets and slides files",
  "not recommended on public or shared computers",
  "commbox object id:",
  "commbox ticket link:",
];

const NOISE_EXACT = new Set([
  "הגיבו...",
  "הגיבו…",
  "summarise this data",
  "gemini transcript analysis",
  "or transcript",
  "100%",
  "b2",
]);

const NOISE_PATTERNS = [
  /^to enable screen reader support,\s*press/i,
  /^access your docs,\s*sheets and slides files/i,
  /^not recommended on public or shared computers\.\s*show more/i,
];

function defaultDelayMs(side: Msg["side"]) {
  return side === "sent" ? 450 : 650;
}

function normalizeForMatch(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function normalizeForDedupe(value: string) {
  return value
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function isNoiseLine(line: string) {
  const normalized = normalizeForMatch(line);
  if (!normalized) return false;

  if (NOISE_EXACT.has(normalized)) return true;
  if (NOISE_PREFIXES.some((prefix) => normalized.startsWith(prefix))) return true;

  return NOISE_PATTERNS.some((pattern) => pattern.test(normalized));
}

function sideFromSpeaker(name: string): Msg["side"] {
  const normalized = name.trim();

  if (normalized === "Bot") return "received";
  if (/^\[.+\]$/.test(normalized)) return "received";

  return "sent";
}

function normalizeBody(lines: string[]) {
  const normalized: string[] = [];
  let hasContent = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (isNoiseLine(trimmed)) continue;

    if (!trimmed) {
      if (hasContent && normalized[normalized.length - 1] !== "") {
        normalized.push("");
      }
      continue;
    }

    normalized.push(trimmed);
    hasContent = true;
  }

  while (normalized[normalized.length - 1] === "") {
    normalized.pop();
  }

  return normalized.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function parseTranscript(raw: string): Msg[] {
  if (!raw.trim()) return [];

  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const messages: Msg[] = [];
  const dedupe = new Set<string>();
  let current:
    | {
        timestamp: string;
        time: string;
        speaker: string;
        body: string[];
      }
    | null = null;

  const finalize = () => {
    if (!current) return;

    const text = normalizeBody(current.body);
    if (!text) {
      current = null;
      return;
    }

    const side = sideFromSpeaker(current.speaker);
    const dedupeKey = [
      current.timestamp,
      normalizeForDedupe(current.speaker),
      normalizeForDedupe(text),
    ].join("|");
    if (dedupe.has(dedupeKey)) {
      current = null;
      return;
    }

    dedupe.add(dedupeKey);
    messages.push({
      id: `${messages.length}-${current.timestamp}`,
      side,
      text,
      time: current.time,
      delayMs: defaultDelayMs(side),
    });

    current = null;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const timestampMatch = line.trim().match(TIMESTAMP_RE);

    if (timestampMatch) {
      finalize();

      let speakerIndex = i + 1;
      while (speakerIndex < lines.length && !lines[speakerIndex].trim()) {
        speakerIndex += 1;
      }

      if (speakerIndex >= lines.length) break;

      const speakerMatch = lines[speakerIndex].trim().match(SPEAKER_RE);
      if (!speakerMatch) {
        i = speakerIndex - 1;
        continue;
      }

      current = {
        timestamp: `${timestampMatch[1]}-${timestampMatch[2]}:${timestampMatch[3]}:${timestampMatch[4]}`,
        time: `${timestampMatch[2]}:${timestampMatch[3]}`,
        speaker: speakerMatch[1].trim(),
        body: [],
      };

      i = speakerIndex;
      continue;
    }

    if (!current) {
      continue;
    }

    current.body.push(line);
  }

  finalize();

  return messages;
}
