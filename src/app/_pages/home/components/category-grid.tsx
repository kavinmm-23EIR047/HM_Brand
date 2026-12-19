"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RitualArt } from "@/components/illustrations/RitualArt";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { useStore } from "@/components/store";
import { mergeCategoriesWithDb } from "./category-strip";
import { SectionHeader } from "./section-header";

/**
 * Compact category grid displaying all active top-level categories with smaller
 * centered illustrations so every category fits cleanly on screen.
 */
export function CategoryGrid() {
  const { dbCategories } = useStore();
  const categories = mergeCategoriesWithDb(dbCategories);

  return (
    <section className="section-spacing">
      <div className="page-container">
        <SectionHeader eyebrow="Shop by category" title="Everything for your pooja" />

        <RevealGroup stagger={0.04} amount={0.1} className="-mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-5 lg:gap-4">
          {categories.map((item) => (
            <RevealItem key={item.slug} className="h-full w-[104px] shrink-0 snap-start sm:w-auto">
              <Link
                href={item.href}
                className="tile-sweep group flex h-full flex-col items-center border border-brand-border bg-white px-2.5 py-3 text-center transition-colors duration-500 hover:border-brand-primary sm:px-3 sm:py-4"
              >
                <div className="relative h-14 w-14 sm:h-20 sm:w-20 lg:h-24 lg:w-24 shrink-0 overflow-hidden bg-brand-primary p-2">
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
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
