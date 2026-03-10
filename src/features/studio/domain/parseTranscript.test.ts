import assert from "node:assert/strict";
import test from "node:test";
import { parseTranscript } from "./parseTranscript.ts";

test("ignores noisy header before the first valid timestamp block", () => {
  const raw = [
    "Gemini Transcript Analysis",
    "Turn on screen reader support",
    "Or Transcript",
    "",
    "[25/01/2026 22:36:48]",
    "yotambib :",
    "שלום",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:36:48",
      side: "sent",
      text: "שלום",
      time: "22:36",
      delayMs: 450,
    },
  ]);
});

test("deduplicates repeated transcript blocks", () => {
  const raw = [
    "[25/01/2026 22:36:48]",
    "Bot :",
    "שלום, איך אפשר לעזור?",
    "",
    "[25/01/2026 22:36:57]",
    "yotambib :",
    "אני צריך עזרה בהזמנה",
    "",
    "[25/01/2026 22:36:48]",
    "Bot :",
    "שלום,   איך אפשר לעזור?",
    "",
    "[25/01/2026 22:36:57]",
    "yotambib :",
    "אני צריך עזרה בהזמנה",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:36:48",
      side: "received",
      text: "שלום, איך אפשר לעזור?",
      time: "22:36",
      delayMs: 650,
    },
    {
      id: "1-25/01/2026-22:36:57",
      side: "sent",
      text: "אני צריך עזרה בהזמנה",
      time: "22:36",
      delayMs: 450,
    },
  ]);
});

test("keeps multiline customer messages", () => {
  const raw = [
    "[25/01/2026 22:37:01]",
    "yotambib :",
    "שלום,",
    "צריך עזרה",
    "",
    "יש לי [SERIAL_NUMBER]",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:37:01",
      side: "sent",
      text: "שלום,\nצריך עזרה\n\nיש לי [SERIAL_NUMBER]",
      time: "22:37",
      delayMs: 450,
    },
  ]);
});

test("keeps multiline bot messages", () => {
  const raw = [
    "[25/01/2026 22:37:10]",
    "Bot :",
    "בשמחה.",
    "בדקתי את ההזמנה [LINK]",
    "אנא אשרו מספר טלפון [PHONE]",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:37:10",
      side: "received",
      text: "בשמחה.\nבדקתי את ההזמנה [LINK]\nאנא אשרו מספר טלפון [PHONE]",
      time: "22:37",
      delayMs: 650,
    },
  ]);
});

test("supports mixed speaker names with existing side mapping", () => {
  const raw = [
    "[25/01/2026 22:37:20]",
    "[NAME]:",
    "היי",
    "",
    "[25/01/2026 22:37:29]",
    "Bot :",
    "שלום",
    "",
    "[25/01/2026 22:37:38]",
    "Rivka :",
    "בדיקה",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:37:20",
      side: "received",
      text: "היי",
      time: "22:37",
      delayMs: 650,
    },
    {
      id: "1-25/01/2026-22:37:29",
      side: "received",
      text: "שלום",
      time: "22:37",
      delayMs: 650,
    },
    {
      id: "2-25/01/2026-22:37:38",
      side: "sent",
      text: "בדיקה",
      time: "22:37",
      delayMs: 450,
    },
  ]);
});

test("filters trailing footer metadata after chat content", () => {
  const raw = [
    "[25/01/2026 22:38:01]",
    "Rivka :",
    "הטיפול הושלם",
    "Commbox Object Id: 55331",
    "Commbox Ticket Link: https://example.com",
    "Summarise this data",
    "Gemini Transcript Analysis",
    "Turn on screen reader support",
    "To enable screen reader support, press Ctrl+Alt+Z",
    "Work offline and don’t miss a beat",
    "Access your Docs, Sheets and Slides files...",
    "Not recommended on public or shared computers. Show more",
    "Or Transcript",
    "100%",
    "B2",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:38:01",
      side: "sent",
      text: "הטיפול הושלם",
      time: "22:38",
      delayMs: 450,
    },
  ]);
});

test("skips placeholder-only bot messages", () => {
  const raw = [
    "[25/01/2026 22:38:20]",
    "Bot :",
    "הגיבו...",
    "",
    "[25/01/2026 22:38:31]",
    "yotambib :",
    "היי",
  ].join("\n");

  assert.deepStrictEqual(parseTranscript(raw), [
    {
      id: "0-25/01/2026-22:38:31",
      side: "sent",
      text: "היי",
      time: "22:38",
      delayMs: 450,
    },
  ]);
});
