import { useEffect, useState } from "react";
import { Msg } from "../../../types/chat";

// pre-defined sequence of messages used by the landing hero
export const MESSAGES: Msg[] = [
  { id: "1", side: "sent", text: "וואי… דמו לקרביץ עד היום 💀", time: "14:23", delayMs: 450 },
  { id: "2", side: "sent", text: "אין לי זמן לבנות AS-IS / TO-BE ידנית.", time: "14:24", delayMs: 700 },
  { id: "3", side: "received", text: "הגעת למקום הנכון 🚀", time: "14:25", delayMs: 650 },
  { id: "4", side: "received", text: "תעלה טרנקסקריפט ונייצר דמו.", time: "14:25", delayMs: 700 },
  { id: "5", side: "received", text: "Before/After + Replay בלייב.", time: "14:26", delayMs: 700 },
  { id: "6", side: "received", text: "יאללה, בוא נתחיל.", time: "14:26", delayMs: 650 },
];

export function useStagedMessages(all: Msg[]) {
  const [visible, setVisible] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    let mounted = true;
    let t: ReturnType<typeof setTimeout> | null = null;

    async function run() {
      setVisible([]);
      setTyping(false);

      for (const msg of all) {
        if (!mounted) return;

        setTyping(true);
        await new Promise<void>((resolve) => {
          t = setTimeout(() => resolve(), msg.delayMs);
        });

        if (!mounted) return;

        setTyping(false);
        setVisible((prev) => [...prev, msg]);

        await new Promise<void>((resolve) => {
          t = setTimeout(() => resolve(), 220);
        });
      }
      setTyping(false);
    }

    run();

    return () => {
      mounted = false;
      if (t) clearTimeout(t);
    };
  }, [all]);

  return { visible, typing };
}
