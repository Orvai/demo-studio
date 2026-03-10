"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useStagedMessages, MESSAGES } from "./hooks/useStagedMessages";
import { PhoneMockup } from "../../design-system/components/PhoneMockup";

export default function LandingHero() {
  const router = useRouter();
  const { visible, typing } = useStagedMessages(MESSAGES, 0, true);
  const [isLaunching, setIsLaunching] = useState(false);
  const launchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (launchTimeoutRef.current) clearTimeout(launchTimeoutRef.current);
    };
  }, []);

  function handleLaunchToStudio(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (isLaunching) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push("/studio");
      return;
    }

    setIsLaunching(true);
    launchTimeoutRef.current = setTimeout(() => {
      router.push("/studio");
    }, 820);
  }

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(-0.35deg); }
          50% { transform: translateY(-12px) rotate(0.15deg); }
        }
        @keyframes launchOverlayIn {
          0% { opacity: 0; filter: blur(10px); }
          100% { opacity: 1; filter: blur(0px); }
        }
        @keyframes launchLineDraw {
          0% { transform: scaleX(0); transform-origin: right; opacity: 0.35; }
          100% { transform: scaleX(1); transform-origin: right; opacity: 1; }
        }
        @keyframes launchRocketFly {
          0% { transform: translate3d(8vw, 8px, 0) rotate(-8deg); opacity: 0; }
          12% { opacity: 1; }
          55% { transform: translate3d(-36vw, -10px, 0) rotate(-4deg); opacity: 1; }
          100% { transform: translate3d(-84vw, 2px, 0) rotate(0deg); opacity: 1; }
        }
        @keyframes shine {
          0% { transform: translateX(-150%) skewX(-25deg); }
          100% { transform: translateX(250%) skewX(-25deg); }
        }

        .animate-float { animation: float 8s ease-in-out infinite; }
        .animate-launch-overlay { animation: launchOverlayIn 300ms ease-out forwards; }
        .animate-launch-line { animation: launchLineDraw 640ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-launch-rocket { animation: launchRocketFly 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        
        .text-balance-custom {
            text-wrap: balance;
        }
      `,
        }}
      />

      <main className="relative h-screen w-full overflow-hidden bg-[#030303] font-sans selection:bg-sky-500/30" dir="ltr">
        
        {/* Grain/Noise Overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />

        {/* Background Glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] h-[50%] w-[50%] rounded-full bg-sky-900/10 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] h-[50%] w-[50%] rounded-full bg-blue-900/10 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[800px] rounded-full bg-sky-500/5 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto ... max-w-7xl ... pt-10 lg:pt-16 pb-10 lg:pb-0">
          
          {/* New Unified Top Title */}
          <div className="text-center max-w-4xl mx-auto mb-10 lg:mb-16">
            <h1 className="text-5xl font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-7xl lg:text-[90px] text-white">
              בונים דמו ללקוח תוך דקות
            </h1>
          </div>

          {/* Two-Column Grid for Phone and content */}
          <div className="grid h-full w-full grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16">
            
            {/* Left Side: Mockup (moved further left) */}
            <div className="relative flex h-full items-center justify-center lg:justify-start order-2 lg:order-1 lg:w-3/4 -translate-y-16">
              <div className="absolute inset-0 -m-20 rounded-full bg-sky-500/10 blur-[120px] opacity-50" />
              <div className="animate-float relative z-20">
                <PhoneMockup
                  visible={visible}
                  typing={typing}
                  headerTitle="David Tiff"
                />
              </div>
            </div>

            {/* Right Side: Content (with button, further right) */}
            <section dir="rtl" className="flex max-w-xl flex-col items-center gap-6 text-center lg:items-end lg:text-right order-1 lg:order-2">
              <p className="max-w-xl text-lg leading-relaxed text-zinc-400 sm:text-xl">
                מעלים transcript, מלטשים את ה-flow עם AI, ומוציאים הדגמה מלוטשת עם Before/After, Replay ו-Export. הכל מהיר, אלגנטי ומוכן לשליחה ללקוח.
              </p>
              
              {/* --- The Premium Vivid Button (Now Far Right) --- */}
              <div className="relative group/btn inline-flex">
                {/* Massive Ambient Glow behind the button */}
                <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 opacity-60 blur-2xl transition-all duration-500 group-hover/btn:opacity-100 group-hover/btn:blur-3xl" />
                
                {/* Container to handle the scale animation smoothly */}
                <div className="relative transition-transform duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.2)] group-hover/btn:-translate-y-1 group-active/btn:translate-y-0 group-active/btn:scale-[0.97]">
                  
                  <Link
                    href="/studio"
                    onClick={handleLaunchToStudio}
                    aria-disabled={isLaunching}
                    className={[
                      "relative flex items-center justify-start gap-4 sm:gap-6",
                      "h-16 sm:h-20 p-2 sm:p-3 pr-8 sm:pr-12", // Less padding on left for the circle, more on right
                      "min-w-[320px] sm:min-w-[380px]",
                      "rounded-full", // Pill shape
                      
                      /* The Vivid Gradient Background */
                      "bg-gradient-to-r from-[#005aff] via-[#6366f1] to-[#a855f7]",
                      
                      /* Inner reflection for that 3D glossy look */
                      "border border-white/20",
                      "shadow-[inset_0_2px_4px_rgba(255,255,255,0.3),0_8px_32px_rgba(0,0,0,0.5)]",
                      
                      "overflow-hidden transition-all duration-500",
                      isLaunching ? "opacity-80 pointer-events-none grayscale-[0.5]" : "cursor-pointer",
                      "!no-underline"
                    ].join(" ")}
                  >
                    {/* Diagonal Glass Shine Effect */}
                    <div className="absolute inset-0 -translate-x-[150%] skew-x-[-25deg] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover/btn:animate-[shine_1.5s_ease-in-out_infinite]" />

                    {/* The Action Icon (Big white circle on the left) */}
                    <div className="relative z-10 flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-white to-[#e2e8f0] shadow-[inset_0_-2px_5px_rgba(0,0,0,0.15),0_4px_10px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover/btn:scale-105">
                       {isLaunching ? (
                          <div className="h-5 w-5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
                       ) : (
                          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-blue-700 transition-transform duration-300 group-hover/btn:-translate-x-1">
                             <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                       )}
                    </div>

                    {/* Text Content */}
                    <div className="relative z-10 flex flex-col items-center flex-grow leading-tight" dir="ltr">
                      <span className="text-white text-[19px] sm:text-[22px] font-bold tracking-tight drop-shadow-md">
                        Open Demo Studio
                      </span>
                      <span className="text-white/90 text-[13px] sm:text-[14px] font-medium tracking-wide mt-0.5" dir="rtl">
                        2 דקות לדמו • בוא נתחיל
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Launch overlay (Rocket Sequence) */}
        <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[999] ${isLaunching ? "opacity-100" : "opacity-0"}`}>
          <div className={`absolute inset-0 bg-[#03060c] ${isLaunching ? "animate-launch-overlay" : ""}`} />
          <div className="absolute inset-0 flex items-center">
            <div className="relative w-full px-[8vw]">
              <div className="absolute left-[8vw] right-[8vw] top-1/2 h-px -translate-y-1/2 overflow-hidden bg-white/10">
                <span
                  className={`block h-full w-full bg-gradient-to-l from-sky-300/80 via-white/65 to-transparent ${
                    isLaunching ? "animate-launch-line" : "scale-x-0"
                  }`}
                />
              </div>
              <div
                className={`absolute right-[8vw] top-1/2 -translate-y-1/2 text-white ${
                  isLaunching ? "animate-launch-rocket" : "translate-x-[10%] opacity-0"
                }`}
              >
                <svg viewBox="0 0 64 32" className="h-7 w-14 -scale-x-100" fill="none" aria-hidden="true">
                  <path
                    d="M58 16c-7.26-8.53-17.12-12.8-29.6-12.8H18.4L8 13.6v4.8l10.4 10.4h10C40.88 28.8 50.74 24.53 58 16Z"
                    fill="url(#rocket-body)"
                  />
                  <path d="M18.4 3.2 26 11.2H8L18.4 3.2Zm0 25.6L26 20.8H8l10.4 8Z" fill="#7DD3FC" fillOpacity="0.9" />
                  <circle cx="34.5" cy="16" r="3.5" fill="#08111E" />
                  <path d="M8 13.6 3.5 11l1.2 5-1.2 5L8 18.4" fill="#F59E0B" />
                  <defs>
                    <linearGradient id="rocket-body" x1="58" y1="16" x2="8" y2="16" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#F8FAFC" />
                      <stop offset="1" stopColor="#7DD3FC" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
