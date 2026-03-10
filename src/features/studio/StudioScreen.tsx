"use client";

import { useState, useCallback, useRef, useEffect, type MutableRefObject, type RefObject, type Dispatch, type SetStateAction } from "react";
import StudioHeader from "./components/StudioHeader";
import AIAssistantPanel from "./components/AIAssistantPanel";
import TranscriptPanel from "./components/TranscriptPanel";
import FlowColumn from "./components/FlowColumn";
import ReplayBar from "./components/ReplayBar";
import { useStagedMessages } from "../landing/hooks/useStagedMessages";
import { parseTranscript } from "./domain/parseTranscript";
import { Msg } from "@/types/chat";

type RecorderController = {
  stop: (shouldDownload?: boolean) => void;
};

function defaultDelayMs(side: Msg["side"]) {
  return side === "sent" ? 450 : 650;
}

const headerMeta = {
  title: "Demo Studio",
  subtitle: "Kravitz — Demo #12",
};

const DEFAULT_CHAT_TITLE = "תמיכה (מקור)";

function nowTime() {
  return new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
}

async function loadHtml2Canvas() {
  return (await import("html2canvas")).default;
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type);
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function recorderOptions() {
  if (typeof MediaRecorder === "undefined") return undefined;
  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
    return { mimeType: "video/webm;codecs=vp9" };
  }
  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
    return { mimeType: "video/webm;codecs=vp8" };
  }
  if (MediaRecorder.isTypeSupported("video/webm")) {
    return { mimeType: "video/webm" };
  }
  return undefined;
}

function hideCaptureOnlyElements(clonedDoc: Document) {
  clonedDoc
    .querySelectorAll<HTMLElement>("[data-hide-on-capture='true']")
    .forEach((el) => {
      el.style.visibility = "hidden";
    });

  clonedDoc
    .querySelectorAll<HTMLElement>("[data-shift-on-capture='true']")
    .forEach((el) => {
      el.style.position = "relative";
      el.style.top = "-5px";
      el.style.left = "2px";
    });
}

function normalizeClientMessages(input: unknown, prefix: string) {
  if (!Array.isArray(input)) return [];

  return input.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];

    const candidate = item as Partial<Msg>;
    const side = candidate.side;
    if ((side !== "sent" && side !== "received") || typeof candidate.text !== "string") {
      return [];
    }

    const text = candidate.text.trim();
    if (!text) return [];

    const time =
      typeof candidate.time === "string" && /^\d{2}:\d{2}$/.test(candidate.time)
        ? candidate.time
        : "";
    const delayMs =
      typeof candidate.delayMs === "number" && candidate.delayMs >= 0
        ? candidate.delayMs
        : defaultDelayMs(side);

    return [
      {
        id: `${prefix}-${index}-${Date.now()}`,
        side,
        text,
        time,
        delayMs,
      },
    ];
  });
}

