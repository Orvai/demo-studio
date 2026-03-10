"use client";

import { FaCheckCircle, FaFile, FaMagic, FaUpload, FaTrashAlt } from "react-icons/fa";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onParse: () => void;
  onClear: () => void;
};

export default function TranscriptPanel({ value, onChange, onParse, onClear }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-white/[0.02] border border-white/[0.05] p-4 shadow-inner">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/5 border border-white/10">
            <FaFile className="text-[10px] text-dark-200" />
          </div>
          <h3 className="text-sm font-semibold text-white tracking-wide">Transcript</h3>
        </div>
        
        {/* Status indicator */}
        <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-2 py-1 border border-white/5">
           <FaCheckCircle className="text-[10px] text-dark-400" />
           <span className="text-[9px] font-medium text-dark-300 uppercase">Ready</span>
        </div>
      </div>

      <textarea
        dir="rtl"
        className="mb-3 min-h-0 flex-1 resize-none rounded-xl border border-white/[0.08] bg-black/20 px-4 py-3 text-right text-xs text-dark-100 placeholder-dark-500 shadow-inner transition-all focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/20 custom-scrollbar"
        placeholder="הדבק כאן את תמליל השיחה המקורי..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <button
            onClick={onParse}
            className="flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/10 px-3 py-1.5 text-[11px] font-medium text-white transition-all hover:bg-white/20 hover:shadow-lg"
          >
            <FaMagic className="text-blue-400" />
            Parse
          </button>
          <button className="flex items-center gap-1.5 rounded-lg bg-transparent border border-white/5 px-3 py-1.5 text-[11px] font-medium text-dark-300 transition-all hover:bg-white/5 hover:text-white">
            <FaUpload />
            Upload
          </button>
        </div>

        <button
          onClick={onClear}
          className="group flex h-7 w-7 items-center justify-center rounded-lg hover:bg-red-500/10 transition-colors"
          title="Clear Transcript"
        >
          <FaTrashAlt className="text-[11px] text-dark-500 group-hover:text-red-400 transition-colors" />
        </button>
      </div>
    </div>
  );
}