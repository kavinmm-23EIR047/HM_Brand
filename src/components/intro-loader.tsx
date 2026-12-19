"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/**
 * Tracks intro playback across the current browser session:
 * - Persisted in sessionStorage so browser refreshes (F5) do NOT replay the splash screen.
 * - Module-scoped state preserves StrictMode double-mounts during the initial visit and skips on in-app navigation.
 */
const INTRO_SEEN_STORAGE_KEY = "hm_intro_seen";
let introStateThisBoot: "uninitialized" | "playing" | "done" = "uninitialized";

/** One image, cut into layers: the mascot and each agarbatti box it presents. */
const SHOWCASE_SRC = "/images/hm_intro_showcase.webp";
const HAND_SRC = "/images/hm_intro_hand.webp";
const IMG_W = 1024;
const IMG_H = 682;
const BOX_TOP = 268; // px in the source image where the box row begins
/**
 * Seams between the boxes, measured from the artwork. The boxes lean slightly,
 * so each seam has an x at the top (y = BOX_TOP) and at the bottom (y = IMG_H).
 * The mascot's presenting hand overlaps Kewda and Lavender, so the hand is a separate
 * cut-out layer (HAND_SRC) drawn on top of the boxes and moved with the mascot.
 */
const SEAMS_TOP = [363.5, 420.5, 480.4, 541.8, 604.5, 665.7, 729.0, 791.5, 855.7, 922.2, IMG_W];
const SEAMS_BOTTOM = [324.2, 390.8, 459.6, 525.6, 591.2, 659.8, 729.0, 795.9, 867.5, 938.4, IMG_W];
const BOX_COUNT = SEAMS_TOP.length - 1;

const MASCOT_ENTER = 0.15;
const BOX_START = 0.75;
const BOX_STAGGER = 0.09;
const TEXT_START = BOX_START + BOX_COUNT * BOX_STAGGER + 0.15;
const TOTAL_MS = 3400;

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

/** Mascot layer = whole image minus the animated box region (bottom-right). */
const TOP_Y = pct(BOX_TOP, IMG_H);
const MASCOT_CLIP = `polygon(0 0, 100% 0, 100% ${TOP_Y}, ${pct(SEAMS_TOP[0], IMG_W)} ${TOP_Y}, ${pct(
  SEAMS_BOTTOM[0],
  IMG_W
)} 100%, 0 100%)`;

/** Slanted quad around box i, following the seams on either side. */
function boxClip(i: number) {
  const tl = pct(SEAMS_TOP[i], IMG_W);
  const tr = pct(SEAMS_TOP[i + 1], IMG_W);
  const br = pct(SEAMS_BOTTOM[i + 1], IMG_W);
  const bl = pct(SEAMS_BOTTOM[i], IMG_W);
  return `polygon(${tl} ${TOP_Y}, ${tr} ${TOP_Y}, ${br} 100%, ${bl} 100%)`;
}

/** The first two boxes sit under the hand: cut the hand's shape out of them so no "ghost arm" rises with them. */
const HAND_BOXES = 2;
const HAND_HOLE: React.CSSProperties = {
  maskImage: `linear-gradient(#000, #000), url(${HAND_SRC})`,
  maskSize: "100% 100%",
  maskComposite: "exclude",
  WebkitMaskImage: `linear-gradient(#000, #000), url(${HAND_SRC})`,
  WebkitMaskSize: "100% 100%",
  WebkitMaskComposite: "xor",
};

