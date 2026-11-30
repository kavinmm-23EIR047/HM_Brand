"use client";

import React from "react";
import { motion } from "framer-motion";

export type MascotMood =
  | "vanakkam"
  | "namaste"
  | "agarbatti"
  | "diya"
  | "meditate"
  | "basket"
  | "delivery"
  | "search"
  | "lost";

/** Idle motion applied to the mascot. "none" renders it still. */
export type MascotMotion = "float" | "breathe" | "sway" | "none";

interface MascotProps {
  className?: string;
  size?: number;
  mood?: MascotMood;
  motion?: MascotMotion;
}

type EyeCoord = { lx: number; ly: number; rx: number; ry: number; cheekY?: number };

interface PartRigConfig {
  base: string;
  alt: string;
  wings?: { src: string; origin: string };
  leaves?: { src: string };
  prop?: {
    src: string;
    origin: string;
    anim: "wave" | "swing" | "agarbatti" | "bounce";
  };
  eyes?: EyeCoord;
  embers?: { x: number; y: number }[];
  bellPivot?: { x: number; y: number };
}

const MASCOT_RIGS: Record<Exclude<MascotMood, "namaste">, PartRigConfig> = {
  // 1. Waving "Hi!" Mascot (Login, Home, Vanakkam greetings)
  vanakkam: {
    base: "/images/mascot_parts/mascot_1_base.png",
    wings: { src: "/images/mascot_parts/mascot_1_wings.png", origin: "43% 58%" },
    prop: { src: "/images/mascot_parts/mascot_1_arm.png", origin: "69% 49%", anim: "wave" },
    leaves: { src: "/images/mascot_parts/mascot_1_leaves.png" },
    eyes: { lx: 49.0, ly: 37.2, rx: 65.9, ry: 31.8, cheekY: 38.5 },
    alt: "HM mascot waving hello with fluttering golden wings and floating leaves",
  },
  // 2. Shopping Bag Mascot
  agarbatti: {
    base: "/images/mascot_parts/mascot_2_base.png",
    wings: { src: "/images/mascot_parts/mascot_2_wings.png", origin: "41% 56%" },
    prop: { src: "/images/mascot_parts/mascot_2_bag.png", origin: "75% 44%", anim: "swing" },
    leaves: { src: "/images/mascot_parts/mascot_2_leaves.png" },
    eyes: { lx: 45.8, ly: 37.9, rx: 59.8, ry: 33.6, cheekY: 39.5 },
    alt: "HM mascot happily carrying a lotus shopping bag",
  },
  // 3. Temple Arch Vanakkam Mascot with Hanging Bell glow & petals
  diya: {
    base: "/images/mascot_parts/mascot_3_base.png",
    leaves: { src: "/images/mascot_parts/mascot_3_leaves.png" },
    eyes: { lx: 43.4, ly: 37.4, rx: 56.0, ry: 35.5, cheekY: 41.0 },
    bellPivot: { x: 72.5, y: 18.0 },
    alt: "HM mascot doing Vanakkam inside a temple arch",
  },
  // 4. Meditating Calmly with Sleeping Kitten
  meditate: {
    base: "/images/mascot_parts/mascot_4_base.png",
    leaves: { src: "/images/mascot_parts/mascot_4_leaves.png" },
    eyes: { lx: 46.5, ly: 38.0, rx: 61.0, ry: 33.0, cheekY: 40.5 },
    alt: "HM mascot meditating calmly beside a sleeping kitten",
  },
  // 5. Winking Vanakkam with Pink Lotuses & Golden Swirls
  basket: {
    base: "/images/mascot_parts/mascot_5_base.png",
    wings: { src: "/images/mascot_parts/mascot_5_wings.png", origin: "40% 50%" },
    leaves: { src: "/images/mascot_parts/mascot_5_leaves.png" },
    eyes: { lx: 44.5, ly: 36.6, rx: 60.9, ry: 34.8, cheekY: 40.5 },
    alt: "HM mascot winking warmly with folded hands between lotus blooms",
  },
  // 6. Loban Agarbatti Jar & Burning Agarbattis
  delivery: {
    base: "/images/mascot_parts/mascot_6_base.png",
    wings: { src: "/images/mascot_parts/mascot_6_wings.png", origin: "40% 56%" },
    prop: { src: "/images/mascot_parts/mascot_6_agarbatti.png", origin: "86% 88%", anim: "agarbatti" },
    leaves: { src: "/images/mascot_parts/mascot_6_leaves.png" },
    eyes: { lx: 32.7, ly: 37.9, rx: 45.8, ry: 32.5, cheekY: 39.5 },
    embers: [
      { x: 82.0, y: 49.3 },
      { x: 84.5, y: 47.0 },
      { x: 89.1, y: 49.1 },
    ],
    alt: "HM mascot presenting the 4-in-1 Loban jar with glowing agarbattis",
  },
  // 7. Temple Lotus Meditation + Burning Agarbatti Smoke
  search: {
    base: "/images/mascot_parts/mascot_7_base.png",
    eyes: { lx: 44.1, ly: 46.0, rx: 58.4, ry: 44.9, cheekY: 49.0 },
    embers: [
      { x: 85.5, y: 48.2 },
      { x: 87.6, y: 43.7 },
      { x: 90.2, y: 46.9 },
    ],
    alt: "HM mascot meditating peacefully beside temple agarbattis",
  },
  // 8. Gift Box Mascot
  lost: {
    base: "/images/mascot_parts/mascot_8_base.png",
    wings: { src: "/images/mascot_parts/mascot_8_wings.png", origin: "44% 56%" },
    prop: { src: "/images/mascot_parts/mascot_8_gift.png", origin: "70% 54%", anim: "bounce" },
    eyes: { lx: 50.0, ly: 36.2, rx: 71.1, ry: 32.8, cheekY: 39.5 },
    alt: "HM mascot happily presenting a festive fragrance gift box",
  },
};

