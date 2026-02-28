"use client";
import Link from "next/link";
import { useMemo } from "react";
import { FaChevronRight, FaRocket, FaMagic, FaVideo } from "react-icons/fa";
import { useStagedMessages, MESSAGES } from "./hooks/useStagedMessages";
import { PhoneMockup } from "./components/PhoneMockup";

export default function LandingHero() {
  const all = useMemo(() => MESSAGES, []);
  const { visible, typing } = useStagedMessages(all);

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
        @keyframes glowRotate { 0% { filter: hue-rotate(0deg); } 100% { filter: hue-rotate(360deg); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .mesh-gradient {
          background: radial-gradient(at 0% 0%, rgba(47, 91, 255, 0.15) 0px, transparent 50%),
                      radial-gradient(at 100% 100%, rgba(147, 51, 234, 0.1) 0px, transparent 50%),
                      radial-gradient(at 100% 0%, rgba(59, 130, 246, 0.1) 0px, transparent 50%);
        }
      `}} />

      {/* Main Container - Absolute no-scroll zone */}
      <main className="relative h-screen w-full bg-[#03060c] overflow-hidden flex items-center font-sans mesh-gradient" dir="rtl">
        
        {/* Decorative Background "Orbs" */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[150px] pointer-events-none animate-pulse [animation-delay:3s]" />

        <div className="relative z-10 mx-auto max-w-[1400px] px-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 items-center">
            
            {/* LEFT SIDE: Copy & Actions (7 columns) */}
            <section className="lg:col-span-7 flex flex-col justify-center text-right">
              {/* Specialized Badge */}
              <div className="group inline-flex items-center self-start gap-3 bg-white/[0.03] border border-white/10 rounded-full pl-5 pr-2 py-1.5 mb-8 backdrop-blur-xl transition-all hover:border-blue-500/50">
                <span className="bg-blue-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-tighter">New v2.0</span>
                <span className="text-blue-100/60 text-xs font-bold">הפלטפורמה המהירה ביותר לבניית דמואים</span>
              </div>

              {/* Bold Headline */}
              <h1 className="text-white text-6xl md:text-7xl lg:text-[100px] font-black leading-[0.85] tracking-tighter mb-10">
                בונים דמו <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-200 to-indigo-500">
                  במהירות ה-AI.
                </span>
              </h1>

              {/* Minimalist Sub-headline */}
              <p className="text-slate-400 text-xl lg:text-2xl leading-relaxed max-w-2xl mb-12 font-medium">
                הפוך טרנסקריפטים ושיחות לקוח לסימולציות AS-IS ו-TO-BE אינטראקטיביות תוך שניות. לא עוד עבודה ידנית סיזיפית.
              </p>

              {/* Professional Feature Pills */}
              <div className="flex flex-wrap gap-4 mb-14">
                {[
                  { text: "Auto AS-IS", icon: <FaRocket />, color: "border-blue-500/20" },
                  { text: "AI Editor", icon: <FaMagic />, color: "border-purple-500/20" },
                  { text: "Video Export", icon: <FaVideo />, color: "border-indigo-500/20" },
                ].map((feat) => (
                  <div key={feat.text} className={`flex items-center gap-3 bg-white/[0.02] border ${feat.color} rounded-2xl px-6 py-4 backdrop-blur-md transition-all hover:bg-white/[0.05]`}>
                    <span className="text-blue-400 text-lg">{feat.icon}</span>
                    <span className="text-white/90 font-bold text-base">{feat.text}</span>
                  </div>
                ))}
              </div>

              {/* Primary Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-10">
                <Link
                  href="/import"
                  className="w-full sm:w-auto px-14 py-6 bg-blue-600 text-white rounded-2xl font-black text-2xl transition-all duration-300 hover:bg-blue-500 hover:shadow-[0_20px_60px_-10px_rgba(37,99,235,0.6)] active:scale-95 text-center"
                >
                  התחל עכשיו חינם
                </Link>

                <Link href="/studio" className="group flex items-center gap-4 text-slate-500 hover:text-white transition-all font-bold text-xl">
                  <span>צפה בדוגמאות</span>
                  <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-white group-hover:bg-white/5 transition-all">
                    <FaChevronRight className="text-xs -scale-x-100 group-hover:translate-x-[-3px] transition-transform" />
                  </div>
                </Link>
              </div>
            </section>

            {/* RIGHT SIDE: Phone Mockup (5 columns) */}
            <section className="lg:col-span-5 flex justify-center lg:justify-end items-center h-full max-h-[90vh]">
              <div className="animate-float relative scale-90 xl:scale-100 transition-transform">
                {/* Visual Accent behind phone */}
                <div className="absolute inset-0 bg-blue-500/10 blur-[100px] rounded-full -z-10" />
                <PhoneMockup visible={visible} typing={typing} />
              </div>
            </section>

          </div>
        </div>
      </main>
    </>
  );
}