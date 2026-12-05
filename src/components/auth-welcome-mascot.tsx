"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { MascotArt, type MascotMood } from "@/components/mascot-art";

export type MascotAuthReaction = "idle" | "name" | "email" | "password" | "showPassword";

const LINES: Record<"login" | "register", string[]> = {
  login: ["Good to see you again.", "Your orders are right where you left them."],
  register: ["Nice to meet you.", "This takes about a minute."],
};

const PERKS: Record<"login" | "register", string[]> = {
  login: ["See where your order is", "Reorder your favourites quickly", "Saved addresses, faster checkout"],
  register: ["Track every order", "Save your delivery addresses", "Check out faster next time"],
};

/**
 * Crimson welcome panel for the sign-in / register card.
 * The mascot reacts to the form: it waves by default and covers its eyes on the password field.
 * Mobile: a short strip above the form. Desktop: the left half of the card.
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
    const t = window.setInterval(() => setIdx((prev) => (prev + 1) % LINES[mode].length), 3600);
    return () => window.clearInterval(t);
  }, [mode]);

  const hidingEyes = reaction === "password";

  const mood: MascotMood = hidingEyes
    ? "meditate"
    : mode === "register" || reaction === "name"
    ? "agarbatti"
    : "vanakkam";

  const title = hidingEyes ? "Shh!" : "Hi!";

  const line = hidingEyes
    ? "I won’t look, promise."
    : reaction === "showPassword"
    ? "Peeking, are we?"
    : reaction === "email"
    ? "The one you used when you ordered."
    : reaction === "name"
    ? "Lovely to meet you."
    : LINES[mode][idx % LINES[mode].length];

  return (
    <div className="relative h-full overflow-hidden bg-brand-primary text-white">
      <div aria-hidden="true" className="kolam-dots pointer-events-none absolute inset-0 opacity-20" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full border border-white/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 -right-12 h-48 w-48 rounded-full border border-brand-accent/30" />

      <div className="relative flex items-center gap-4 p-4 sm:p-5 lg:h-full lg:flex-col lg:items-stretch lg:gap-0 lg:p-9">
        {/* Greeting */}
        <div className="min-w-0 flex-1 lg:flex-none">
          <motion.span
            key={title}
            initial={{ opacity: 0, y: 8, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="block font-script text-4xl font-bold leading-none text-brand-accent sm:text-5xl lg:text-7xl"
          >
            {title}
          </motion.span>
          <div className="mt-1.5 min-h-[2.5rem] lg:mt-3 lg:min-h-[3.5rem]">
            <AnimatePresence mode="wait">
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
                className="text-sm font-semibold leading-snug text-white/90 sm:text-base lg:text-xl"
              >
                {line}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Mascot */}
        <div className="relative shrink-0 lg:my-6 lg:flex lg:flex-1 lg:items-center lg:justify-center">
          <div className="relative grid h-20 w-20 place-items-center rounded-full border border-white/25 bg-white/10 sm:h-24 sm:w-24 lg:h-64 lg:w-64">
            <span aria-hidden="true" className="absolute inset-2 rounded-full border border-dashed border-brand-accent/40 lg:inset-4" />
            <AnimatePresence mode="wait">
              <motion.div
                key={mood}
                initial={{ opacity: 0, scale: 0.88, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
                className="relative z-10"
              >
                <span className="lg:hidden">
                  <MascotArt mood={mood} size={76} motion="float" />
                </span>
                <span className="hidden lg:block">
                  <MascotArt mood={mood} size={230} motion="float" />
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* What you get (desktop) */}
        <ul className="hidden gap-2.5 border-t border-white/15 pt-5 lg:grid">
          {PERKS[mode].map((perk, i) => (
            <motion.li
              key={perk}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.35 }}
              className="flex items-center gap-3 text-sm font-medium text-white/90"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center bg-brand-accent text-brand-ink">
                <Check size={14} strokeWidth={3} />
              </span>
              {perk}
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
