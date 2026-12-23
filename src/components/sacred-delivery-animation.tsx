"use client";

import React from "react";
import { Truck, ShieldCheck } from "lucide-react";

export type DeliveryJourneyStage = "preparing" | "verifying" | "confirmed" | "attention";

const JOURNEY_CHAPTERS = [
  { key: "preparing", label: "Packing" },
  { key: "payment", label: "Payment" },
  { key: "verifying", label: "Verifying live" },
  { key: "confirmed", label: "Confirmed" },
] as const;

const JOURNEY_COPY: Record<DeliveryJourneyStage, { chapter: number; caption: string }> = {
  preparing: { chapter: 0, caption: "Packing your parcel and reserving your items…" },
  verifying: { chapter: 2, caption: "Payment received. Checking it live with Razorpay…" },
  confirmed: { chapter: 3, caption: "Order confirmed. Your parcel is on its way!" },
  attention: { chapter: 2, caption: "Still confirming your payment. Please don’t pay again." },
};

/**
 * Video-style mascot delivery scene. The HM mascot drives the delivery truck through a
 * Coimbatore landscape; scenes follow the real payment stages passed in `stage`.
 * Pure SVG + CSS transforms (no canvas, no video file), so it starts instantly and
 * respects prefers-reduced-motion.
 */
