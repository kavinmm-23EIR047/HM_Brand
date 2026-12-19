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

        <RevealGroup stagger={0.04} amount={0.1} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-5 sm:gap-3 lg:gap-4">
          {categories.map((item) => (
            <RevealItem key={item.slug} className="h-full">
              <Link
                href={item.href}
                className="tile-sweep group flex h-full flex-col items-center border border-brand-border bg-white px-2.5 py-3 text-center transition-colors duration-500 hover:border-brand-primary sm:px-3 sm:py-4"
              >
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 shrink-0 overflow-hidden bg-brand-primary p-2">
                  <RitualArt kind={item.art} className="h-full w-full" />
                  <span className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-brand-accent text-brand-ink transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight size={11} strokeWidth={2.5} />
                  </span>
                </div>
                <span className="mt-2.5 font-brand text-xs font-bold uppercase leading-tight tracking-wide text-brand-heading transition-colors duration-300 group-hover:text-white sm:text-[13px]">
                  {item.name}
                </span>
                <span className="mt-1 line-clamp-1 text-[11px] text-brand-slate transition-colors duration-300 group-hover:text-white/80">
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
