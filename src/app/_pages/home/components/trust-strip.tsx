"use client";

import React from "react";
import { Leaf, ShieldCheck, Sparkles, Landmark } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";

const PILLARS = [
  {
    num: "01",
    icon: Leaf,
    title: "100% Natural",
    desc: "Only herbs, flowers and forest resins go into the mix.",
    accent: "var(--brand-green)",
    iconBg: "bg-[#EAF5EC]",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Temple Purity",
    desc: "Soft white smoke and a fragrance that stays gentle.",
    accent: "var(--brand-primary)",
    iconBg: "bg-[#FFF2F4]",
  },
  {
    num: "03",
    icon: Sparkles,
    title: "Chemical-Free",
    desc: "Gentle enough for the daily lamp and evening pooja.",
    accent: "var(--brand-amber-bright)",
    iconBg: "bg-brand-surface-cream",
  },
  {
    num: "04",
    icon: Landmark,
    title: "Made in Coimbatore",
    desc: "Rolled by hand in our own Tamil Nadu workshop.",
    accent: "var(--brand-ink)",
    iconBg: "bg-[#E6F0EE]",
  },
];

export function TrustStrip() {
  return (
    <section className="relative w-full overflow-hidden bg-brand-surface-alt py-8 sm:py-12 lg:py-14 font-sans">
      <div className="page-container">
        {/* Header */}
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 sm:mb-8">
          <div>
            <span className="eyebrow mb-1.5">Our promise to you</span>
            <h2 className="font-brand text-lg sm:text-2xl lg:text-3xl font-bold text-brand-heading uppercase tracking-wide leading-tight">
              Honest Ingredients. <span className="text-brand-primary">Safe For Every Home.</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-brand-slate font-normal sm:text-right max-w-sm leading-relaxed">
            What you light in front of your deity should be as pure as the prayer itself. That&rsquo;s the
            standard we hold every batch to.
          </p>
        </Reveal>

        {/* Pillars: 2x2 on mobile/tablet, 4 columns on desktop */}
        <RevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.num} className="h-full">
                <div className="group hover-lift flex h-full flex-col justify-between gap-3 rounded-2xl border border-brand-border bg-white p-3.5 sm:p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-brand-border/80 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${item.iconBg}`}
                      style={{ color: item.accent }}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </div>
                    <span className="font-mono text-[11px] font-bold tracking-wider text-brand-gray/70">
                      {item.num}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-brand text-xs sm:text-base font-bold uppercase tracking-wide text-brand-heading leading-snug transition-colors group-hover:text-brand-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11px] sm:text-[13px] font-medium leading-snug text-brand-slate">
                      {item.desc}
                    </p>
                  </div>

                  <span
                    className="h-[2px] w-7 rounded-full transition-all duration-500 group-hover:w-14"
                    style={{ backgroundColor: item.accent }}
                  />
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>

        {/* Heritage quote bar */}
        <Reveal delay={0.1} className="mt-4 sm:mt-6 relative overflow-hidden rounded-xl sm:rounded-2xl bg-brand-primary text-white px-4 py-3.5 sm:px-7 sm:py-4 border border-brand-accent/35 shadow-2xs">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full border border-brand-accent/25 illustration-spin-slow"
          />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 text-center sm:text-left">
            <div className="space-y-0.5 min-w-0">
              <p className="font-brand text-xs sm:text-base text-brand-accent-soft font-bold tracking-wider uppercase leading-snug">
                &ldquo;Beyond Form, Fragrance Speaks.&rdquo;
              </p>
              <p className="font-sans text-[10px] sm:text-xs text-white/95 font-medium leading-snug">
                &ldquo;உருவத்தைத் தாண்டி, வாசனை பேசுகிறது.&rdquo;
              </p>
            </div>
            <span className="inline-flex self-center sm:self-auto shrink-0 items-center rounded-full border border-brand-accent-soft bg-brand-accent text-brand-darkest px-2.5 py-0.5 sm:px-3.5 sm:py-1 font-brand text-[9px] sm:text-xs font-extrabold uppercase tracking-wider whitespace-nowrap select-none">
              Coimbatore Heritage
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