export function MascotDeliveryJourney({ stage }: { stage: DeliveryJourneyStage }) {
  const [elapsed, setElapsed] = React.useState(0);
  React.useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { chapter, caption } = JOURNEY_COPY[stage];
  const arrived = stage === "confirmed";
  const paused = stage === "attention";
  const progress = arrived ? 100 : stage === "preparing" ? 22 : stage === "attention" ? 70 : 72;
  const clock = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div
      className={`hm-film relative w-full overflow-hidden bg-[#1F1A17] ${arrived ? "is-arrived" : ""} ${paused ? "is-paused" : ""} ${stage === "preparing" ? "is-loading" : ""}`}
      role="img"
      aria-label={`Delivery animation: ${caption}`}
    >
      <style jsx>{`
        .hm-stage { position: relative; height: 210px; overflow: hidden; background: linear-gradient(180deg, #fbe3bd 0%, #fdf1dc 55%, #fff8ec 100%); }
        @media (min-width: 640px) { .hm-stage { height: 232px; } }
        .hm-layer { position: absolute; left: 0; width: 200%; display: flex; will-change: transform; }
        .hm-layer > svg { width: 50%; flex-shrink: 0; display: block; }
        .hm-far { bottom: 64px; height: 92px; animation: hmScroll 26s linear infinite; }
        .hm-mid { bottom: 52px; height: 118px; animation: hmScroll 11s linear infinite; }
        .hm-road { bottom: 0; height: 56px; animation: hmScroll 1.1s linear infinite; }
        .hm-near { bottom: 0; height: 40px; animation: hmScroll 3.2s linear infinite; z-index: 4; }
        @keyframes hmScroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }

        .hm-sun { position: absolute; right: 14%; top: 20px; width: 46px; height: 46px; border-radius: 9999px; background: radial-gradient(circle, #f6d27a 0%, #f0c969 55%, rgba(240,201,105,0) 72%); box-shadow: 0 0 40px 18px rgba(240,201,105,0.35); }
        .hm-bird { position: absolute; top: 34px; left: 100%; animation: hmBird 9s linear infinite; }
        @keyframes hmBird { from { transform: translateX(0); } to { transform: translateX(-140vw); } }

        .hm-truck { position: absolute; left: 50%; bottom: 26px; width: 240px; margin-left: -165px; z-index: 3; transition: transform 1.4s cubic-bezier(0.22, 1, 0.36, 1); }
        @media (min-width: 640px) { .hm-truck { width: 290px; margin-left: -190px; } }
        .hm-truck-bob { animation: hmBob 0.42s ease-in-out infinite; transform-origin: 50% 100%; }
        @keyframes hmBob { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-2px) rotate(-0.4deg); } }
        :global(.hm-wheel) { transform-box: fill-box; transform-origin: center; animation: hmSpin 0.5s linear infinite; }
        @keyframes hmSpin { to { transform: rotate(360deg); } }
        :global(.hm-driver) { transform-box: fill-box; transform-origin: 50% 100%; animation: hmNod 1.6s ease-in-out infinite; }
        @keyframes hmNod { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-1px) rotate(-3deg); } }
        .hm-puff { position: absolute; left: 2px; bottom: 14px; width: 12px; height: 12px; border-radius: 9999px; background: #e9dcc6; opacity: 0; animation: hmPuff 1s ease-out infinite; }
        .hm-puff.p2 { animation-delay: 0.33s; width: 9px; height: 9px; bottom: 20px; }
        .hm-puff.p3 { animation-delay: 0.66s; width: 7px; height: 7px; bottom: 10px; }
        @keyframes hmPuff { 0% { opacity: 0.85; transform: translate(0, 0) scale(0.6); } 100% { opacity: 0; transform: translate(-34px, -10px) scale(1.6); } }

        /* Scene 1: parcel drops into the cargo box while the order is reserved */
        .hm-drop { position: absolute; left: 34%; top: 0; width: 26px; height: 22px; opacity: 0; z-index: 2; }
        .is-loading .hm-drop { animation: hmDrop 1.8s cubic-bezier(0.5, 0, 0.75, 0) infinite; }
        @keyframes hmDrop { 0% { opacity: 0; transform: translateY(-40px) rotate(-12deg); } 15% { opacity: 1; } 70% { opacity: 1; transform: translateY(40px) rotate(4deg); } 100% { opacity: 0; transform: translateY(46px) rotate(0); } }

        /* Scene 3: arrival at the customer's home */
        .hm-house { position: absolute; right: 4%; bottom: 44px; width: 120px; z-index: 2; transform: translateX(160%); transition: transform 1.4s cubic-bezier(0.22, 1, 0.36, 1); }
        .hm-handoff { position: absolute; right: calc(4% + 54px); bottom: 50px; width: 22px; height: 20px; z-index: 5; opacity: 0; }
        .hm-tick { position: absolute; right: calc(4% + 40px); bottom: 150px; z-index: 6; opacity: 0; transform: scale(0.3); }
        .is-arrived .hm-layer, .is-arrived .hm-truck-bob, .is-arrived :global(.hm-wheel), .is-arrived .hm-puff, .is-arrived .hm-bird { animation-play-state: paused; }
        .is-arrived .hm-puff { opacity: 0; }
        .is-arrived .hm-house { transform: translateX(0); }
        .is-arrived .hm-truck { transform: translateX(-22px); }
        .is-arrived .hm-handoff { animation: hmHop 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 1.1s forwards; }
        @keyframes hmHop { 0% { opacity: 1; transform: translate(-120px, -6px); } 55% { transform: translate(-50px, -46px); } 100% { opacity: 1; transform: translate(0, 0); } }
        .is-arrived .hm-tick { animation: hmTick 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 1.8s forwards; }
        @keyframes hmTick { to { opacity: 1; transform: scale(1); } }
        /* Phones: smaller truck and house so the truck stays in frame and parks beside the house, not on it */
        @media (max-width: 639px) {
          .hm-truck { width: 200px; margin-left: -138px; }
          .hm-house { width: 96px; }
          .hm-handoff { right: calc(4% + 40px); bottom: 46px; }
          .hm-tick { right: calc(4% + 30px); bottom: 128px; }
          .is-arrived .hm-truck { transform: translateX(-10px); }
        }

        .is-paused .hm-layer, .is-paused .hm-truck-bob, .is-paused :global(.hm-wheel), .is-paused .hm-bird { animation-play-state: paused; }
        .is-paused .hm-puff { opacity: 0; animation: none; }

        .hm-bar-fill { transition: width 1.2s ease; }
        .is-loading .hm-bar-fill, .hm-film:not(.is-arrived):not(.is-paused) .hm-bar-fill { animation: hmCreep 3s ease-in-out infinite alternate; }
        @keyframes hmCreep { from { filter: brightness(1); } to { filter: brightness(1.25); } }
        .hm-rec { animation: hmRec 1.2s steps(2, start) infinite; }
        @keyframes hmRec { to { visibility: hidden; } }

        @media (prefers-reduced-motion: reduce) {
          .hm-layer, .hm-truck-bob, :global(.hm-wheel), :global(.hm-driver), .hm-puff, .hm-bird, .hm-drop, .hm-rec, .hm-bar-fill { animation: none !important; }
          .hm-truck, .hm-house { transition: none; }
          .is-arrived .hm-handoff, .is-arrived .hm-tick { animation-duration: 0.01s; animation-delay: 0s; }
        }
      `}</style>

      {/* Film top bar */}
      <div className="flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
        <span className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${arrived ? "bg-emerald-400" : "hm-rec bg-[#F04A5E]"}`} />
          {arrived ? "Delivered to you" : paused ? "Paused" : "Live"}
        </span>
        <span className="font-mono tracking-normal text-white/70">{clock}</span>
      </div>

      <div className="hm-stage">
        <div className="hm-sun" aria-hidden="true" />
        <svg className="hm-bird" width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
          <path d="M1 6 Q5 1 9 6 Q13 1 17 6" fill="none" stroke="#6B5A48" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M20 9 Q23 5 26 9 Q29 5 32 9" fill="none" stroke="#6B5A48" strokeWidth="1.2" strokeLinecap="round" />
        </svg>

        {/* Far layer: Western Ghats ridges */}
        <div className="hm-layer hm-far" aria-hidden="true">
          {[0, 1].map((k) => (
            <svg key={k} viewBox="0 0 800 92" preserveAspectRatio="none">
              <path d="M0 92 L0 58 Q60 22 120 46 T240 38 Q300 10 360 40 T480 34 Q560 4 620 42 T760 36 L800 50 L800 92 Z" fill="#ead2ab" />
              <path d="M0 92 L0 70 Q80 48 160 64 T320 60 Q400 40 470 62 T640 58 Q720 44 800 66 L800 92 Z" fill="#dfc293" />
            </svg>
          ))}
        </div>

        {/* Mid layer: palms, a gopuram and village homes */}
        <div className="hm-layer hm-mid" aria-hidden="true">
          {[0, 1].map((k) => (
            <svg key={k} viewBox="0 0 800 118" preserveAspectRatio="xMidYMax meet">
              <g fill="#c9a774">
                {/* Gopuram */}
                <path d="M120 118 L120 92 L128 92 L132 70 L138 70 L141 50 L147 50 L150 30 L156 30 L158 16 L162 16 L164 30 L170 30 L173 50 L179 50 L182 70 L188 70 L192 92 L200 92 L200 118 Z" />
                <circle cx="160" cy="12" r="3.5" fill="#b48a52" />
                {/* Homes */}
                <path d="M330 118 L330 92 L352 76 L374 92 L374 118 Z" />
                <path d="M380 118 L380 98 L398 86 L416 98 L416 118 Z" />
                <path d="M610 118 L610 94 L632 80 L654 94 L654 118 Z" />
              </g>
              <g fill="#b7925c">
                {/* Coconut palms */}
                {[40, 260, 470, 560, 720].map((x, i) => (
                  <g key={x} transform={`translate(${x} ${i % 2 ? 6 : 0})`}>
                    <path d="M0 118 Q4 80 -2 46" stroke="#a9834f" strokeWidth="4" fill="none" strokeLinecap="round" />
                    <path d="M-2 46 Q-26 36 -36 52 Q-20 40 -2 48 Q-14 28 -30 26 Q-10 26 -1 45 Q4 24 16 20 Q8 32 1 45 Q20 34 34 44 Q16 40 0 48 Z" />
                  </g>
                ))}
              </g>
            </svg>
          ))}
        </div>

        {/* Road */}
        <div className="hm-layer hm-road" aria-hidden="true">
          {[0, 1].map((k) => (
            <svg key={k} viewBox="0 0 400 56" preserveAspectRatio="none">
              <rect x="0" y="0" width="400" height="6" fill="#8d7a63" />
              <rect x="0" y="6" width="400" height="50" fill="#3a322c" />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={i * 80 + 10} y="28" width="40" height="4" rx="2" fill="#dfb75a" />
              ))}
            </svg>
          ))}
        </div>

        {/* Destination home (slides in on arrival) */}
        <svg className="hm-house" viewBox="0 0 120 110" aria-hidden="true">
          <path d="M8 52 L60 14 L112 52 Z" fill="#9e1830" />
          <rect x="18" y="50" width="84" height="60" fill="#fff4e0" stroke="#1f1a17" strokeWidth="2" />
          <rect x="50" y="72" width="22" height="38" fill="#6b4a2f" stroke="#1f1a17" strokeWidth="2" />
          <circle cx="67" cy="92" r="1.6" fill="#dfb75a" />
          <rect x="26" y="62" width="18" height="16" fill="#f6d27a" stroke="#1f1a17" strokeWidth="1.5" />
          <rect x="80" y="62" width="16" height="16" fill="#f6d27a" stroke="#1f1a17" strokeWidth="1.5" />
          <path d="M42 50 Q61 58 80 50" stroke="#dfb75a" strokeWidth="2.5" fill="none" />
          {[46, 54, 62, 70, 78].map((x) => <circle key={x} cx={x} cy={53 + (x === 62 ? 2 : 1)} r="2" fill="#f08a24" />)}
        </svg>
        <svg className="hm-handoff" viewBox="0 0 22 20" aria-hidden="true">
          <rect x="1" y="3" width="20" height="16" fill="#c98d4b" stroke="#1f1a17" strokeWidth="1.5" />
          <rect x="9" y="3" width="4" height="16" fill="#9e1830" />
          <path d="M6 3 Q11 -2 16 3" stroke="#9e1830" strokeWidth="1.6" fill="none" />
        </svg>
        <div className="hm-tick" aria-hidden="true">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg ring-4 ring-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5"><path d="M5 13 l4 4 l10 -10" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>

        {/* The truck with the HM mascot at the wheel */}
        <div className="hm-truck">
          <span className="hm-puff" />
          <span className="hm-puff p2" />
          <span className="hm-puff p3" />
          <svg className="hm-drop" viewBox="0 0 26 22" aria-hidden="true">
            <rect x="1" y="3" width="24" height="18" fill="#c98d4b" stroke="#1f1a17" strokeWidth="1.5" />
            <rect x="11" y="3" width="4" height="18" fill="#9e1830" />
          </svg>
          <div className="hm-truck-bob relative">
            {/* Ground shadow */}
            <span className="absolute -bottom-1 left-[3%] h-2 w-[94%] rounded-[50%] bg-black/20 blur-[2px]" aria-hidden="true" />
            {/* The HM Brand "Sacred Express" truck artwork with the mascot at the wheel */}
            <img
              src="/images/delivery/hm-truck.webp"
              alt=""
              width={760}
              height={314}
              draggable={false}
              fetchPriority="high"
              className="relative block h-auto w-full select-none"
            />
            {/* The artwork's own wheels, laid exactly over the originals so they can spin */}
            <img src="/images/delivery/hm-wheel-rear.webp" alt="" draggable={false} className="hm-wheel absolute select-none" style={{ left: "11.75%", top: "70.378%", width: "11.997%" }} />
            <img src="/images/delivery/hm-wheel-front.webp" alt="" draggable={false} className="hm-wheel absolute select-none" style={{ left: "77.239%", top: "70.378%", width: "11.997%" }} />
          </div>
        </div>

        {/* Near layer: roadside milestones + grass tufts for depth */}
        <div className="hm-layer hm-near" aria-hidden="true">
          {[0, 1].map((k) => (
            <svg key={k} viewBox="0 0 400 40" preserveAspectRatio="none">
              <g transform="translate(300 2)">
                <path d="M0 36 L0 10 Q8 0 16 10 L16 36 Z" fill="#fff8ec" stroke="#1f1a17" strokeWidth="1.5" />
                <rect x="0" y="6" width="16" height="7" fill="#f0c969" />
                <text x="8" y="26" textAnchor="middle" fontSize="6" fontWeight="800" fill="#9e1830" fontFamily="Arial, sans-serif">CBE</text>
              </g>
              <path d="M60 40 Q64 28 66 40 Q70 26 72 40 Z M180 40 Q183 30 186 40 Q189 28 192 40 Z" fill="#7c8a3a" opacity="0.8" />
            </svg>
          ))}
        </div>
      </div>

      {/* Caption + scrubber */}
      <div className="px-3 pb-3 pt-2.5">
        <p className="min-h-[2.5em] text-center text-[12px] font-semibold leading-snug text-white" aria-live="polite">
          {caption}
        </p>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
          <div className="hm-bar-fill h-full rounded-full bg-[#F0C969]" style={{ width: `${progress}%` }} />
        </div>
        <ol className="mt-2 grid grid-cols-4 gap-1 text-[9.5px] font-bold uppercase tracking-[0.08em]">
          {JOURNEY_CHAPTERS.map((c, i) => (
            <li
              key={c.key}
              className={`text-center ${i < chapter || arrived ? "text-[#F0C969]" : i === chapter ? "text-white" : "text-white/40"}`}
            >
              {c.label}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Backwards-compatible compact loader (kept for other screens). */
export function MascotTruckLoader({ label = "Dispatching securely…" }: { label?: string }) {
  return (
    <div className="space-y-2">
      <MascotDeliveryJourney stage="preparing" />
      <p className="text-center text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B6259]">{label}</p>
    </div>
  );
}

/**
 * Animated Success Checkmark Badge:
 * - Springy pop-in entrance
 * - Self-drawing animated checkmark SVG stroke
 * - Outer expanding glowing aura rings
 */
export function SolidSuccessTick({
  size = 68,
  onClick,
}: {
  size?: number;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center shrink-0 ${
        onClick ? "cursor-pointer group" : ""
      }`}
      title={onClick ? "Click to celebrate with confetti!" : undefined}
    >
      {/* Outer pulsing ripple ring */}
      <div
        className="absolute rounded-full bg-emerald-500/25 animate-ping pointer-events-none"
        style={{
          width: size * 1.35,
          height: size * 1.35,
          animationDuration: "2.4s",
        }}
      />

      {/* Outer soft glowing aura */}
      <div
        className="absolute rounded-full bg-emerald-400/25 blur-md pointer-events-none"
        style={{ width: size * 1.45, height: size * 1.45 }}
      />

      {/* Main green badge with spring pop-in */}
      <div
        className="relative z-10 flex items-center justify-center rounded-full bg-gradient-to-tr from-emerald-700 via-emerald-600 to-emerald-500 text-white shadow-xl ring-4 ring-emerald-400/30 transition-transform duration-300 group-hover:scale-105 active:scale-95"
        style={{
          width: size,
          height: size,
          animation: "circlePop 0.65s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
        }}
        aria-label="Order Confirmed"
      >
        {/* Animated Drawing SVG Checkmark */}
        <svg
          viewBox="0 0 52 52"
          className="overflow-visible"
          style={{ width: size * 0.58, height: size * 0.58 }}
        >
          <circle
            cx="26"
            cy="26"
            r="23"
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="3"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14 27 l8 8 l16 -16"
            style={{
              strokeDasharray: 54,
              strokeDashoffset: 54,
              animation: "checkmarkDraw 0.65s ease-out 0.22s forwards",
            }}
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * 100% Responsive, Luxury Sacred Dispatch Tracker
 * - Desktop: Clean horizontal connected progress tracker with animated step 1 tick
 * - Mobile: Clean vertical timeline with connecting line
 */
