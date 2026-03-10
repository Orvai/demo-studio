import React from "react";
import { Msg } from "../../types/chat";

export function TypingIndicator() {
  return (
    <div className="flex justify-end w-full">
      <div className="bg-[#202c33] rounded-[22px] px-3 py-2 flex items-center gap-1.5 shadow-sm">
        <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" />
        <span
          className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce"
          style={{ animationDelay: "0.15s" }}
        />
        <span
          className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce"
          style={{ animationDelay: "0.3s" }}
        />
      </div>
    </div>
  );
}

export function ChatBubble({
  m,
  isFirstOfSide = true,
  isLastOfSide = true,
}: {
  m: Msg;
  isFirstOfSide?: boolean;
  isLastOfSide?: boolean;
}) {
  const isSent = m.side === "sent";

  // ✅ extra left padding only for incoming (gray) bubbles to avoid first letter touching the edge
  const padClass = isSent ? "px-4 pr-[6px]" : "px-4 pr-[6px]";

  let bubbleShape = "rounded-[24px]";
  const stackT = "14px";
  const stackB = "14px";

  if (isSent) {
    if (!isFirstOfSide) bubbleShape += ` rounded-tr-[${stackT}]`;
    if (!isLastOfSide) bubbleShape += " rounded-br-[18px]";
    if (isLastOfSide) bubbleShape += ` rounded-br-[${stackB}]`;
  } else {
    if (!isFirstOfSide) bubbleShape += ` rounded-tl-[${stackT}]`;
    if (!isLastOfSide) bubbleShape += " rounded-bl-[18px]";
    if (isLastOfSide) bubbleShape += ` rounded-bl-[${stackB}]`;
  }

  return (
    <div className={`flex w-full ${isSent ? "justify-end" : "justify-start"}`}>
      <div
        className={[
          // ✅ smaller bubble width (shorter/less wide)
          "max-w-[75%]",
          padClass,
          "py-3 shadow-sm break-words",
          bubbleShape,
          isSent ? "bg-[#005c4b] text-[#e9edef]" : "bg-[#202c33] text-[#e9edef]",
          isFirstOfSide ? "mt-2" : "mt-0.5",
        ].join(" ")}
      >
        <p
          dir="rtl"
          className="text-[13px] leading-[18px] text-right font-normal whitespace-pre-wrap break-words"
        >
          {m.text}

          {/* time + ticks on the last line, pushed to the edge */}
          <span className="mt-1 inline-flex w-full items-baseline justify-between">
            <span className="opacity-0 select-none">.</span>

            <span className="inline-flex items-center gap-1 text-[#8696a0] text-[11px] font-normal whitespace-nowrap">
              {m.time}
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}
