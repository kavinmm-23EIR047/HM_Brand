"use client";

import React from "react";
import { Leaf, ShieldCheck, Sparkles, Landmark } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";

const PILLARS = [
  {
    num: "01",
    icon: Leaf,
    title: "100% Natural",
    desc: "Herbs, flower powders and tree resins. That’s the mix.",
    accent: "var(--brand-green)",
    iconBg: "bg-[#EAF5EC]",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Soft White Smoke",
    desc: "Easy on the eyes, and it won’t blacken your walls.",
    accent: "var(--brand-primary)",
    iconBg: "bg-[#FFF2F4]",
  },
  {
    num: "03",
    icon: Sparkles,
    title: "No Harsh Chemicals",
    desc: "Fine to light every morning and every evening.",
    accent: "var(--brand-amber-bright)",
    iconBg: "bg-brand-surface-cream",
  },
  {
    num: "04",
    icon: Landmark,
    title: "Made in Coimbatore",
    desc: "Made in our own workshop in Peelamedu.",
    accent: "var(--brand-ink)",
    iconBg: "bg-[#E6F0EE]",
  },
];

export function TrustStrip() {
  return (
    <section className="section-spacing relative w-full overflow-hidden font-sans">
      <div className="page-container">
        {/* Header */}
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 sm:mb-8">
          <div>
            <span className="eyebrow mb-1.5">Our promise to you</span>
            <h2 className="font-brand text-lg sm:text-2xl lg:text-3xl font-bold text-brand-heading uppercase tracking-wide leading-tight">
              Honest ingredients. <span className="text-brand-primary">Nothing to hide.</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-brand-slate font-normal sm:text-right max-w-sm leading-relaxed">
            We make it the way we&rsquo;d want it for our own pooja room. Here&rsquo;s what that means.
          </p>
        </Reveal>

        {/* Pillars: 2x2 on mobile/tablet, 4 columns on desktop */}
        <RevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.num} className="h-full">
                <div className="card-box group h-full justify-between gap-3 p-3.5 sm:p-5">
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

      </div>
    </section>
  );
}