export default function StudioScreen() {
  const [editMode, setEditMode] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [chatTitle, setChatTitle] = useState(DEFAULT_CHAT_TITLE);
  const [beforeMessages, setBeforeMessages] = useState<Msg[]>([]);
  const [afterMessages, setAfterMessages] = useState<Msg[]>([]);
  const [beforeReplayRunId, setBeforeReplayRunId] = useState(0);
  const [afterReplayRunId, setAfterReplayRunId] = useState(0);
  const [beforeReplaying, setBeforeReplaying] = useState(false);
  const [afterReplaying, setAfterReplaying] = useState(false);
  const [beforePaused, setBeforePaused] = useState(false);
  const [afterPaused, setAfterPaused] = useState(false);
  const [beforeSpeed, setBeforeSpeed] = useState(1);
  const [afterSpeed, setAfterSpeed] = useState(1);
  const [beforeRecording, setBeforeRecording] = useState(false);
  const [afterRecording, setAfterRecording] = useState(false);
  const [isApplyingAfter, setIsApplyingAfter] = useState(false);
  const beforeCaptureRef = useRef<HTMLDivElement | null>(null);
  const afterCaptureRef = useRef<HTMLDivElement | null>(null);
  const beforeRecorderRef = useRef<RecorderController | null>(null);
  const afterRecorderRef = useRef<RecorderController | null>(null);
  const resolvedChatTitle = chatTitle.trim() || DEFAULT_CHAT_TITLE;

  const stopBeforeRecording = useCallback((shouldDownload = true) => {
    beforeRecorderRef.current?.stop(shouldDownload);
  }, []);

  const stopAfterRecording = useCallback((shouldDownload = true) => {
    afterRecorderRef.current?.stop(shouldDownload);
  }, []);

  useEffect(() => {
    return () => {
      stopBeforeRecording(false);
      stopAfterRecording(false);
    };
  }, [stopAfterRecording, stopBeforeRecording]);

  // ✅ useCallback: מנע יצירת functions חדשות בכל רינדור
  const handleBeforeAddMessage = useCallback((side: Msg['side'], text: string) => {
    setBeforeMessages((p) => [...p, { id: String(Date.now()), side, text, time: nowTime(), delayMs: defaultDelayMs(side) }]);
  }, []);

  const handleBeforeEditMessage = useCallback((id: string) => {
    const t = prompt("עריכת הודעה:");
    if (t) setBeforeMessages((p) => p.map((m) => m.id === id ? { ...m, text: t } : m));
  }, []);

  const handleBeforeDeleteMessage = useCallback((id: string) => {
    setBeforeMessages((p) => p.filter((m) => m.id !== id));
  }, []);

  const handleBeforeAddAfter = useCallback((id: string) => {
    const t = prompt("הוסף הודעה אחרי:");
    if (t) setBeforeMessages((p) => {
      const idx = p.findIndex((m) => m.id === id);
      if (idx === -1) return p;
      return [...p.slice(0, idx + 1), { id: String(Date.now()), side: "received", text: t, time: nowTime(), delayMs: defaultDelayMs("received") }, ...p.slice(idx + 1)];
    });
  }, []);

  const handleAfterAddMessage = useCallback((side: Msg['side'], text: string) => {
    setAfterMessages((p) => [...p, { id: String(Date.now()), side, text, time: nowTime(), delayMs: defaultDelayMs(side) }]);
  }, []);

  const handleAfterEditMessage = useCallback((id: string) => {
    const t = prompt("עריכת הודעה:");
    if (t) setAfterMessages((p) => p.map((m) => m.id === id ? { ...m, text: t } : m));
  }, []);

  const handleAfterDeleteMessage = useCallback((id: string) => {
    setAfterMessages((p) => p.filter((m) => m.id !== id));
  }, []);

  const handleAfterAddAfter = useCallback((id: string) => {
    const t = prompt("הוסף הודעה אחרי:");
    if (t) setAfterMessages((p) => {
      const idx = p.findIndex((m) => m.id === id);
      if (idx === -1) return p;
      return [...p.slice(0, idx + 1), { id: String(Date.now()), side: "received", text: t, time: nowTime(), delayMs: defaultDelayMs("received") }, ...p.slice(idx + 1)];
    });
  }, []);

  const handleBeforeReplayDone = useCallback(() => {
    setBeforeReplaying(false);
    setBeforePaused(false);
  }, []);

  const handleAfterReplayDone = useCallback(() => {
    setAfterReplaying(false);
    setAfterPaused(false);
  }, []);

  const beforeStage = useStagedMessages(
    beforeMessages,
    beforeReplayRunId,
    beforeReplaying,
    {
      speed: beforeSpeed,
      gapMs: 220,
      paused: beforePaused,
      onDone: handleBeforeReplayDone,
    },
  );

  const afterStage = useStagedMessages(
    afterMessages,
    afterReplayRunId,
    afterReplaying,
    {
      speed: afterSpeed,
      gapMs: 220,
      paused: afterPaused,
      onDone: handleAfterReplayDone,
    },
  );

  const handleBeforeReplay = useCallback(() => {
    setBeforePaused(false);
    setBeforeReplaying(true);
    setBeforeReplayRunId((x) => x + 1);
  }, []);

  const handleAfterReplay = useCallback(() => {
    setAfterPaused(false);
    setAfterReplaying(true);
    setAfterReplayRunId((x) => x + 1);
  }, []);

  const resetBeforeReplay = useCallback(() => {
    setBeforePaused(false);
    setBeforeReplaying(false);
  }, []);

  const resetAfterReplay = useCallback(() => {
    setAfterPaused(false);
    setAfterReplaying(false);
  }, []);

  const handleParseTranscript = useCallback(() => {
    const parsed = parseTranscript(transcript);
    resetBeforeReplay();
    resetAfterReplay();
    setBeforeMessages(parsed);
    setAfterMessages([]);
  }, [resetAfterReplay, resetBeforeReplay, transcript]);

  const handleClearTranscript = useCallback(() => {
    setTranscript("");
    resetBeforeReplay();
    resetAfterReplay();
    setBeforeMessages([]);
    setAfterMessages([]);
  }, [resetAfterReplay, resetBeforeReplay]);

  const handleApplyToTobe = useCallback(async ({ promptText }: { promptText?: string }) => {
    if (beforeMessages.length === 0 || isApplyingAfter) return;

    setIsApplyingAfter(true);

    try {
      const response = await fetch("/api/generate-after", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcriptRaw: transcript,
          beforeMessages,
          prompt: promptText,
        }),
      });

      if (!response.ok) {
        throw new Error(`generate-after failed with ${response.status}`);
      }

      const data = (await response.json()) as { afterMessages?: unknown };
      const normalized = normalizeClientMessages(data.afterMessages, "after");
      if (normalized.length === 0) {
        throw new Error("generate-after returned no valid messages");
      }

      resetAfterReplay();
      setAfterMessages(normalized);
    } catch (error) {
      console.error("Failed to apply TO-BE", error);
    } finally {
      setIsApplyingAfter(false);
    }
  }, [beforeMessages, isApplyingAfter, resetAfterReplay, transcript]);

  const handleSaveVersion = useCallback(() => {
    const payload = {
      transcriptRaw: transcript,
      beforeMessages,
      afterMessages,
      meta: {
        title: headerMeta.title,
        subtitle: headerMeta.subtitle,
        createdAt: new Date().toISOString(),
      },
    };

    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
      `demo-studio-${Date.now()}.json`,
    );
  }, [afterMessages, beforeMessages, transcript]);

  const capturePng = useCallback(async (ref: RefObject<HTMLDivElement | null>, prefix: string) => {
    if (!ref.current) return;

    const html2canvas = await loadHtml2Canvas();
    const canvas = await html2canvas(ref.current, {
      backgroundColor: null,
      scale: 2,
      onclone: hideCaptureOnlyElements,
    });
    const blob = await canvasToBlob(canvas, "image/png");
    if (!blob) return;

    downloadBlob(blob, `${prefix}-${Date.now()}.png`);
  }, []);

  const startRecording = useCallback(async (
    ref: RefObject<HTMLDivElement | null>,
    prefix: string,
    recorderRef: MutableRefObject<RecorderController | null>,
    setRecording: Dispatch<SetStateAction<boolean>>,
  ) => {
    if (!ref.current || recorderRef.current || typeof MediaRecorder === "undefined") return;

    const html2canvas = await loadHtml2Canvas();
    const source = ref.current;
    const firstFrame = await html2canvas(source, {
      backgroundColor: null,
      scale: 2,
      onclone: hideCaptureOnlyElements,
    });
    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = firstFrame.width;
    outputCanvas.height = firstFrame.height;

    const ctx = outputCanvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(firstFrame, 0, 0);

    const stream = outputCanvas.captureStream(15);
    const mediaRecorder = recorderOptions()
      ? new MediaRecorder(stream, recorderOptions())
      : new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    let renderInFlight: Promise<void> | null = null;
    let shouldDownload = true;
    let stopped = false;

    const drawFrame = async () => {
      if (stopped || !ref.current) return;

      const snapshot = await html2canvas(ref.current, {
        backgroundColor: null,
        scale: 2,
        onclone: hideCaptureOnlyElements,
      });

      if (stopped) return;

      if (
        outputCanvas.width !== snapshot.width ||
        outputCanvas.height !== snapshot.height
      ) {
        outputCanvas.width = snapshot.width;
        outputCanvas.height = snapshot.height;
      }

      ctx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
      ctx.drawImage(snapshot, 0, 0);
    };

    const requestFrame = () => {
      if (renderInFlight) return;
      renderInFlight = drawFrame().finally(() => {
        renderInFlight = null;
      });
    };

    const intervalId = window.setInterval(requestFrame, 1000 / 15);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      window.clearInterval(intervalId);
      stream.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      setRecording(false);

      if (!shouldDownload || chunks.length === 0) return;

      downloadBlob(
        new Blob(chunks, { type: mediaRecorder.mimeType || "video/webm" }),
        `${prefix}-${Date.now()}.webm`,
      );
    };

    mediaRecorder.start(250);
    setRecording(true);

    recorderRef.current = {
      stop: (download = true) => {
        if (stopped) return;
        stopped = true;
        shouldDownload = download;
        window.clearInterval(intervalId);

        const finalize = async () => {
          if (renderInFlight) {
            await renderInFlight;
          }
        };

        void finalize().finally(() => {
          if (mediaRecorder.state !== "inactive") {
            mediaRecorder.stop();
          }
        });
      },
    };
  }, []);

  const handleBeforeScreenshot = useCallback(() => {
    void capturePng(beforeCaptureRef, "before");
  }, [capturePng]);

  const handleAfterScreenshot = useCallback(() => {
    void capturePng(afterCaptureRef, "after");
  }, [capturePng]);

  const handleBeforeToggleRecording = useCallback(() => {
    if (beforeRecorderRef.current) {
      stopBeforeRecording();
      return;
    }

    void startRecording(
      beforeCaptureRef,
      "before",
      beforeRecorderRef,
      setBeforeRecording,
    );
  }, [startRecording, stopBeforeRecording]);

  const handleAfterToggleRecording = useCallback(() => {
    if (afterRecorderRef.current) {
      stopAfterRecording();
      return;
    }

    void startRecording(
      afterCaptureRef,
      "after",
      afterRecorderRef,
      setAfterRecording,
    );
  }, [startRecording, stopAfterRecording]);

  return (
    <div dir="rtl" className="relative min-h-screen bg-[#0A0D14] text-white flex flex-col font-sans overflow-x-hidden">
      {/* תפאורת רקע יוקרתית */}
      <div className="pointer-events-none absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.1),transparent_70%)]" />
      <div className="pointer-events-none absolute -right-[10%] top-[10%] h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -left-[10%] top-[30%] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[120px]" />

      {/* Header */}
      <StudioHeader
        meta={headerMeta}
        editMode={editMode}
        onToggleEditMode={() => setEditMode((v) => !v)}
        onSaveVersion={handleSaveVersion}
      />

      {/* אזור התוכן המרכזי */}
      <main className="z-10 mx-auto flex w-full max-w-[1920px] flex-1 flex-col px-4 pt-8 pb-8 sm:px-6 lg:px-8">
        
        {/* קונטיינר החלוקה: Flex קשיח שמכריח 2 עמודות במסכים גדולים */}
        <div className="flex flex-col lg:flex-row w-full gap-6 xl:gap-8 flex-1 items-stretch">
          
          {/* ========================================== */}
          {/* צד ימין (Transcript + AS-IS)                */}
          {/* ========================================== */}
          <section className="flex flex-col w-full lg:w-1/2 min-w-0 flex-1 overflow-hidden rounded-[32px] border border-white/5 bg-white/[0.02] p-6 shadow-2xl backdrop-blur-xl">
            
            {/* Transcript Panel */}
            <div className="w-full h-[260px] lg:h-[300px] shrink-0 mb-6">
              <TranscriptPanel
                value={transcript}
                onChange={setTranscript}
                onParse={handleParseTranscript}
                onClear={handleClearTranscript}
              />
            </div>

            <div className="mb-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3 shadow-inner">
              <label
                htmlFor="studio-chat-title"
                className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-dark-300"
              >
                כותרת צ׳אט
              </label>
              <input
                id="studio-chat-title"
                dir="rtl"
                type="text"
                value={chatTitle}
                onChange={(e) => setChatTitle(e.target.value)}
                placeholder={DEFAULT_CHAT_TITLE}
                className="w-full rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-right text-xs text-white placeholder-dark-500 shadow-inner transition-all focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
              />
            </div>

            {/* Before Phone */}
            <div className="relative w-full min-h-0 flex-1">
              <FlowColumn
                title="Before (AS-IS)"
                badge="Original"
                editMode={editMode}
                headerTitle={resolvedChatTitle}
                messages={beforeMessages}
                stagedMessages={beforeStage.visible}
                stagedTyping={beforeStage.typing}
                isReplaying={beforeReplaying}
                captureRef={beforeCaptureRef}
                captureId="before-phone"
                onAddMessage={handleBeforeAddMessage}
                onEditMessage={handleBeforeEditMessage}
                onDeleteMessage={handleBeforeDeleteMessage}
                onAddAfter={handleBeforeAddAfter}
              />
            </div>

            <div className="mt-auto border-t border-white/5 pt-4">
              <ReplayBar
                progress={beforeStage.progress}
                speed={beforeSpeed}
                isReplaying={beforeReplaying}
                paused={beforePaused}
                recording={beforeRecording}
                onReplay={handleBeforeReplay}
                onTogglePause={() => setBeforePaused((p) => !p)}
                onScreenshot={handleBeforeScreenshot}
                onToggleRecording={handleBeforeToggleRecording}
                onSpeedChange={setBeforeSpeed}
              />
            </div>
          </section>

          {/* ========================================== */}
          {/* צד שמאל (AI Assistant + TO-BE)             */}
          {/* ========================================== */}
          <section className="relative flex flex-col w-full lg:w-1/2 min-w-0 flex-1 overflow-hidden rounded-[32px] border border-blue-500/20 bg-blue-900/[0.04] p-6 shadow-[0_0_50px_-20px_rgba(59,130,246,0.2)] backdrop-blur-xl">
            
            {/* הילה כחולה עדינה */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

            {/* AI Panel */}
            <div className="w-full h-[260px] lg:h-[300px] shrink-0 mb-6">
              <AIAssistantPanel
                onApplyToTobe={handleApplyToTobe}
                isApplying={isApplyingAfter}
              />
            </div>

            {/* After Phone */}
            <div className="relative w-full min-h-0 flex-1">
              <FlowColumn
                title="After (TO-BE)"
                badge="AI Optimized"
                editMode={editMode}
                headerTitle={resolvedChatTitle}
                messages={afterMessages}
                stagedMessages={afterStage.visible}
                stagedTyping={afterStage.typing}
                isReplaying={afterReplaying}
                captureRef={afterCaptureRef}
                captureId="after-phone"
                onAddMessage={handleAfterAddMessage}
                onEditMessage={handleAfterEditMessage}
                onDeleteMessage={handleAfterDeleteMessage}
                onAddAfter={handleAfterAddAfter}
              />
            </div>

            <div className="mt-auto border-t border-white/5 pt-4">
              <ReplayBar
                progress={afterStage.progress}
                speed={afterSpeed}
                isReplaying={afterReplaying}
                paused={afterPaused}
                recording={afterRecording}
                onReplay={handleAfterReplay}
                onTogglePause={() => setAfterPaused((p) => !p)}
                onScreenshot={handleAfterScreenshot}
                onToggleRecording={handleAfterToggleRecording}
                onSpeedChange={setAfterSpeed}
              />
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
