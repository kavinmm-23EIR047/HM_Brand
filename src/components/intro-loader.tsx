"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { RitualArt } from "@/components/illustrations/RitualArt";
import { MascotArt } from "@/components/mascot-art";

/**
 * Module-scoped flag: stays false on initial page load / refresh (matching SSR),
 * then flips true in the browser once played or skipped so in-app <Link> navigation
 * doesn't replay the curtain splash.
 */
let introPlayedThisBoot = false;

/**
 * Clean Heritage House SVG (Warm Ivory & Temple Gold) receiving fragrant agarbatti aroma.
 */
function HeritageHouseSvg({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 130 120" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
      {/* Subtle Aroma Smoke Entering Windows & Roof */}
      <motion.path
        d="M14 68 C 28 62, 34 52, 46 56"
        stroke="#FFFDF8"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="4 4"
        initial={{ opacity: 0, pathLength: 0 }}
        animate={{ opacity: active ? [0.2, 0.9, 0.2] : 0.25, pathLength: 1 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M10 82 C 26 78, 36 74, 48 76"
        stroke="#C89B3C"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ opacity: 0, pathLength: 0 }}
        animate={{ opacity: active ? [0.3, 0.95, 0.3] : 0.3, pathLength: 1 }}
        transition={{ duration: 1.8, delay: 0.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Base Plinth */}
      <rect x="26" y="102" width="88" height="8" rx="2" fill="#C89B3C" />

      {/* Main House Walls (Solid Warm Ivory) */}
      <rect x="34" y="54" width="72" height="48" fill="#FFFDF8" stroke="#302923" strokeWidth="2.2" />

      {/* Traditional Sloped Terracotta / Gold-Trimmed Roof */}
      <path d="M22 56 L70 22 L118 56 Z" fill="#C89B3C" stroke="#302923" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M34 54 L70 28 L106 54" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />

      {/* Kalash / Finial on Roof Peak */}
      <circle cx="70" cy="17" r="4" fill="#FFFDF8" stroke="#302923" strokeWidth="1.8" />
      <path d="M70 9 L70 13" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />

      {/* Arched Doorway with Warm Glowing Interior */}
      <path
        d="M59 102 V76 C59 68, 81 68, 81 76 V102 Z"
        fill={active ? "#F5E5C9" : "#302923"}
        stroke="#302923"
        strokeWidth="2"
      />
      {/* Glowing Diya Flame Inside Doorway */}
      <motion.circle
        cx="70"
        cy="88"
        r={active ? 4.5 : 2.5}
        fill="#9E1830"
        animate={{ scale: active ? [1, 1.35, 1] : 1, opacity: active ? [0.75, 1, 0.75] : 0.4 }}
        transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Side Windows */}
      <rect x="42" y="66" width="11" height="13" rx="1.5" fill={active ? "#F5E5C9" : "#EAE1D3"} stroke="#302923" strokeWidth="1.8" />
      <rect x="87" y="66" width="11" height="13" rx="1.5" fill={active ? "#F5E5C9" : "#EAE1D3"} stroke="#302923" strokeWidth="1.8" />

      {/* Kolam Motif in Front of Door */}
      <path d="M62 106 H78" stroke="#FFFDF8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Masked line-rise reveal headline (Aval editorial reveal typography).
 */
function RevealCaption({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className="block overflow-hidden pb-1">
      <motion.span
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "-100%", opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
        className={`block ${className}`}
      >
        {text}
      </motion.span>
    </span>
  );
}

/**
 * Solid-Color HM Brand Intro Curtain:
 * - Zero gradients: solid HM Royal Crimson (#9E1830), Temple Gold (#C89B3C), Warm Ivory (#FFFDF8), and Sandalwood Cream (#F5EFE3)
 * - Articulated mascot carries burning agarbattis & sambrani aroma into your home
 * - Crisp editorial reveal-text storytelling + Aval upward curtain lift.
 */
export function IntroLoader() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));

  const [show, setShow] = useState(() => !isAdminRoute && !introPlayedThisBoot);
  const [phase, setPhase] = useState<"craft" | "home">("craft");

  const dismiss = useCallback(() => {
    introPlayedThisBoot = true;
    setShow(false);
  }, []);

  useEffect(() => {
    if (isAdminRoute || introPlayedThisBoot) {
      setShow(false);
      return;
    }

    setShow(true);
    setPhase("craft");
    document.documentElement.style.overflow = "hidden";

    const t1 = window.setTimeout(() => setPhase("home"), 1250);
    const t2 = window.setTimeout(() => {
      introPlayedThisBoot = true;
      setShow(false);
    }, 3000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.documentElement.style.overflow = "";
    };
  }, [isAdminRoute]);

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
          className="fixed inset-0 z-[250] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#9E1830] text-[#FFFDF8] select-none"
        >
          {/* Solid Kolam Dot Pattern & Temple Gold Hairline Ring (Zero Gradients) */}
          <div className="kolam-dots pointer-events-none absolute inset-0 opacity-25" />
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 75, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute h-[400px] w-[400px] sm:h-[520px] sm:w-[520px] rounded-full border border-dashed border-[#C89B3C]/40"
          />

          {/* Top-right Solid Theme Skip Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="absolute right-4 top-4 sm:right-8 sm:top-8 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#C89B3C] bg-[#700B1E] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FFFDF8] transition hover:bg-[#302923]"
          >
            <span>Skip</span>
            <ArrowRight size={12} />
          </button>

          {/* CENTER STORY STAGE: Agarbatti & Sambrani  --->  Mascot  --->  Your Home */}
          <motion.div
            exit={{ y: -32, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex w-full max-w-2xl flex-col items-center px-5 text-center"
          >
            {/* Solid Speech Pill above Stage */}
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -6 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="relative mb-4 inline-flex items-center gap-2 rounded-full border border-[#302923] bg-[#FFFDF8] px-4 py-1.5 text-[#302923] shadow-[3px_3px_0_0_#C89B3C]"
              >
                <Sparkles size={14} className="text-[#9E1830] shrink-0" />
                <span className="font-script text-xl font-bold leading-none text-[#9E1830]">
                  {phase === "craft" ? "Lighting Agarbatti & Sambrani..." : "Bringing Peace To Your Home!"}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* VISUAL JOURNEY ROW: Workshop Ritual -> Articulated Mascot -> Home */}
            <div className="relative flex w-full items-end justify-center gap-3 sm:gap-7 py-2">
              {/* LEFT: Agarbatti Boat + Steaming Sambrani */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-col items-center shrink-0"
              >
                <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-2xl border border-[#C89B3C]/60 bg-[#700B1E] p-2 shadow-sm">
                  {/* Live animated curling white aroma stream flowing right toward Mascot & House */}
                  <motion.svg
                    viewBox="0 0 80 40"
                    className="pointer-events-none absolute -top-6 left-4 h-10 w-24 overflow-visible"
                  >
                    <motion.path
                      d="M10 38 C 20 20, 40 24, 65 10"
                      fill="none"
                      stroke="#FFFDF8"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: [0, 0.9, 0.2], x: [0, 12] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    />
                    <motion.path
                      d="M25 38 C 36 18, 54 20, 76 6"
                      fill="none"
                      stroke="#C89B3C"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: [0, 0.85, 0.2], x: [0, 14] }}
                      transition={{ duration: 1.9, delay: 0.2, repeat: Infinity, ease: "easeOut" }}
                    />
                  </motion.svg>
                  <RitualArt kind={phase === "craft" ? "incense" : "sambrani-powder"} className="h-full w-full" />
                </div>
                <span className="mt-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F5EFE3]">
                  Pure Craft
                </span>
              </motion.div>

              {/* CENTER: ARTICULATED MASCOT WALKING / WAVING FROM CRAFT TO HOME */}
              <motion.div
                animate={{ x: phase === "craft" ? -8 : 10 }}
                transition={{ type: "spring", stiffness: 140, damping: 18 }}
                className="relative flex items-center justify-center shrink-0 rounded-full border-2 border-[#C89B3C] bg-[#FFFDF8] p-2 sm:p-3 shadow-[0_10px_0_0_#700B1E]"
              >
                <AnimatePresence mode="wait">
                  {phase === "craft" ? (
                    <motion.div
                      key="rig-craft"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.22 }}
                    >
                      <MascotArt mood="delivery" size={140} motion="float" className="sm:hidden" />
                      <MascotArt mood="delivery" size={168} motion="float" className="hidden sm:flex" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="rig-vanakkam"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.22 }}
                    >
                      <MascotArt mood="vanakkam" size={140} motion="float" className="sm:hidden" />
                      <MascotArt mood="vanakkam" size={168} motion="float" className="hidden sm:flex" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* RIGHT: HERITAGE POOJA HOUSE RECEIVING THE FRAGRANCE */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-col items-center shrink-0"
              >
                <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-2xl border border-[#C89B3C]/60 bg-[#700B1E] p-1.5 shadow-sm">
                  <HeritageHouseSvg active={phase === "home"} />
                </div>
                <span className="mt-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F5EFE3]">
                  Your Home
                </span>
              </motion.div>
            </div>

            {/* EDITORIAL EXPLAIN REVEAL TEXT (ZERO GRADIENTS, MASKED RISE) */}
            <div className="mt-5 min-h-[5.5rem] flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                {phase === "craft" ? (
                  <motion.div key="explain-1" className="space-y-1">
                    <RevealCaption
                      text="Hand-Rolled In Coimbatore"
                      className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#C89B3C]"
                    />
                    <RevealCaption
                      text="Pure Botanicals, Resins & Real Sambrani"
                      className="font-brand text-lg sm:text-2xl font-bold uppercase tracking-wide text-[#FFFDF8]"
                    />
                  </motion.div>
                ) : (
                  <motion.div key="explain-2" className="space-y-1">
                    <RevealCaption
                      text="Vanakkam · Fragrance For Daily Pooja"
                      className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#C89B3C]"
                    />
                    <RevealCaption
                      text="Welcome To HM Brand"
                      className="font-brand text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.14em] text-[#FFFDF8]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* SOLID TEMPLE-GOLD PROGRESS BAR AT BOTTOM */}
          <div className="absolute bottom-8 sm:bottom-10 h-[3px] w-48 sm:w-64 overflow-hidden rounded-full bg-[#700B1E]">
            <motion.div
              className="h-full bg-[#C89B3C]"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.8, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
