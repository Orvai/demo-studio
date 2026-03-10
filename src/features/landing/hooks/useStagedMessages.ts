import { useEffect, useRef, useState } from "react";
import { Msg } from "../../../types/chat";

// pre-defined sequence of messages used by the landing hero
export const MESSAGES: Msg[] = [
  { id: "1", side: "sent", text: "מה קורה?", time: "14:23", delayMs: 450 },
  { id: "2", side: "sent", text: "צריך לעשות דמו לפני ואחרי לקרביץ עד סוף היום", time: "14:24", delayMs: 700 },
  { id: "3", side: "received", text: "קצת עבודת נמלים ואתה שם", time: "14:25", delayMs: 650 },
  { id: "4", side: "received", text: "אל תתיאש!", time: "14:25", delayMs: 700 },
  { id: "5", side: "sent", text: "חבל שאין איזה כלי שאפשר לעשות את זה בצורה אוטמטית", time: "14:26", delayMs: 700 },
  { id: "6", side: "sent", text: "זה יכל לחסוך כלכך הרבה זמן לי ולעובדים", time: "14:26", delayMs: 650 },
];

type UseStagedMessagesOptions = {
  speed?: number;
  gapMs?: number;
  paused?: boolean;
  onDone?: () => void;
};

export function useStagedMessages(
  all: Msg[],
  runId: number,
  enabled: boolean,
  opts?: UseStagedMessagesOptions,
) {
  const [visible, setVisible] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [progress, setProgress] = useState(0);

  const latestAllRef = useRef(all);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const speedRef = useRef(opts?.speed ?? 1);
  const pausedRef = useRef(opts?.paused ?? false);
  const resumeWaitersRef = useRef<Array<() => void>>([]);
  const scaledElapsedRef = useRef(0);
  const lastFrameAtRef = useRef(0);
  const runTotalMsRef = useRef(0);
  const startTickerRef = useRef<(() => void) | null>(null);

  const speed = opts?.speed && opts.speed > 0 ? opts.speed : 1;
  const gapMs = opts?.gapMs ?? 220;
  const paused = opts?.paused ?? false;
  const onDone = opts?.onDone;
  const totalMs = all.reduce(
    (sum, msg) => sum + (msg.delayMs ?? 650) + gapMs,
    0,
  );

  useEffect(() => {
    latestAllRef.current = all;
  }, [all]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const stopTicker = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
    const resolveResumeWaiters = () => {
      const waiters = resumeWaitersRef.current.splice(0);
      waiters.forEach((resolve) => resolve());
    };
    const currentProgress = () =>
      runTotalMsRef.current === 0
        ? 1
        : clamp(scaledElapsedRef.current / runTotalMsRef.current);

    const wasPaused = pausedRef.current;
    pausedRef.current = paused;

    if (!enabled) {
      if (!wasPaused && paused) {
        stopTicker();
      }
      return;
    }

    if (!wasPaused && paused) {
      if (lastFrameAtRef.current > 0) {
        scaledElapsedRef.current +=
          (performance.now() - lastFrameAtRef.current) * speedRef.current;
      }
      stopTicker();
      setProgress(currentProgress());
      return;
    }

    if (wasPaused && !paused) {
      lastFrameAtRef.current = performance.now();
      resolveResumeWaiters();
      startTickerRef.current?.();
    }
  }, [enabled, paused]);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const queue = latestAllRef.current;

    const stopTicker = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
    const resolveResumeWaiters = () => {
      const waiters = resumeWaitersRef.current.splice(0);
      waiters.forEach((resolve) => resolve());
    };
    const currentProgress = () =>
      runTotalMsRef.current === 0
        ? 1
        : clamp(scaledElapsedRef.current / runTotalMsRef.current);

    const startTicker = () => {
      if (pausedRef.current || rafRef.current !== null) return;

      lastFrameAtRef.current = performance.now();

      const updateProgress = (now: number) => {
        if (cancelled || pausedRef.current) {
          stopTicker();
          return;
        }

        const delta = now - lastFrameAtRef.current;
        lastFrameAtRef.current = now;
        scaledElapsedRef.current += delta * speedRef.current;
        setProgress(currentProgress());
        rafRef.current = requestAnimationFrame(updateProgress);
      };

      rafRef.current = requestAnimationFrame(updateProgress);
    };

    startTickerRef.current = startTicker;

    const waitForResume = () =>
      new Promise<void>((resolve) => {
        if (!pausedRef.current) {
          resolve();
          return;
        }

        resumeWaitersRef.current.push(resolve);
      });

    const waitUntil = async (targetMs: number) => {
      while (!cancelled && scaledElapsedRef.current < targetMs) {
        if (pausedRef.current) {
          await waitForResume();
          continue;
        }

        await new Promise<void>((resolve) => {
          timeoutRef.current = setTimeout(resolve, 40);
        });
      }
    };

    (async () => {
      setVisible([]);
      setTyping(false);
      setProgress(0);
      scaledElapsedRef.current = 0;
      runTotalMsRef.current = queue.reduce(
        (sum, msg) => sum + (msg.delayMs ?? 650) + gapMs,
        0,
      );
      stopTicker();
      startTicker();

      if (queue.length === 0) {
        setProgress(1);
        stopTicker();
        onDone?.();
        return;
      }

      let cursor = 0;

      for (const msg of queue) {
        if (cancelled) return;

        setTyping(true);
        cursor += msg.delayMs ?? 650;
        await waitUntil(cursor);

        if (cancelled) return;

        setTyping(false);
        setVisible((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
        );

        cursor += gapMs;
        await waitUntil(cursor);
      }

      setTyping(false);
      setProgress(1);
      stopTicker();

      if (!cancelled) {
        onDone?.();
      }
    })();

    return () => {
      cancelled = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      stopTicker();
      startTickerRef.current = null;
      resolveResumeWaiters();
    };
  }, [runId, enabled, gapMs, onDone]);

  return { visible, typing, progress, totalMs };
}
