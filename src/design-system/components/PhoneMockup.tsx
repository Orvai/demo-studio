import { useEffect, useRef } from "react";
import {
  FaBatteryFull,
  FaCamera,
  FaChevronRight,
  FaMicrophone,
  FaPlus,
  FaWifi,
  FaVideo,
  FaPhone,
  FaUser,
  FaEdit,
  FaTrash,
  FaGripVertical,
} from "react-icons/fa";
import { Msg } from "../../types/chat";
import { ChatBubble, TypingIndicator } from "./ChatBubble";

type PhoneMockupProps = {
  visible: Msg[];
  typing: boolean;

  // Studio overrides (optional)
  headerTitle?: string;
  editMode?: boolean;
  onEditMessage?: (id: string) => void;
  onDeleteMessage?: (id: string) => void;
  onAddAfter?: (id: string) => void;
};

export function PhoneMockup({
  visible,
  typing,
  headerTitle = "קרביץ - בוט",
  editMode = false,
  onEditMessage,
  onDeleteMessage,
  onAddAfter,
}: PhoneMockupProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: editMode ? "auto" : "smooth",
    });
  }, [editMode, visible.length]);

  return (
    <div
      dir="ltr"
      className="flex h-full w-full items-center justify-center"
      style={{ perspective: "1200px" }}
    >
      {/* iPhone 16 Pro Hardware Body */}
      <div
        className="relative h-[500px] w-[252px] rounded-[52px] bg-gradient-to-br from-zinc-900 to-black p-[7px] ring-1 ring-white/10 shadow-[0_30px_72px_rgba(0,0,0,0.34),0_8px_18px_rgba(0,0,0,0.5)] sm:h-[520px] sm:w-[264px]"
        style={{ transform: "rotateY(-6deg) rotateX(2deg)" }}
      >
        {/* Polished glass reflex - premium feel */}
        <div className="pointer-events-none absolute inset-0 rounded-[52px] bg-gradient-to-tr from-white/10 to-transparent" />

        {/* Screen Container */}
        <div className="relative h-full w-full overflow-hidden rounded-[47px] bg-[#0b141a] flex flex-col">
          <div className="relative z-[70] h-[92px] shrink-0">
            {/* Dynamic Island */}
            <div className="absolute left-1/2 top-2.5 z-[120] h-[30px] w-[110px] -translate-x-1/2 rounded-[18px] bg-black shadow-[0_4px_14px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.04)]" />

            {/* Scrim - hard cover for anything scrolling under the header */}
            <div className="pointer-events-none absolute left-0 right-0 top-0 z-[95] h-[80px] bg-[#0b141a]" />

            {/* Status Bar */}
            <div className="absolute left-[14px] right-[14px] top-[8px] z-[115] h-5">
              <div className="flex h-full items-center justify-between text-[12px] font-medium tracking-wide text-white/90">
                <span>13:06</span>
                <div className="flex items-center gap-1.5 text-white/90">
                  <FaWifi size={10} />
                  <FaBatteryFull size={10} />
                </div>
              </div>
            </div>

            {/* WhatsApp Nav Bar */}
            <div className="absolute left-3 right-3 top-[38px] z-[110] h-11">
              <div className="flex h-full items-center gap-2">
                <div className="flex w-[72px] flex-none justify-start">
                  <div className="flex h-[34px] w-[72px] items-center justify-center gap-[18px] rounded-full border border-white/10 bg-white/10 px-3 text-white/85 backdrop-blur-md">
                    <FaVideo size={18} className="cursor-pointer hover:opacity-80" />
                    <FaPhone size={18} className="cursor-pointer hover:opacity-80" />
                  </div>
                </div>

                <div className="flex h-full min-w-0 flex-1 items-center justify-center px-2">
                  <h3
                    dir="rtl"
                    data-shift-on-capture="true"
                    className="relative -top-px left-px max-w-full whitespace-nowrap text-center text-[16px] font-semibold leading-[20px] text-white/95"
                  >
                    {headerTitle}
                  </h3>
                </div>

                <div className="flex w-[72px] flex-none items-center justify-end gap-2.5">
                  <div className="flex h-[30px] w-[30px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-blue-700 ring-1 ring-white/10">
                    <FaUser className="text-sm text-white" />
                  </div>
                  <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/85 backdrop-blur-md">
                    <FaChevronRight size={14} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div
            ref={scrollRef}
            className="relative flex-1 min-h-0 overflow-y-auto px-3 pb-3 pt-2"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(134,150,160,0.2) transparent",
            }}
          >
            {/* WhatsApp-style doodle pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage: `url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22 viewBox=%220 0 160 160%22%3E%3Cg stroke=%22white%22 stroke-width=%221.6%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22 fill=%22none%22 opacity=%220.95%22%3E%3Cpath d=%22M20 38c10-8 22-8 32 1 7 7 7 18 0 25-8 8-21 8-29 0-9-8-9-21-1-29l8-8%22/%3E%3Cpath d=%22M104 28c12 0 22 10 22 22s-10 22-22 22-22-10-22-22c0-6 2-11 6-15l6-7 4 7%22/%3E%3Cpath d=%22M32 108c0-10 8-18 18-18h18v18c0 10-8 18-18 18s-18-8-18-18Z%22/%3E%3Cpath d=%22M100 94c10-8 24-7 33 2l-8 8 7 8c-9 9-24 10-34 1-9-9-9-24 2-34Z%22/%3E%3Cpath d=%22M68 32l10 5-2 11-11 2-5-10 8-8Z%22/%3E%3Cpath d=%22M120 126l7-6 8 6-3 9h-10l-2-9Z%22/%3E%3Cpath d=%22M22 74h14m-7-7v14%22/%3E%3Cpath d=%22M74 126h16m-8-8v16%22/%3E%3Cpath d=%22M124 78c3-3 8-3 11 0s3 8 0 11-8 3-11 0-3-8 0-11Z%22/%3E%3C/g%3E%3C/svg%3E')`,
                backgroundSize: "160px 160px",
              }}
            />
            <div className="relative z-10 flex min-h-full flex-col justify-end px-0.5 pb-1 pt-2">
              {visible.map((m, idx) => {
                const isFirstOfSide = idx === 0 || visible[idx - 1].side !== m.side;
                const isLastOfSide =
                  idx === visible.length - 1 || visible[idx + 1].side !== m.side;

                return (
                  <div key={m.id} className="relative group">
                    {editMode && (
                      <div className="absolute -top-8 left-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                        <div className="flex items-center gap-1 bg-black/70 border border-white/10 rounded-lg px-2 py-1 shadow-xl">
                          <button
                            type="button"
                            className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"
                            title="גרור"
                          >
                            <FaGripVertical className="text-white/80 text-sm" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditMessage?.(String(m.id))}
                            className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"
                            title="ערוך"
                          >
                            <FaEdit className="text-white/80 text-sm" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onAddAfter?.(String(m.id))}
                            className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"
                            title="הוסף אחרי"
                          >
                            <FaPlus className="text-white/80 text-sm" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteMessage?.(String(m.id))}
                            className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"
                            title="מחק"
                          >
                            <FaTrash className="text-white/80 text-sm" />
                          </button>
                        </div>
                      </div>
                    )}

                    <ChatBubble
                      m={m}
                      isFirstOfSide={isFirstOfSide}
                      isLastOfSide={isLastOfSide}
                    />
                  </div>
                );
              })}
              {typing && <TypingIndicator />}
            </div>
          </div>

          {/* Input Area */}
          <div className="z-40 flex flex-none items-center gap-2 px-4 pb-[14px] pt-1">
            <div className="flex h-[40px] flex-1 items-center gap-2 rounded-full border border-white/5 bg-[#202c33]/95 px-2.5 backdrop-blur-sm">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-[#d1d7db] backdrop-blur-sm transition-opacity hover:opacity-80"
              >
                <FaPlus size={12} />
              </button>
              <div
                dir="rtl"
                data-hide-on-capture="true"
                className="flex h-full flex-1 items-center justify-end text-right text-xs font-light leading-[16px] text-[#aebac1]"
              >
                הודעה
              </div>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-[#d1d7db] backdrop-blur-sm transition-opacity hover:opacity-80"
              >
                <FaCamera size={12} />
              </button>
            </div>

            <div className="flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-full bg-[#00a884] text-white shadow-md transition-colors hover:bg-[#00935c]">
              <FaMicrophone size={13} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
