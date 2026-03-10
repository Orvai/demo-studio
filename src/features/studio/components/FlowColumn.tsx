"use client";

import { useState, type RefObject } from "react";
import { PhoneMockup } from "@/design-system/components/PhoneMockup";
import { Msg } from "@/types/chat";

type Side = "sent" | "received";

type Props = {
  title: string;
  badge?: string;
  editMode: boolean;
  headerTitle?: string;
  messages: Msg[];
  stagedMessages?: Msg[];
  stagedTyping?: boolean;
  isReplaying?: boolean;
  captureRef?: RefObject<HTMLDivElement | null>;
  captureId?: string;
  onAddMessage: (side: Side, text: string) => void;
  onEditMessage: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onAddAfter: (id: string) => void;
};

export default function FlowColumn({
  title,
  badge,
  editMode,
  headerTitle,
  messages,
  stagedMessages,
  stagedTyping,
  isReplaying = false,
  captureRef,
  captureId,
  onAddMessage,
  onEditMessage,
  onDeleteMessage,
  onAddAfter,
}: Props) {
  const [role, setRole] = useState<"Bot" | "Customer" | "Agent">("Bot");
  const [text, setText] = useState("");
  const msgs = isReplaying ? stagedMessages ?? [] : messages;
  const typing = isReplaying ? !!stagedTyping : false;

  const roleToSide: Record<typeof role, Side> = {
    Bot: "received",
    Customer: "sent",
    Agent: "received",
  };

  return (
    <div className="w-full min-w-0 flex flex-col h-full">
      {/* Column Header */}
      <div className="flex items-center justify-between w-full mb-4 px-1">
        <h2 className="text-base font-semibold text-white tracking-wide drop-shadow-sm">{title}</h2>
        {badge && (
          <span className="px-2.5 py-1 bg-white/5 text-dark-200 text-[10px] font-bold uppercase tracking-wider rounded-full border border-white/10 shadow-sm backdrop-blur-sm">
            {badge}
          </span>
        )}
      </div>

      {/* Editor Panel (Visible only in editMode) */}
      {editMode && (
        <div className="w-full mb-6 space-y-3">
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md shadow-lg">
            <div className="text-[10px] text-dark-400 mb-3 font-bold uppercase tracking-wider">Add Message</div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "Bot" | "Customer" | "Agent")}
                className="flex-shrink-0 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs font-medium text-white outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50"
              >
                <option>Bot</option>
                <option>Customer</option>
                <option>Agent</option>
              </select>

              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                type="text"
                placeholder="הקלידו הודעה..."
                className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-xs text-white placeholder-dark-500 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 shadow-inner"
              />

              <button
                onClick={() => {
                  if (!text.trim()) return;
                  onAddMessage(roleToSide[role], text.trim());
                  setText("");
                }}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-xs font-semibold text-white transition-all shadow-sm"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phone Area */}
      <div className="relative flex w-full min-w-0 flex-1 justify-center pt-2">
        <div
          ref={captureRef}
          data-capture={captureId}
          className="h-[500px] w-[252px] sm:h-[520px] sm:w-[264px]"
        >
          <PhoneMockup
            visible={msgs}
            typing={typing}
            headerTitle={headerTitle}
            editMode={editMode}
            onEditMessage={onEditMessage}
            onDeleteMessage={onDeleteMessage}
            onAddAfter={onAddAfter}
          />
        </div>
      </div>
    </div>
  );
}
