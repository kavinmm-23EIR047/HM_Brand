"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Heart, Sparkles } from "lucide-react";
import { Reveal, RevealGroup, RevealItem, SplitHeading } from "@/components/motion/reveal";

const STORY_VALUES = [
  {
    number: "01",
    title: "Pure Resins",
    desc: "Real loban and forest herbs.",
    icon: Leaf,
    accent: "var(--brand-green)",
    iconBg: "bg-[#EAF5EC]",
  },
  {
    number: "02",
    title: "Temple Purity",
    desc: "A calm, clean fragrance.",
    icon: Heart,
    accent: "var(--brand-primary)",
    iconBg: "bg-[#FFF2F4]",
  },
  {
    number: "03",
    title: "Local Artisans",
    desc: "Hand-rolled in Peelamedu.",
    icon: Sparkles,
    accent: "var(--brand-amber-bright)",
    iconBg: "bg-brand-surface-cream",
  },
];

export function OurStorySection() {
  return (
    <section className="relative w-full overflow-hidden bg-brand-surface-alt py-6 sm:py-12 lg:py-16 font-sans">
      {/* Aval-inspired subtle Kolam Dot Heritage Wash */}
      <div
        aria-hidden="true"
        className="kolam-dots pointer-events-none absolute inset-y-0 left-0 w-1/2 opacity-35 [mask-image:linear-gradient(90deg,black,transparent)]"
      />
      <div className="page-container relative z-10">
        {/* TOP / MAIN SPLIT: LEFT IMAGE + RIGHT CONTENT (Mobile & Desktop) */}
        <div className="flex flex-row items-center gap-3.5 sm:gap-8 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* LEFT: ILLUSTRATION */}
          <Reveal direction="right" className="w-28 min-[400px]:w-32 sm:w-52 lg:w-auto lg:col-span-5 shrink-0 flex justify-center">
            <div className="group relative w-full max-w-[340px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[8%] rounded-full border border-brand-border bg-white"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2%] rounded-full border border-dashed border-brand-accent/40 illustration-spin-slow"
              />
              <span aria-hidden="true" className="mascot-halo pointer-events-none absolute inset-[12%] rounded-full" />
              <div className="relative aspect-square w-full mascot-breathe">
                <Image
                  src="/images/hm_story_yoga_god_virtue.png"
                  alt="HM Agarbattis mascot meditating on a lotus flower with diya and temple bell"
                  fill
                  sizes="(max-width: 640px) 128px, (max-width: 1024px) 208px, 340px"
                  className="object-contain transition-transform duration-700 group-hover:scale-[1.04] drop-shadow-[0_14px_22px_rgba(74,63,53,0.16)]"
                />
              </div>
              <div className="hidden sm:flex mt-3 justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 py-1 font-tagline text-[10px] font-bold uppercase tracking-[0.08em] text-brand-green shadow-2xs whitespace-nowrap">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                  Coimbatore Heritage
                </span>
              </div>
            </div>
          </Reveal>

          {/* RIGHT: SHORT CONTENT + VALUES + CTA */}
          <Reveal direction="left" delay={0.1} className="flex-1 min-w-0 lg:col-span-7">
            <div className="mb-1.5 sm:mb-2.5 flex items-center gap-1.5">
              <span className="eyebrow">ABOUT OUR CRAFT</span>
            </div>

            <SplitHeading
              as="h2"
              text="Pure Incense, Made With Devotion."
              className="font-brand text-base sm:text-2xl lg:text-3xl font-bold leading-tight tracking-wide text-brand-heading uppercase"
            />

            <p className="mt-1 sm:mt-2 font-sans text-[11px] sm:text-sm leading-snug sm:leading-relaxed text-brand-slate font-normal max-w-lg">
              We start with flowers offered at temples, natural tree resins and herbs our families have
              trusted for generations. Each stick is rolled by hand in our Coimbatore workshop, slowly and
              carefully, so the fragrance you light at home is one you can trust.
            </p>

            {/* 3 VALUES: Compact 3-column mini-grid on sm+ */}
            <RevealGroup className="hidden sm:grid sm:grid-cols-3 gap-3 mt-5">
              {STORY_VALUES.map((value) => {
                const Icon = value.icon;
                return (
                  <RevealItem
                    key={value.number}
                    className="group hover-lift flex flex-col justify-between gap-2 rounded-xl border border-brand-border bg-white p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border border-brand-border/80 ${value.iconBg}`}
                        style={{ color: value.accent }}
                      >
                        <Icon size={15} strokeWidth={2} />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-brand-gray">
                        {value.number}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-brand text-xs font-bold text-brand-heading uppercase tracking-wide group-hover:text-brand-primary transition-colors">
                        {value.title}
                      </h3>
                      <p className="text-[11px] text-brand-slate leading-snug mt-0.5">
                        {value.desc}
                      </p>
                    </div>
                  </RevealItem>
                );
              })}
            </RevealGroup>

            {/* CTA Row (Aval Curtain-Sweep CTA + Editorial Underline Link) */}
            <div className="mt-3 sm:mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/about"
                className="btn-aval btn-aval-crimson group inline-flex min-h-9 sm:min-h-11 items-center justify-center gap-1.5 rounded-full bg-brand-primary text-white px-4 py-1.5 sm:px-6 sm:py-2 font-brand text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-xs whitespace-nowrap"
              >
                <span>Read Our Story</span>
                <ArrowRight size={12} className="arrow sm:h-3.5 sm:w-3.5" />
              </Link>
              <Link
                href="/craftsmanship"
                className="link-line text-[11px] sm:text-xs uppercase tracking-wider text-brand-heading hover:text-brand-primary whitespace-nowrap"
              >
                See the Workshop
              </Link>
            </div>
          </Reveal>
        </div>

        {/* MOBILE COMPACT 3-PILLAR STRIP (Zero stacking bloat) */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:hidden">
          {STORY_VALUES.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.number}
                className="flex flex-col gap-1 rounded-xl border border-brand-border bg-white p-2.5"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md ${value.iconBg}`}
                    style={{ color: value.accent }}
                  >
                    <Icon size={12} strokeWidth={2.1} />
                  </span>
                  <span className="font-mono text-[9px] font-bold text-brand-gray">
                    {value.number}
                  </span>
                </div>
                <span className="font-brand text-[10px] font-bold uppercase text-brand-heading leading-tight">
                  {value.title}
                </span>
                <span className="text-[10px] text-brand-slate leading-tight">
                  {value.desc}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

