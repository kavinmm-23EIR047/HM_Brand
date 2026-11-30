"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SacredLotusSvg } from "@/components/sacred-icons";

export type MascotAuthReaction = "idle" | "name" | "email" | "password" | "showPassword";

const IDLE_GREETINGS = [
  "Hi! Vanakkam",
  "So glad you’re here",
  "Welcome back to HM Brand",
];

/**
 * Exact-design HM Mascot interactive greeting experience inspired by Aval's WelcomePortrait.
 * Uses the authentic HM Brand mascot images untouched, adding joyful "Hi! Vanakkam" wave motion,
 * dynamic password-peek reactions, temple-arch framing, and floating sparkles.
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

  // Determine exact mascot image & reaction caption without altering the mascot artwork itself
  const isPasswordHidden = reaction === "password";
  const isGreetingFocus = reaction === "name" || reaction === "email" || reaction === "showPassword";

  const activeImg = isPasswordHidden
    ? { src: "/images/mascot_4.png", alt: "HM mascot respectfully closing eyes for password privacy" }
    : mode === "register" || reaction === "name"
    ? { src: "/images/mascot_2.png", alt: "HM mascot welcoming you with fragrant agarbatti" }
    : { src: "/images/mascot_1.png", alt: "HM mascot greeting Vanakkam with folded hands" };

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
        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-t-full border border-[#C89B3C]/60 bg-[#FAF4EB] flex items-center justify-center p-1.5">
          <div className="kolam-dots pointer-events-none absolute inset-0 opacity-35" />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeImg.src + "-mob"}
              initial={{ opacity: 0, scale: 0.85, y: 6 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, -4, 0],
                rotate: isPasswordHidden ? [0, -2, 2, 0] : [0, -5, 5, -4, 0],
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                opacity: { duration: 0.25 },
                y: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 2.6, repeat: Infinity, repeatDelay: 0.8, ease: "easeInOut" },
              }}
              className="relative h-full w-full"
            >
              <Image
                src={activeImg.src}
                alt={activeImg.alt}
                fill
                sizes="80px"
                className="object-contain drop-shadow-[0_6px_12px_rgba(74,63,53,0.18)]"
                unoptimized
              />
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

      {/* ── DESKTOP TEMPLE-ARCHED MASCOT PORTRAIT (lg+) ── */}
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

          {/* Main Arched Mascot Stage */}
          <div className="arch relative aspect-[10/12] overflow-hidden border border-[#EAE1D3] bg-gradient-to-b from-[#FAF4EB] via-[#FFFDF8] to-[#F5EFE3] flex items-center justify-center p-8 shadow-sm">
            {/* Subtle Kolam Dots & Soft Temple Halo */}
            <div className="kolam-dots pointer-events-none absolute inset-0 opacity-40" />
            <motion.span
              aria-hidden="true"
              animate={{ scale: [0.94, 1.05, 0.94], opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute h-64 w-64 rounded-full bg-brand-accent/20 blur-2xl"
            />

            {/* Exact Unmodified Mascot Artwork with Joyful "Hi!" Wave & Greeting Motion */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeImg.src}
                initial={{ opacity: 0, y: 14, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  y: isGreetingFocus ? [0, -10, 0] : [0, -7, 0],
                  scale: isGreetingFocus ? 1.04 : 1,
                  rotate: isPasswordHidden
                    ? [0, -2, 2, 0]
                    : [0, -4.5, 4.5, -3.5, 2.5, 0],
                }}
                exit={{ opacity: 0, scale: 0.94, y: -8 }}
                transition={{
                  opacity: { duration: 0.25 },
                  scale: { type: "spring", stiffness: 260, damping: 18 },
                  y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 3.0, repeat: Infinity, repeatDelay: 1.0, ease: "easeInOut" },
                }}
                style={{ transformOrigin: "center bottom" }}
                className="relative z-10 h-full w-full"
              >
                <Image
                  src={activeImg.src}
                  alt={activeImg.alt}
                  fill
                  sizes="340px"
                  className="object-contain drop-shadow-[0_18px_28px_rgba(74,63,53,0.2)]"
                  unoptimized
                  priority
                />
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
