"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { RitualArt } from "@/components/illustrations/RitualArt";
import { useStore } from "@/components/store";
import { mergeCategoriesWithDb } from "./category-strip";
import { SectionHeader } from "./section-header";

/**
 * Category showcase: horizontally scrollable rail with prev/next buttons and
 * gentle auto-scroll on mobile/compact screens, plus balanced 5-column grid on desktop.
 */
export function CategoryGrid() {
  const { dbCategories } = useStore();
  const categories = mergeCategoriesWithDb(dbCategories);
  const railRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const scrollByDirection = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.65));
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) return;

    if (dir === 1 && el.scrollLeft >= maxScroll - 6) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir === -1 && el.scrollLeft <= 6) {
      el.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * step, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      const el = railRef.current;
      if (!el || el.scrollWidth <= el.clientWidth + 4) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= maxScroll - 6) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 132, behavior: "smooth" });
      }
    }, 3200);
    return () => clearInterval(timer);
  }, [isPaused]);

  const navButtons = (
    <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
      <button
        type="button"
        onClick={() => scrollByDirection(-1)}
        aria-label="Scroll categories left"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C89B3C]/45 bg-white text-brand-primary shadow-2xs transition hover:border-brand-primary hover:bg-brand-primary hover:text-white active:scale-95"
      >
        <ChevronLeft size={16} strokeWidth={2.4} />
      </button>
      <button
        type="button"
        onClick={() => scrollByDirection(1)}
        aria-label="Scroll categories right"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C89B3C]/45 bg-white text-brand-primary shadow-2xs transition hover:border-brand-primary hover:bg-brand-primary hover:text-white active:scale-95"
      >
        <ChevronRight size={16} strokeWidth={2.4} />
      </button>
    </div>
  );

  return (
    <section
      className="section-spacing"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="page-container">
        <SectionHeader
          eyebrow="Shop by category"
          title="Everything for your pooja"
          action={navButtons}
        />

        <div
          ref={railRef}
          className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 scroll-px-1 pb-2 scrollbar-none sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-5 lg:gap-4"
        >
          {categories.map((item) => (
            <div key={item.slug} className="h-full w-[112px] shrink-0 snap-start sm:w-auto">
              <Link
                href={item.href}
                className="tile-sweep group flex h-full flex-col items-center border border-brand-border bg-white px-2.5 py-3 text-center transition-colors duration-500 hover:border-brand-primary sm:px-3 sm:py-4"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-brand-primary p-2 sm:h-20 sm:w-20 lg:h-24 lg:w-24">
                  <RitualArt kind={item.art} className="h-full w-full" />
                  <span className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-brand-accent text-brand-ink transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight size={11} strokeWidth={2.5} />
                  </span>
                </div>
                <span className="mt-2 font-brand text-[11px] font-bold uppercase leading-tight tracking-wide text-brand-heading transition-colors duration-300 group-hover:text-white sm:text-[13px]">
                  {item.name}
                </span>
                <span className="mt-1 line-clamp-1 text-[11px] text-brand-slate max-sm:!hidden transition-colors duration-300 group-hover:text-white/80">
                  {item.subtitle}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
