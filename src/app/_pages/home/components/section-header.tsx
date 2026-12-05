"use client";

import React from "react";
import { SplitHeading } from "@/components/motion/reveal";

/** Consistent home-page section heading: eyebrow, animated title, optional action on the right. */
export function SectionHeader({
  eyebrow,
  title,
  action,
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  action?: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <span className={`eyebrow mb-2 ${dark ? "!text-brand-accent" : ""}`}>{eyebrow}</span>
        <SplitHeading
          as="h2"
          text={title}
          className={`font-brand text-xl font-bold uppercase leading-tight tracking-wide sm:text-3xl lg:text-4xl ${
            dark ? "text-white" : "text-brand-heading"
          }`}
        />
      </div>
      {action}
    </div>
  );
}
