"use client";

import { useState } from "react";
import { FaCheck, FaPaperPlane, FaSync, FaLightbulb } from "react-icons/fa";

type ApplyToTobePayload = {
  promptText?: string;
};

type Props = {
  onApplyToTobe?: (payload: ApplyToTobePayload) => void;
  isApplying?: boolean;
};

export default function AIAssistantPanel({ onApplyToTobe, isApplying = false }: Props) {
  const [text, setText] = useState("");
  const submit = () => onApplyToTobe?.({ promptText: text.trim() || undefined });

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-blue-950/[0.15] border border-blue-500/20 shadow-inner">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-500/20 bg-blue-900/[0.1] px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <FaLightbulb className="text-sm text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
          <h3 className="text-sm font-semibold text-blue-50 tracking-wide">AI Assistant</h3>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-2 py-1 border border-green-500/20">
          <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_5px_rgba(74,222,128,0.8)]" />
          <span className="text-[10px] font-medium text-green-400 uppercase tracking-wider">Online</span>
        </div>
      </div>

      {/* Chat Area */}
      <div dir="rtl" className="flex-1 min-h-0 space-y-4 overflow-y-auto px-4 py-4 custom-scrollbar">
        <div className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-white/[0.04] border border-white/[0.05] px-3.5 py-2.5 text-right text-xs text-dark-100 shadow-sm backdrop-blur-sm">
            תקצר את ההודעות ותשאל מספר הזמנה מוקדם
          </div>
        </div>
        <div className="flex justify-start">
          <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-gradient-to-br from-blue-600/20 to-cyan-500/10 border border-blue-500/30 px-3.5 py-2.5 text-right text-xs leading-relaxed text-blue-50 shadow-[0_4px_20px_-5px_rgba(59,130,246,0.15)] backdrop-blur-md">
            בטח! עדכנתי את השיחה. ההודעה הראשונה עכשיו קצרה ושואלת ישירות את מספר ההזמנה.
          </div>
        </div>
        <div className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-white/[0.04] border border-white/[0.05] px-3.5 py-2.5 text-right text-xs text-dark-100 shadow-sm backdrop-blur-sm">
            מעולה, תודה!
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div dir="rtl" className="px-4 pb-3">
        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar-hide">
          {["קצר ויותר ישיר", "איסוף פרטים חסרים", "ניסוח יותר שירותי", "handoff לנציג"].map((t) => (
            <button
              key={t}
              onClick={() => setText(t)}
              className="shrink-0 rounded-full border border-blue-500/20 bg-blue-900/20 px-3 py-1.5 text-[10px] font-medium text-blue-200 transition-all hover:bg-blue-600/30 hover:text-white hover:border-blue-400/50"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div dir="rtl" className="border-t border-blue-500/20 bg-blue-900/[0.05] px-4 py-3 backdrop-blur-md">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <textarea
              dir="rtl"
              className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5 text-right text-xs text-white placeholder-dark-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/50 shadow-inner"
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="כתוב מה לשנות… למשל: 'תקצר את ההודעות'"
            />
          </div>
          <button
            onClick={submit}
            disabled={isApplying}
            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500 hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-60"
          >
            <FaPaperPlane className="text-xs mr-1" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={submit}
            disabled={isApplying}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 px-3 py-1.5 text-[11px] font-semibold text-blue-300 transition-all hover:bg-blue-600/40 hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            <FaCheck />
            {isApplying ? "Applying..." : "Apply to TO-BE"}
          </button>
          <button
            onClick={submit}
            disabled={isApplying}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-dark-300 transition-colors hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            <FaSync />
            Regenerate
          </button>
        </div>
      </div>
    </div>
  );
}
