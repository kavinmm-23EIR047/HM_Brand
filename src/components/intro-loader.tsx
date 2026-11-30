"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { RitualArt } from "@/components/illustrations/RitualArt";

const STORAGE_KEY = "hm_intro_seen";

/**
 * Aval-inspired deterministic opening curtain splash (once per session):
 * Features HM Brand's exact mascot playfully lighting agarbattis & sambrani,
 * curling fragrant white smoke wisps, a cheerful "Vanakkam!" greeting, and a crisp upward curtain lift.
 */
export function IntroLoader() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [phase, setPhase] = useState<"lighting" | "vanakkam">("lighting");

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore storage errors */
    }
    setShow(false);
  }, []);

  useEffect(() => {
    // Do not show storefront splash on admin dashboard routes
    if (pathname?.startsWith("/admin")) {
      setShow(false);
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      /* ignore storage errors */
    }

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      setShow(false);
      return;
    }

    setShow(true);
    document.documentElement.style.overflow = "hidden";

    const t1 = window.setTimeout(() => setPhase("vanakkam"), 1050);
    const t2 = window.setTimeout(dismiss, 2350);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.documentElement.style.overflow = "";
    };
  }, [pathname, dismiss]);

  useEffect(() => {
    if (!show) {
      document.documentElement.style.overflow = "";
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="hm-intro-curtain"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}
          onClick={dismiss}
          role="status"
          aria-label="Welcome to HM Agarbattis"
          className="fixed inset-0 z-[250] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#122629] via-[#1B3336] to-[#2A080F] text-[#FFFDF8] select-none"
        >
          {/* Subtle Aval-inspired Kolam Dot & Gold Halo Backdrop */}
          <div className="kolam-dots pointer-events-none absolute inset-0 opacity-20" />
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute h-[420px] w-[420px] sm:h-[540px] sm:w-[540px] rounded-full border border-dashed border-[#C89B3C]/20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#C89B3C]/15 blur-3xl"
          />

          {/* Top-right quick skip pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="absolute right-4 top-4 sm:right-8 sm:top-8 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white/90 backdrop-blur-sm transition hover:bg-white/20"
          >
            <span>Skip</span>
            <ArrowRight size={12} />
          </button>

          {/* CENTER PLAYFUL SKIT STAGE: Agarbatti + Mascot + Sambrani */}
          <motion.div
            exit={{ y: -36, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            {/* Comic Speech / Action Thought Bubble */}
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, scale: 0.75, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -8 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="relative mb-3 inline-flex items-center gap-2 rounded-2xl border border-[#C89B3C]/60 bg-[#FFFDF8] px-4 py-2 text-[#302923] shadow-[4px_4px_0_0_#C89B3C]"
              >
                <Sparkles size={15} className="text-[#9E1830] shrink-0" />
                <span className="font-script text-xl sm:text-2xl font-bold leading-none text-[#9E1830]">
                  {phase === "lighting" ? "Swish! Lighting pure aroma..." : "Vanakkam! Pure Peace"}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-b border-r border-[#C89B3C]/60 bg-[#FFFDF8]"
                />
              </motion.div>
            </AnimatePresence>

            {/* 3-Piece Interactive Skit: Left Agarbatti + Center Mascot + Right Sambrani */}
            <div className="relative mt-2 flex items-end justify-center gap-2 sm:gap-5">
              {/* LEFT: Glowing Agarbatti Sticks + Curling Smoke */}
              <motion.div
                initial={{ opacity: 0, x: -24, rotate: -10 }}
                animate={{ opacity: 1, x: 0, rotate: [0, -3, 2, 0] }}
                transition={{
                  opacity: { duration: 0.45 },
                  x: { type: "spring", stiffness: 200, damping: 16 },
                  rotate: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                }}
                className="relative w-20 h-20 sm:w-28 sm:h-28 shrink-0"
              >
                {/* Animated rising curling smoke wave */}
                <motion.svg
                  viewBox="0 0 60 60"
                  className="pointer-events-none absolute -top-10 left-3 h-14 w-14 overflow-visible"
                >
                  <motion.path
                    d="M20 55 C 12 42, 32 32, 18 18 C 8 8, 26 2, 16 -8"
                    fill="none"
                    stroke="rgba(255,253,248,0.75)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 0.9, 0.4], y: -8 }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                  />
                  <motion.path
                    d="M34 55 C 42 42, 22 30, 36 16 C 44 8, 28 0, 36 -10"
                    fill="none"
                    stroke="rgba(200,155,60,0.65)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 0.8, 0.3], y: -10 }}
                    transition={{ duration: 2.1, delay: 0.25, repeat: Infinity, ease: "easeOut" }}
                  />
                </motion.svg>
                <RitualArt kind="incense" className="h-full w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)]" />
              </motion.div>

              {/* CENTER: EXACT HM MASCOT (NO DESIGN CHANGE) BOUNCING CHEERFULLY */}
              <div className="relative h-36 w-36 sm:h-48 sm:w-48 shrink-0 flex items-center justify-center">
                {/* Glow aura */}
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.65, 0.35] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-2 rounded-full bg-gradient-to-tr from-[#C89B3C]/35 to-[#9E1830]/30 blur-xl"
                />
                <AnimatePresence mode="wait">
                  {phase === "lighting" ? (
                    <motion.div
                      key="mascot-agarbatti"
                      initial={{ y: 36, scale: 0.75, rotate: -10, opacity: 0 }}
                      animate={{
                        y: [0, -10, 0],
                        scale: 1,
                        rotate: [-5, 6, -4, 3, 0],
                        opacity: 1,
                      }}
                      exit={{ scale: 0.85, rotate: 6, opacity: 0 }}
                      transition={{
                        y: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
                        rotate: { duration: 1.0, ease: "easeInOut" },
                        scale: { type: "spring", stiffness: 260, damping: 16 },
                        opacity: { duration: 0.25 },
                      }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src="/images/mascot_2.png"
                        alt="HM mascot holding lit agarbatti"
                        fill
                        sizes="192px"
                        className="object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
                        unoptimized
                        priority
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="mascot-vanakkam"
                      initial={{ y: 14, scale: 0.85, rotate: 6, opacity: 0 }}
                      animate={{
                        y: [0, -8, 0],
                        scale: [1, 1.04, 1],
                        rotate: [0, -3, 3, 0],
                        opacity: 1,
                      }}
                      transition={{
                        duration: 1.1,
                        ease: "easeInOut",
                      }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src="/images/mascot_1.png"
                        alt="HM mascot greeting Vanakkam"
                        fill
                        sizes="192px"
                        className="object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
                        unoptimized
                        priority
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* RIGHT: Steaming Dhunachi Sambrani Cup + Playful Aroma Clouds */}
              <motion.div
                initial={{ opacity: 0, x: 24, rotate: 10 }}
                animate={{ opacity: 1, x: 0, rotate: [0, 3, -2, 0] }}
                transition={{
                  opacity: { duration: 0.45 },
                  x: { type: "spring", stiffness: 200, damping: 16 },
                  rotate: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
                }}
                className="relative w-20 h-20 sm:w-28 sm:h-28 shrink-0"
              >
                {/* Cute billowing fragrance puffs */}
                <motion.div
                  aria-hidden="true"
                  animate={{ y: [-2, -16], opacity: [0.3, 0.9, 0], scale: [0.7, 1.25] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 flex gap-1"
                >
                  <span className="h-3 w-3 rounded-full bg-white/75 blur-[1px]" />
                  <span className="h-4 w-4 rounded-full bg-[#F5E5C9]/80 blur-[1px] -mt-2" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/70 blur-[1px]" />
                </motion.div>
                <RitualArt kind="sambrani-powder" className="h-full w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)]" />
              </motion.div>
            </div>

            {/* BRAND STAMP REVEAL */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
              className="mt-5"
            >
              <h1 className="font-brand text-2xl sm:text-4xl font-extrabold uppercase tracking-[0.18em] text-[#FFFDF8]">
                HM <span className="text-[#C89B3C]">BRAND</span>
              </h1>
              <p className="mt-1.5 font-sans text-xs sm:text-sm font-medium tracking-wider text-[#E8DFCB]/90">
                Handcrafted Agarbattis · Pure Camphor · Sambrani
              </p>
            </motion.div>
          </motion.div>

          {/* AVAL-STYLE BOTTOM PROGRESS LINE */}
          <div className="absolute bottom-8 sm:bottom-10 h-[2px] w-44 sm:w-56 overflow-hidden rounded-full bg-white/15">
            <motion.div
              className="h-full bg-gradient-to-r from-[#C89B3C] via-[#FFD166] to-[#9E1830]"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
