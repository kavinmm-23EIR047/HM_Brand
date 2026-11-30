"use client";

import React from "react";
import Image from "next/image";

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

const MASCOT_ART: Record<Exclude<MascotMood, "namaste">, { src: string; alt: string }> = {
  vanakkam: { src: "/images/mascot_1.png", alt: "HM mascot greeting you with folded hands" },
  agarbatti: { src: "/images/mascot_2.png", alt: "HM mascot holding a lit agarbatti" },
  diya: { src: "/images/mascot_3.png", alt: "HM mascot holding a glowing diya" },
  meditate: { src: "/images/mascot_4.png", alt: "HM mascot sitting in calm meditation" },
  basket: { src: "/images/mascot_5.png", alt: "HM mascot carrying a pooja basket" },
  delivery: { src: "/images/mascot_6.png", alt: "HM mascot on the way with your order" },
  search: { src: "/images/mascot_7.png", alt: "HM mascot searching with a magnifier" },
  lost: { src: "/images/mascot_8.png", alt: "HM mascot looking around, a little lost" },
};

function MascotFrame({
  mood,
  size = 200,
  className = "",
  motion = "float",
}: {
  mood: Exclude<MascotMood, "namaste">;
  size?: number;
  className?: string;
  motion?: MascotMotion;
}) {
  const art = MASCOT_ART[mood];
  const motionClass = motion === "none" ? "" : `mascot-${motion}`;

  return (
    <div
      className={`mascot group/mascot relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Soft halo that pulses behind the character */}
      <span aria-hidden="true" className="mascot-halo pointer-events-none absolute inset-[14%] rounded-full" />
      <div className={`relative h-full w-full ${motionClass}`}>
        <div className="mascot-hover relative h-full w-full">
          <Image src={art.src} alt={art.alt} fill sizes={`${size}px`} className="object-contain drop-shadow-[0_10px_18px_rgba(74,63,53,0.18)]" unoptimized />
        </div>
      </div>
      {/* Ground shadow that breathes with the float */}
      {motion === "float" && (
        <span aria-hidden="true" className="mascot-shadow pointer-events-none absolute bottom-[2%] left-1/2 h-[6%] w-[46%] -translate-x-1/2 rounded-[50%]" />
      )}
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