function MascotFrame({
  mood,
  size = 200,
  className = "",
  motion: motionMode = "float",
}: {
  mood: Exclude<MascotMood, "namaste">;
  size?: number;
  className?: string;
  motion?: MascotMotion;
}) {
  const rig = MASCOT_RIGS[mood];
  const staticMode = motionMode === "none";

  return (
    <div
      className={`mascot group/mascot relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Soft warm halo */}
      <span aria-hidden="true" className="mascot-halo pointer-events-none absolute inset-[14%] rounded-full" />

      {/* Ground shadow for floating poses */}
      {motionMode === "float" && (
        <span
          aria-hidden="true"
          className="mascot-shadow pointer-events-none absolute bottom-[2%] left-1/2 h-[6%] w-[46%] -translate-x-1/2 rounded-[50%]"
        />
      )}

      {/* Articulated Multi-Part Rig */}
      <div className={`relative h-full w-full ${staticMode ? "" : motionMode === "breathe" ? "mascot-breathe" : ""}`}>
        {/* 1. Floating Petals & Leaves Layer (independent drift) */}
        {rig.leaves && (
          <motion.img
            src={rig.leaves.src}
            alt=""
            aria-hidden="true"
            animate={
              staticMode
                ? undefined
                : { y: [-3, 4, -3], rotate: [-1.2, 1.5, -1.2] }
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain select-none"
          />
        )}

        {/* 2. Golden Lotus Wings Layer (gently flutters from shoulder root) */}
        {rig.wings && (
          <motion.img
            src={rig.wings.src}
            alt=""
            aria-hidden="true"
            style={{ transformOrigin: rig.wings.origin }}
            animate={
              staticMode
                ? undefined
                : { rotate: [-3.5, 2.5, -3.5], scaleX: [1, 0.96, 1] }
            }
            transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(74,63,53,0.12)] select-none"
          />
        )}

        {/* 3. Base Body & Head (gentle breathing/alive motion) */}
        <motion.div
          style={{ transformOrigin: "center bottom" }}
          animate={
            staticMode
              ? undefined
              : motionMode === "sway"
              ? { rotate: [-2, 2, -2], y: [0, -3, 0] }
              : { y: [0, -3.5, 0], scaleY: [1, 1.015, 1] }
          }
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="relative h-full w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rig.base}
            alt={rig.alt}
            className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(74,63,53,0.18)] select-none"
          />

          {/* Natural Blush Cheek Warmth & Subtle Blink Sparkle Overlay */}
          {!staticMode && rig.eyes && (
            <>
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [0.15, 0.45, 0.15] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  left: `${rig.eyes.lx - 4}%`,
                  top: `${(rig.eyes.cheekY ?? rig.eyes.ly + 2)}%`,
                }}
                className="pointer-events-none absolute h-[7%] w-[8%] rounded-full bg-[#FF7A59]/35 blur-[3px]"
              />
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [0.15, 0.45, 0.15] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  left: `${rig.eyes.rx - 2}%`,
                  top: `${(rig.eyes.cheekY ?? rig.eyes.ry + 2) - 4}%`,
                }}
                className="pointer-events-none absolute h-[7%] w-[8%] rounded-full bg-[#FF7A59]/35 blur-[3px]"
              />
              {/* Periodic subtle blink / eyelid wink overlay */}
              <motion.span
                aria-hidden="true"
                animate={{ scaleY: [0, 0, 1, 0], opacity: [0, 0, 0.9, 0] }}
                transition={{ duration: 3.8, times: [0, 0.88, 0.93, 1], repeat: Infinity }}
                style={{ left: `${rig.eyes.rx - 3.2}%`, top: `${rig.eyes.ry - 2.2}%` }}
                className="pointer-events-none absolute h-[4.5%] w-[6.5%] rounded-full bg-[#FFD44D]"
              />
            </>
          )}
        </motion.div>

        {/* 4. Articulated Limb / Prop Layer (Waving Arm, Swinging Bag, Bouncing Gift, Agarbattis) */}
        {rig.prop && (
          <motion.img
            src={rig.prop.src}
            alt=""
            aria-hidden="true"
            style={{ transformOrigin: rig.prop.origin }}
            animate={
              staticMode
                ? undefined
                : rig.prop.anim === "wave"
                ? { rotate: [0, -11, 9, -10, 7, 0] }
                : rig.prop.anim === "swing"
                ? { rotate: [-4, 4, -4] }
                : rig.prop.anim === "bounce"
                ? { y: [0, -4, 0], rotate: [-2.5, 2.5, -2.5] }
                : { rotate: [-2, 2, -2] }
            }
            transition={
              rig.prop.anim === "wave"
                ? { duration: 2.3, repeat: Infinity, repeatDelay: 0.7, ease: "easeInOut" }
                : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
            }
            className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_8px_14px_rgba(74,63,53,0.16)] select-none"
          />
        )}

        {/* 5. Live Glowing Agarbatti Embers & Animated White Curling Smoke Streams */}
        {!staticMode &&
          rig.embers &&
          rig.embers.map((ember, i) => (
            <div
              key={i}
              aria-hidden="true"
              style={{ left: `${ember.x}%`, top: `${ember.y}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              {/* Glowing Ember Pulse */}
              <motion.span
                animate={{ scale: [0.8, 1.45, 0.8], opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 1.5 + i * 0.25, repeat: Infinity, ease: "easeInOut" }}
                className="block h-2 w-2 rounded-full bg-[#FF5A1F] shadow-[0_0_8px_#FFD166]"
              />
              {/* Animated White Aromatic Smoke Wisp Rising Upward */}
              <motion.svg
                viewBox="0 0 24 44"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 h-9 w-5 overflow-visible"
              >
                <motion.path
                  d="M12 42 C 6 31, 18 22, 10 12 C 4 5, 15 0, 11 -6"
                  fill="none"
                  stroke="rgba(255,255,255,0.75)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.2, opacity: 0, y: 2 }}
                  animate={{ pathLength: 1, opacity: [0, 0.85, 0], y: -8 }}
                  transition={{ duration: 2.1 + i * 0.2, delay: i * 0.35, repeat: Infinity, ease: "easeOut" }}
                />
              </motion.svg>
            </div>
          ))}

        {/* 6. Subtle Bell Shimmer Pulse on Temple Diya Mascot */}
        {!staticMode && rig.bellPivot && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [0.9, 1.25, 0.9], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            style={{ left: `${rig.bellPivot.x}%`, top: `${rig.bellPivot.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-[#FFD166]/35 blur-md"
          />
        )}
      </div>
    </div>
  );
}

export function MascotArt({ className = "", size = 200, mood = "vanakkam", motion = "float" }: MascotProps) {
  const key = mood === "namaste" ? "vanakkam" : mood;
  return <MascotFrame mood={key} size={size} className={className} motion={motion} />;
}

type PoseProps = { size?: number; className?: string; motion?: MascotMotion };

export const MascotNamaste = (p: PoseProps) => <MascotFrame mood="vanakkam" {...p} />;
export const MascotVanakkam = MascotNamaste;
export const MascotAgarbatti = (p: PoseProps) => <MascotFrame mood="agarbatti" {...p} />;
export const MascotDiya = (p: PoseProps) => <MascotFrame mood="diya" {...p} />;
export const MascotMeditate = (p: PoseProps) => <MascotFrame mood="meditate" motion="breathe" {...p} />;
export const MascotBasket = (p: PoseProps) => <MascotFrame mood="basket" {...p} />;
export const MascotDelivery = (p: PoseProps) => <MascotFrame mood="delivery" {...p} />;
export const MascotSearch = (p: PoseProps) => <MascotFrame mood="search" motion="sway" {...p} />;
export const MascotLost = (p: PoseProps) => <MascotFrame mood="lost" motion="sway" {...p} />;