export function SacredDispatchTracker({
  onTickClick,
}: {
  onTickClick?: () => void;
} = {}) {
  const steps = [
    {
      title: "Order placed",
      desc: "Payment received via Razorpay",
      status: "done" as const,
      time: "Just Now",
    },
    {
      title: "Packing",
      desc: "Checked and packed in a moisture-proof box",
      status: "active" as const,
      time: "Within 24 Hours",
    },
    {
      title: "Shipped from Coimbatore",
      desc: "Handed to express courier",
      status: "pending" as const,
      time: "Day 1–2",
    },
    {
      title: "Delivered",
      desc: "Fragrance delivered to your door",
      status: "pending" as const,
      time: "3–5 Days",
    },
  ];

  return (
    <div className="w-full bg-white border border-[#302923]/15 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
      {/* Tracker Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#302923]/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#9E1830] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Truck size={17} />
          </div>
          <div>
            <h4 className="font-brand text-xs sm:text-sm font-bold uppercase tracking-wider text-[#302923]">
              Dispatch &amp; Delivery Progress
            </h4>
            <p className="text-[11px] text-[#4A3F35]">
              Direct dispatch from Peelamedu, Coimbatore
            </p>
          </div>
        </div>

        <span className="self-start sm:self-auto inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-btn shadow-2xs">
          <ShieldCheck size={13} className="text-emerald-700" />
          <span>Live Tracking Ready</span>
        </span>
      </div>

      {/* ── Desktop Horizontal Stepper (hidden on mobile) ── */}
      <div className="hidden sm:block relative pt-2">
        {/* Background Connecting Line */}
        <div className="absolute top-6 left-6 right-6 h-0.5 bg-[#EAE1D3] -translate-y-1/2 z-0" />
        {/* Active Progress Fill Line */}
        <div className="absolute top-6 left-6 w-[28%] h-0.5 bg-emerald-600 -translate-y-1/2 z-0 transition-all duration-700" />

        <div className="grid grid-cols-4 gap-3 relative z-10">
          {steps.map((st, idx) => {
            const isDone = st.status === "done";
            const isActive = st.status === "active";

            return (
              <div key={st.title} className="flex flex-col items-center text-center">
                <div
                  onClick={isDone ? onTickClick : undefined}
                  role={isDone && onTickClick ? "button" : undefined}
                  title={isDone && onTickClick ? "Click to celebrate with confetti!" : undefined}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                    isDone
                      ? `bg-emerald-600 text-white ring-4 ring-emerald-200 shadow-md ${
                          onTickClick ? "cursor-pointer hover:scale-110 active:scale-95" : ""
                        }`
                      : isActive
                      ? "bg-[#9E1830] text-white ring-4 ring-[#9E1830]/20 animate-pulse"
                      : "bg-[#F5EFE3] text-[#4A3F35] border border-[#302923]/25"
                  }`}
                  style={
                    isDone
                      ? {
                          animation:
                            "circlePop 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
                        }
                      : undefined
                  }
                >
                  {isDone ? (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 overflow-visible">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13 l4 4 l10 -10"
                        style={{
                          strokeDasharray: 24,
                          strokeDashoffset: 24,
                          animation: "checkmarkDraw 0.5s ease-out 0.2s forwards",
                        }}
                      />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>

                <div className="mt-2.5">
                  <p className="font-sans text-xs font-bold text-[#302923] leading-snug">
                    {st.title}
                  </p>
                  <p className="text-[10px] text-[#4A3F35] mt-0.5 leading-tight">
                    {st.desc}
                  </p>
                  <span
                    className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider ${
                      isDone
                        ? "text-emerald-700"
                        : isActive
                        ? "text-[#9E1830]"
                        : "text-[#4A3F35]"
                    }`}
                  >
                    {st.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Mobile Vertical Timeline (hidden on sm+) ── */}
      <div className="sm:hidden space-y-4 relative pl-3">
        {/* Vertical Connecting Line */}
        <div className="absolute top-3 bottom-5 left-7 w-0.5 bg-[#EAE1D3] z-0" />

        {steps.map((st, idx) => {
          const isDone = st.status === "done";
          const isActive = st.status === "active";

          return (
            <div key={st.title} className="flex items-start gap-3.5 relative z-10">
              <div
                onClick={isDone ? onTickClick : undefined}
                role={isDone && onTickClick ? "button" : undefined}
                title={isDone && onTickClick ? "Click to celebrate with confetti!" : undefined}
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-xs transition-all ${
                  isDone
                    ? `bg-emerald-600 text-white ring-2 ring-emerald-200 shadow-sm ${
                        onTickClick ? "cursor-pointer hover:scale-110 active:scale-95" : ""
                      }`
                    : isActive
                    ? "bg-[#9E1830] text-white ring-2 ring-[#9E1830]/20 animate-pulse"
                    : "bg-[#F5EFE3] text-[#4A3F35] border border-[#302923]/25"
                }`}
                style={
                  isDone
                    ? {
                        animation:
                          "circlePop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
                      }
                    : undefined
                }
              >
                {isDone ? (
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 overflow-visible">
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13 l4 4 l10 -10"
                      style={{
                        strokeDasharray: 24,
                        strokeDashoffset: 24,
                        animation: "checkmarkDraw 0.5s ease-out 0.2s forwards",
                      }}
                    />
                  </svg>
                ) : (
                  idx + 1
                )}
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="font-sans text-xs font-bold text-[#302923]">
                    {st.title}
                  </p>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      isDone ? "text-emerald-700" : isActive ? "text-[#9E1830]" : "text-[#4A3F35]"
                    }`}
                  >
                    {st.time}
                  </span>
                </div>
                <p className="text-[11px] text-[#4A3F35] mt-0.5">
                  {st.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
