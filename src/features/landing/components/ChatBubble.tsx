import React from "react";
import { Msg } from "../../../types/chat";

export function TypingIndicator() {
  return (
    <div className="flex justify-start w-full">
      <div className="bg-[#202c33] rounded-2xl rounded-tr-none px-3 py-2 flex items-center gap-1.5 shadow-sm">
        <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" />
        <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
        <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
      </div>
    </div>
  );
}

export function ChatBubble({ m }: { m: Msg }) {
  const isSent = m.side === "sent";
  return (
    <div className={`flex w-full ${isSent ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] px-3 py-1.5 shadow-sm relative font-light ${
          isSent 
            ? "bg-[#005c4b] text-[#e9edef] rounded-[18px] rounded-tr-none" 
            : "bg-[#202c33] text-[#e9edef] rounded-[18px] rounded-tl-none"
        }`}>
        <p className="text-[14px] leading-[20px] text-right font-light tracking-normal whitespace-pre-wrap">
          {m.text}
        </p>
        <div className="flex items-center justify-end gap-1.5 mt-1">
          <span className="text-[#8696a0] text-[11px] font-light">{m.time}</span>
          {isSent && (
            <svg viewBox="0 0 16 16" width="14" height="14" className="text-[#53bdeb] fill-current flex-shrink-0">
              <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 11-1.06-1.06L12.72 4.22a.75.75 0 011.06 0z" />
              <path d="M6.03 9.03a.75.75 0 010 1.06L2.31 13.81a.75.75 0 11-1.06-1.06l3.72-3.72a.75.75 0 011.06 0z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}