/** Shared motion for every mascot layer: hop in from the left, then a gentle presenting bob. */
function MascotMotion({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="absolute inset-0"
      style={{ transformOrigin: "22% 95%" }}
      initial={{ x: "-35%", y: "8%", rotate: -8, opacity: 0 }}
      animate={{ x: 0, opacity: 1, y: ["8%", "-6%", "0%", "-2%", "0%"], rotate: [-8, 4, 0, 2.5, 0] }}
      transition={{
        x: { type: "spring", stiffness: 120, damping: 15, delay: MASCOT_ENTER },
        opacity: { duration: 0.3, delay: MASCOT_ENTER },
        y: { duration: 1.1, delay: MASCOT_ENTER, times: [0, 0.35, 0.6, 0.8, 1], ease: "easeOut" },
        rotate: { duration: 1.1, delay: MASCOT_ENTER, times: [0, 0.35, 0.6, 0.8, 1], ease: "easeOut" },
      }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: "22% 95%" }}
        animate={{ rotate: [0, 2, 0, 1.2, 0], y: [0, -4, 0, -2, 0] }}
        transition={{ duration: 1.6, delay: MASCOT_ENTER + 1.1, repeat: Infinity, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Thin incense smoke curl that rises from a box once it lands. */
function SmokeWisp({ delay, flip }: { delay: number; flip: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 20 60"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 h-[46%] w-[60%] -translate-x-1/2 overflow-visible"
      style={{ scaleX: flip ? -1 : 1 }}
    >
      <motion.path
        d="M10 60 C 3 48, 17 40, 10 28 C 4 18, 15 10, 10 0"
        fill="none"
        stroke="#FFFDF8"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: [0, 1, 1], opacity: [0, 0.7, 0], y: [0, -6, -14] }}
        transition={{ duration: 2.2, delay, repeat: Infinity, ease: "easeOut" }}
      />
    </motion.svg>
  );
}

/**
 * HM intro: the mascot hops in and presents the HM agarbatti range. Each box springs
 * up one after another, a wisp of incense rises from it, then the brand name settles.
 */
export function IntroLoader() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));
  const [show, setShow] = useState(false);

  const dismiss = useCallback(() => {
    introStateThisBoot = "done";
    try {
      sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, "1");
    } catch {}
    setShow(false);
  }, []);

  useEffect(() => {
    if (isAdminRoute) {
      setShow(false);
      return;
    }

    if (introStateThisBoot === "uninitialized") {
      let alreadySeen = false;
      try {
        alreadySeen = sessionStorage.getItem(INTRO_SEEN_STORAGE_KEY) === "1";
        if (!alreadySeen) {
          sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, "1");
        }
      } catch {}
      introStateThisBoot = alreadySeen ? "done" : "playing";
    }

    if (introStateThisBoot !== "playing") {
      setShow(false);
      return;
    }

    setShow(true);
    document.documentElement.style.overflow = "hidden";
    const timer = window.setTimeout(dismiss, TOTAL_MS);
    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = "";
    };
  }, [isAdminRoute, dismiss]);

  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="hm-intro"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.65, ease: [0.7, 0, 0.2, 1] }}
          onClick={dismiss}
          role="status"
          aria-label="Welcome to HM Brand"
          className="fixed inset-0 z-[250] flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-[#9E1830] text-[#FFFDF8]"
        >
          <div aria-hidden="true" className="kolam-dots pointer-events-none absolute inset-0 opacity-20" />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 border border-[#C89B3C] bg-[#700B1E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FFFDF8] transition hover:bg-[#302923] sm:right-8 sm:top-8"
          >
            Skip <ArrowRight size={12} />
          </button>

          <motion.div
            exit={{ y: -40, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 flex w-full flex-col items-center px-4"
          >
            {/* SHOWCASE STAGE */}
            <div className="relative w-[min(94vw,680px)]" style={{ aspectRatio: `${IMG_W} / ${IMG_H}` }}>
              {/* Gold stage floor that sweeps open under the products */}
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-[4%] left-[8%] right-[1%] h-[3px] origin-left bg-[#C89B3C]"
              />
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="absolute bottom-[1%] left-[12%] right-[4%] h-[6%] rounded-[50%] bg-black/25 blur-md"
              />

              {/* Mascot layer: hops in, then keeps gesturing at the boxes */}
              <MascotMotion>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SHOWCASE_SRC}
                  alt="HM mascot presenting the HM Brand agarbatti range"
                  fetchPriority="high"
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.3)]"
                  style={{ clipPath: MASCOT_CLIP }}
                />
              </MascotMotion>

              {/* Box layers: each agarbatti pack springs up in turn */}
              {Array.from({ length: BOX_COUNT }, (_, i) => {
                const delay = BOX_START + i * BOX_STAGGER;
                const left = (SEAMS_TOP[i] / IMG_W) * 100;
                const width = ((SEAMS_TOP[i + 1] - SEAMS_TOP[i]) / IMG_W) * 100;
                return (
                  <React.Fragment key={i}>
                    <motion.div
                      className="absolute inset-0"
                      style={{ transformOrigin: `${left + 3}% 95%` }}
                      initial={{ y: "45%", opacity: 0, rotate: 8 }}
                      animate={{ y: ["45%", "-7%", "0%"], opacity: 1, rotate: [8, -3, 0] }}
                      transition={{
                        y: { duration: 0.6, delay, times: [0, 0.6, 1], ease: "easeOut" },
                        rotate: { duration: 0.6, delay, times: [0, 0.6, 1], ease: "easeOut" },
                        opacity: { duration: 0.2, delay },
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={SHOWCASE_SRC}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.28)]"
                        style={{ clipPath: boxClip(i), ...(i < HAND_BOXES ? HAND_HOLE : null) }}
                      />
                    </motion.div>

                    {/* Incense wisp rising from the top of the box */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute"
                      style={{
                        left: `${left}%`,
                        width: `${width}%`,
                        top: `${(BOX_TOP / IMG_H) * 100 + 1}%`,
                        height: "20%",
                      }}
                    >
                      <SmokeWisp delay={delay + 0.45} flip={i % 2 === 1} />
                    </div>
                  </React.Fragment>
                );
              })}

              {/* Presenting hand: drawn above the boxes, moves exactly with the mascot */}
              <MascotMotion>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HAND_SRC}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              </MascotMotion>

              {/* Gold sparkle burst as the last box lands */}
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <motion.span
                  key={n}
                  aria-hidden="true"
                  className="absolute h-2 w-2 rotate-45 bg-[#C89B3C]"
                  style={{ left: `${52 + n * 8}%`, top: "30%" }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0], y: [0, -24 - (n % 3) * 10] }}
                  transition={{ duration: 0.9, delay: TEXT_START - 0.25 + n * 0.05, ease: "easeOut" }}
                />
              ))}
            </div>

            {/* BRAND LOCKUP */}
            <div className="mt-6 flex flex-col items-center text-center sm:mt-8">
              <div aria-hidden="true" className="flex overflow-hidden font-brand text-3xl font-extrabold uppercase tracking-[0.2em] sm:text-5xl">
                {"HM BRAND".split("").map((ch, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.55, delay: TEXT_START + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {ch === " " ? " " : ch}
                  </motion.span>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0, letterSpacing: "0.6em" }}
                animate={{ opacity: 1, letterSpacing: "0.28em" }}
                transition={{ duration: 0.8, delay: TEXT_START + 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mt-2 text-[11px] font-bold uppercase text-[#C89B3C] sm:text-xs"
              >
                Smell of Purity · Coimbatore
              </motion.p>
            </div>
          </motion.div>

          {/* Progress bar */}
          <div className="absolute bottom-8 h-[3px] w-48 overflow-hidden bg-[#700B1E] sm:bottom-10 sm:w-64">
            <motion.div
              className="h-full origin-left bg-[#C89B3C]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: TOTAL_MS / 1000, ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
