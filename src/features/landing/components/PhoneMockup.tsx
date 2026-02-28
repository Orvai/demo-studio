import React from "react";
import { FaBatteryFull, FaMicrophone, FaSignal, FaWifi, FaArrowLeft, FaVideo, FaPhone, FaEllipsisV, FaSmile, FaPaperclip, FaCamera, FaUser } from "react-icons/fa";
import { Msg } from "../../../types/chat";
import { ChatBubble, TypingIndicator } from "./ChatBubble";

export function PhoneMockup({ visible, typing }: { visible: Msg[], typing: boolean }) {
  return (
    <div className="flex justify-center items-center w-full py-10" style={{ perspective: "1200px" }}>
      {/* iPhone 15 Pro Hardware Body */}
      <div 
        className="relative w-[340px] h-[680px] bg-gradient-to-br from-[#2a2a2c] to-[#1a1a1c] rounded-[48px] p-2.5 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]"
        style={{ transform: 'rotateY(-8deg) rotateX(2deg)' }}
      >
        {/* Glass reflex highlight for premium feel */}
        <div className="absolute inset-0 rounded-[48px] bg-gradient-to-tr from-white/8 to-transparent pointer-events-none" />

        {/* Screen Container - overflow-hidden ensures no content leaks */}
        <div className="w-full h-full bg-[#0b141a] rounded-[45px] overflow-hidden flex flex-col relative">
          
          {/* Floating Dynamic Island */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-32 h-7 bg-black rounded-full z-50 shadow-md" />

          {/* Status Bar - flex-none */}
          <div className="flex-none pt-10 pb-3 bg-[#202c33] z-40 px-6">
            <div className="flex justify-between items-center text-white/90 text-xs font-semibold tracking-wide">
              <span>9:41</span>
              <div className="flex items-center gap-1">
                <FaSignal size={11} /> 
                <FaWifi size={11} /> 
                <FaBatteryFull size={11} />
              </div>
            </div>
          </div>

          {/* WhatsApp Header - flex-none */}
          <div className="flex-none bg-[#202c33] px-3 py-3 border-b border-[#2a3f4b] z-40">
            <div className="flex items-center gap-3">
              <FaArrowLeft className="text-[#aebac1] text-lg cursor-pointer" />
              <div className="w-10 h-10 bg-[#6a7175] rounded-full flex items-center justify-center flex-shrink-0">
                <FaUser className="text-white/70 text-lg" />
              </div>
              <div className="flex-1 text-right min-w-0">
                <h3 className="text-[#e9edef] font-semibold text-[15px] truncate">צוות פיתוח</h3>
                <p className="text-[#8696a0] text-[12px] font-light">מחובר כעת</p>
              </div>
              <div className="flex items-center gap-3 text-[#aebac1] flex-shrink-0">
                <FaVideo size={16} className="cursor-pointer hover:opacity-80" />
                <FaPhone size={16} className="cursor-pointer hover:opacity-80" />
                <FaEllipsisV size={16} className="cursor-pointer hover:opacity-80" />
              </div>
            </div>
          </div>

          {/* Chat Area - flex-1 with scroll */}
          <div className="flex-1 overflow-y-auto relative p-4 flex flex-col justify-end gap-2" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(134,150,160,0.2) transparent' }}>
            {/* WhatsApp Doodle Background Pattern */}
            <div 
              className="absolute inset-0 opacity-[0.05] pointer-events-none"
              style={{ 
                backgroundImage: `url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Cpath d=%22M10,50 Q30,10 50,50 T90,50%22 stroke=%22white%22 fill=%22none%22/%3E%3Ccircle cx=%2225%22 cy=%2275%22 r=%225%22 fill=%22white%22 opacity=%220.5%22/%3E%3C/svg%3E')`,
                backgroundSize: '200px 200px'
              }} 
            />
            
            <div className="relative z-10 flex flex-col gap-2">
              {visible.map((m) => (
                <ChatBubble key={m.id} m={m} />
              ))}
              {typing && <TypingIndicator />}
            </div>
          </div>

          {/* Input Area - flex-none */}
          <div className="flex-none bg-[#0b141a] p-3 pb-5 flex items-center gap-3 border-t border-[#2a3f4b]">
            <div className="flex-1 bg-[#2a3942] rounded-full h-10 flex items-center px-4 gap-2">
              <FaSmile className="text-[#8696a0] text-xl cursor-pointer hover:opacity-70" />
              <div className="text-[#8696a0] text-sm flex-1 text-right font-light">הודעה</div>
              <FaPaperclip className="text-[#8696a0] text-lg cursor-pointer hover:opacity-70 -rotate-45" />
            </div>
            <div className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center text-white shadow-md cursor-pointer hover:bg-[#00935c] transition-colors flex-shrink-0">
              <FaMicrophone size={18} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}