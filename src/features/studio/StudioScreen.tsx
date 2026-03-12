"use client";

import { useState, useCallback, useRef, useEffect, type MutableRefObject, type RefObject, type Dispatch, type SetStateAction } from "react";
import StudioHeader from "./components/StudioHeader";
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

export default function StudioScreen() {
  const [editMode, setEditMode] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [chatTitle, setChatTitle] = useState(DEFAULT_CHAT_TITLE);
  const [beforeMessages, setBeforeMessages] = useState<Msg[]>([]);
  const [beforeReplayRunId, setBeforeReplayRunId] = useState(0);
  const [beforeReplaying, setBeforeReplaying] = useState(false);
  const [beforePaused, setBeforePaused] = useState(false);
  const [beforeSpeed, setBeforeSpeed] = useState(1);
  const [beforeRecording, setBeforeRecording] = useState(false);
  const beforeCaptureRef = useRef<HTMLDivElement | null>(null);
  const beforeRecorderRef = useRef<RecorderController | null>(null);
  const resolvedChatTitle = chatTitle.trim() || DEFAULT_CHAT_TITLE;

  const stopBeforeRecording = useCallback((shouldDownload = true) => {
    beforeRecorderRef.current?.stop(shouldDownload);
  }, []);

  useEffect(() => {
    return () => {
      stopBeforeRecording(false);
    };
  }, [stopBeforeRecording]);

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

  const handleBeforeReplayDone = useCallback(() => {
    setBeforeReplaying(false);
    setBeforePaused(false);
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

  const handleBeforeReplay = useCallback(() => {
    setBeforePaused(false);
    setBeforeReplaying(true);
    setBeforeReplayRunId((x) => x + 1);
  }, []);

  const resetBeforeReplay = useCallback(() => {
    setBeforePaused(false);
    setBeforeReplaying(false);
  }, []);

  const handleParseTranscript = useCallback(() => {
    const parsed = parseTranscript(transcript);
    resetBeforeReplay();
    setBeforeMessages(parsed);
  }, [resetBeforeReplay, transcript]);

  const handleClearTranscript = useCallback(() => {
    setTranscript("");
    resetBeforeReplay();
    setBeforeMessages([]);
  }, [resetBeforeReplay]);

  const handleSaveVersion = useCallback(() => {
    const payload = {
      transcriptRaw: transcript,
      beforeMessages,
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
  }, [beforeMessages, transcript]);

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
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[32px] border border-white/5 bg-white/[0.02] p-6 shadow-2xl backdrop-blur-xl">
          <div className="mb-6 h-[260px] w-full shrink-0 lg:h-[300px]">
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

          <div className="relative min-h-0 w-full flex-1">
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
      </main>
    </div>
  );
}
