"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SacredLotusSvg } from "@/components/sacred-icons";
import { MascotArt, type MascotMood } from "@/components/mascot-art";

export type MascotAuthReaction = "idle" | "name" | "email" | "password" | "showPassword";

const IDLE_GREETINGS = [
  "Hi! Vanakkam",
  "So glad you’re here",
  "Welcome back to HM Brand",
];

/**
 * Interactive Aval-inspired Greeting Mascot using HM Brand's exact articulated mascot rigs:
 * waving hand ("Hi!"), fluttering golden lotus wings, floating leaves, blinking eyes,
 * and live password privacy reactions without modifying any character artwork.
 */
export function AuthWelcomeMascot({
  mode,
  reaction = "idle",
}: {
  mode: "login" | "register";
  reaction?: MascotAuthReaction;
}) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % IDLE_GREETINGS.length);
    }, 3200);
    return () => window.clearInterval(t);
  }, []);

  const isPasswordHidden = reaction === "password";

  const activeMood: MascotMood = isPasswordHidden
    ? "meditate"
    : mode === "register" || reaction === "name"
    ? "agarbatti"
    : "vanakkam";

  const activeBubbleTitle = isPasswordHidden
    ? "Shh!"
    : mode === "register"
    ? "Hi & Welcome!"
    : "Hi! Vanakkam";

  const activeBubbleSubtitle = isPasswordHidden
    ? "Keeping your password secret!"
    : reaction === "email"
    ? "Checking your sacred orders..."
    : reaction === "showPassword"
    ? "Ooh, peeking at the password!"
    : reaction === "name"
    ? "Joining the HM family!"
    : IDLE_GREETINGS[idx];

  return (
    <>
      {/* ── MOBILE & TABLET COMPACT WAVING WELCOME BANNER (< 1024px) ── */}
      <div className="mb-4 flex items-center gap-4 rounded-2xl border border-[#EAE1D3] bg-[#FFFDF8] p-3.5 shadow-[3px_3px_0_0_var(--brand-accent)] lg:hidden">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-t-full border border-[#C89B3C]/60 bg-[#FAF4EB] flex items-center justify-center p-1">
          <div className="kolam-dots pointer-events-none absolute inset-0 opacity-35" />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMood + "-mob"}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex items-center justify-center"
            >
              <MascotArt mood={activeMood} size={84} motion="float" />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <motion.span
              animate={{ y: [0, -3, 0], rotate: [-3, 4, -3] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="font-script text-[1.75rem] font-bold leading-none text-brand-primary"
            >
              {activeBubbleTitle}
            </motion.span>
            <Sparkles size={14} className="text-brand-accent shrink-0" />
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={activeBubbleSubtitle}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.28 }}
              className="mt-1 font-brand text-sm sm:text-base font-bold leading-tight text-brand-heading"
            >
              {activeBubbleSubtitle}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* ── DESKTOP TEMPLE-ARCHED ARTICULATED MASCOT PORTRAIT (lg+) ── */}
      <div className="relative hidden px-4 pt-6 lg:block">
        <div className="relative mx-auto max-w-[400px]">
          {/* Floating Spring "Hi! Vanakkam" Speech Bubble */}
          <motion.div
            initial={{ opacity: 0, scale: 0.75, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
            transition={{
              opacity: { duration: 0.45, delay: 0.15 },
              scale: { type: "spring", stiffness: 240, damping: 16, delay: 0.15 },
              y: { duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
            }}
            className="absolute -right-3 top-2 z-20 flex items-center gap-2.5 rounded-2xl border border-brand-ink/80 bg-[#FFFDF8] px-4 py-2.5 shadow-[4px_4px_0_0_var(--brand-accent)]"
          >
            <motion.div
              animate={{ rotate: [-6, 8, -4, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              className="grid h-8 w-8 place-items-center rounded-full bg-[#FFF2F4] border border-[#C89B3C]/40 text-brand-primary shrink-0"
            >
              <Sparkles size={15} />
            </motion.div>
            <div>
              <span className="block font-script text-[1.5rem] font-bold leading-none text-brand-primary">
                {activeBubbleTitle}
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeBubbleSubtitle}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="block whitespace-nowrap font-sans text-xs font-bold text-brand-green mt-0.5"
                >
                  {activeBubbleSubtitle}
                </motion.span>
              </AnimatePresence>
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-[6px] left-7 h-3 w-3 rotate-45 border-b border-r border-brand-ink/80 bg-[#FFFDF8]"
            />
          </motion.div>

          {/* Animated Decorative Lotus & Sparkle Accents */}
          <motion.div
            className="pointer-events-none absolute -left-3 top-16 z-10 text-brand-accent"
            animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles size={20} />
          </motion.div>

          <motion.div
            className="pointer-events-none absolute -bottom-3 -right-2 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-[#EAE1D3] bg-[#FFFDF8] text-brand-primary shadow-sm"
            animate={{ rotate: [-6, 8, -6] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <SacredLotusSvg className="h-6 w-6" />
          </motion.div>

          {/* Offset Temple-Gold Outer Hairline Arch */}
          <div className="arch pointer-events-none absolute inset-0 translate-x-3 -translate-y-3 border border-brand-accent/80" />

          {/* Main Arched Articulated Mascot Stage */}
          <div className="arch relative aspect-[10/12] overflow-hidden border border-[#EAE1D3] bg-gradient-to-b from-[#FAF4EB] via-[#FFFDF8] to-[#F5EFE3] flex items-center justify-center p-6 shadow-sm">
            <div className="kolam-dots pointer-events-none absolute inset-0 opacity-40" />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMood}
                initial={{ opacity: 0, y: 12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94, y: -8 }}
                transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
                className="relative z-10 flex items-center justify-center"
              >
                <MascotArt mood={activeMood} size={290} motion="float" />
              </motion.div>
            </AnimatePresence>

            {/* Bottom Coimbatore Stamp Inside Arch */}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE1D3] bg-white/95 px-3.5 py-1 font-tagline text-[10px] font-bold uppercase tracking-[0.1em] text-brand-green shadow-2xs backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-green" />
                Coimbatore Crafted Pure Bliss
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
