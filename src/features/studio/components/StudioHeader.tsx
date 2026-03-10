"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaDownload, FaPlus, FaRegBookmark } from "react-icons/fa";

type Props = {
  meta: { title: string; subtitle: string };
  editMode: boolean;
  onToggleEditMode: () => void;
  onSaveVersion: () => void;
};

export default function StudioHeader({
  meta,
  editMode,
  onToggleEditMode,
  onSaveVersion,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <header
      dir="ltr"
      className="sticky top-0 z-50 border-b border-white/6 bg-dark-900/72 shadow-[0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl"
    >
      <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="text-base sm:text-lg font-semibold text-white">{meta.title}</div>
            <div className="text-dark-400 text-xs sm:text-sm font-light">{meta.subtitle}</div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">

            <div className="flex items-center gap-2 rounded-lg border border-white/6 bg-dark-700/40 px-3 py-2">
              <span className="text-xs text-dark-300">Edit Mode</span>
              <button
                onClick={onToggleEditMode}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  editMode ? "bg-blue-600" : "bg-dark-600"
                }`}
                aria-pressed={editMode}
              >
                <span
                  className={`absolute left-[2px] top-[2px] h-4 w-4 rounded-full bg-white transition-transform ${
                    editMode ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <button
              onClick={onSaveVersion}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-dark-300 transition-colors hover:bg-dark-700/50 hover:text-white"
              title="Snapshot for history & compare"
            >
              <FaRegBookmark />
              Save Version
            </button>

            <div className="relative" ref={ref}>
              <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-dark-300 transition-colors hover:bg-dark-700/50 hover:text-white"
                title="Export to Screenshot / Video / JSON"
              >
                <FaDownload />
                Export
                <FaChevronDown className="text-[10px]" />
              </button>

              {open && (
                <div className="absolute left-0 top-full mt-1 w-36 overflow-hidden rounded-xl border border-dark-700/60 bg-dark-800/95 shadow-2xl backdrop-blur-xl">
                  <button className="w-full px-4 py-2 text-left text-xs text-dark-200 hover:bg-dark-700/80">Screenshot</button>
                  <button className="w-full px-4 py-2 text-left text-xs text-dark-200 hover:bg-dark-700/80">Video</button>
                  <button className="w-full px-4 py-2 text-left text-xs text-dark-200 hover:bg-dark-700/80">JSON</button>
                </div>
              )}
            </div>

            <button
              onClick={() => {}}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-dark-300 transition-colors hover:bg-dark-700/50 hover:text-white"
              title="Create new demo project"
            >
              <FaPlus />
              New Demo
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
