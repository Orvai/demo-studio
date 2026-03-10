"use client";

import { FaCamera, FaPause, FaPlay, FaVideo } from "react-icons/fa";
import { FaCircleStop } from "react-icons/fa6";

type ReplayBarProps = {
  progress: number;
  speed: number;
  isReplaying: boolean;
  paused: boolean;
  recording: boolean;
  onReplay: () => void;
  onTogglePause: () => void;
  onScreenshot: () => void;
  onToggleRecording: () => void;
  onSpeedChange: (s: number) => void;
};

const SPEEDS = [0.5, 1, 2] as const;

export default function ReplayBar({
  progress,
  speed,
  isReplaying,
  paused,
  recording,
  onReplay,
  onTogglePause,
  onScreenshot,
  onToggleRecording,
  onSpeedChange,
}: ReplayBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const progressPercent = clampedProgress * 100;

  return (
    <div dir="ltr" className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-xl">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onReplay}
            type="button"
            aria-label="Replay"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <FaPlay />
            <span>{isReplaying ? "Replay Again" : "Replay"}</span>
          </button>

          <button
            onClick={onTogglePause}
            type="button"
            disabled={!isReplaying}
            className={[
              "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
              isReplaying
                ? "bg-white/8 text-white hover:bg-white/12"
                : "cursor-not-allowed bg-white/5 text-white/35",
            ].join(" ")}
          >
            {paused ? <FaPlay /> : <FaPause />}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>

          <button
            onClick={onScreenshot}
            type="button"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white/8 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/12"
          >
            <FaCamera />
            <span>Screenshot</span>
          </button>

          <button
            onClick={onToggleRecording}
            type="button"
            className={[
              "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
              recording
                ? "bg-red-500/20 text-red-200 hover:bg-red-500/30"
                : "bg-white/8 text-white hover:bg-white/12",
            ].join(" ")}
          >
            {recording ? <FaCircleStop /> : <FaVideo />}
            <span>{recording ? "Stop Video" : "Video"}</span>
          </button>
        </div>

        <div
          className="h-px w-full bg-white/5"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative h-2 flex-1 rounded-full bg-white/8">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 to-blue-500"
                style={{ width: `${progressPercent}%` }}
              />
              <div
                className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-sky-400 shadow-[0_0_0_4px_rgba(14,165,233,0.15)]"
                style={{ transform: `translateX(calc(${progressPercent}% - 6px)) translateY(-50%)` }}
              />
            </div>
            <span className="w-10 text-right text-xs font-medium tabular-nums text-white/65">
              {Math.round(progressPercent)}%
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {SPEEDS.map((option) => {
              const active = option === speed;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSpeedChange(option)}
                  className={[
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "border-sky-400/60 bg-sky-500/15 text-sky-300"
                      : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10",
                  ].join(" ")}
                >
                  {option}x
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
