"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { RitualArt } from "@/components/illustrations/RitualArt";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { useStore } from "@/components/store";
import { fallbackCategories } from "./category-strip";
import { SectionHeader } from "./section-header";

/**
 * Bento category grid. Each tile's illustration comes alive on hover
 * (smoke rises, embers glow, flames flicker, the gift box opens).
 *
 * Mobile  (2 cols): feature tile is a full-width horizontal card, then 8 tiles in a 2×4 grid.
 * Tablet  (4 cols): feature tile is 2×2, then 8 tiles → closes at 4×3.
 * Desktop (6 cols): feature tile is 2×2, then 8 tiles → closes at 6×2.
 */
export function CategoryGrid() {
  const { dbCategories } = useStore();

  const categories = fallbackCategories.map((item) => {
    const match = dbCategories?.find((c) => c.slug === item.slug);
    return match ? { ...item, name: match.name || item.name } : item;
  });

  const [featured, ...rest] = categories;

  return (
    <section className="section-spacing">
      <div className="page-container">
        <SectionHeader eyebrow="Shop by category" title="Everything for your pooja" />

        <RevealGroup stagger={0.05} amount={0.1} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6 lg:gap-4">
          {/* Feature tile */}
          <RevealItem className="col-span-2 sm:row-span-2">
            <Link
              href={featured.href}
              className="tile-sweep group flex h-full flex-row items-stretch border border-brand-border bg-white transition-colors duration-500 hover:border-brand-primary sm:flex-col"
            >
              <div className="relative w-[46%] shrink-0 overflow-hidden bg-brand-primary sm:w-full sm:flex-1">
                <div className="aspect-square sm:absolute sm:inset-0 sm:aspect-auto">
                  <RitualArt kind={featured.art} className="h-full w-full p-2 sm:p-6" />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-center p-4 sm:flex-none sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">Most loved</span>
                  <h3 className="mt-1 font-brand text-lg font-bold uppercase leading-tight tracking-wide text-brand-heading transition-colors duration-300 group-hover:text-white sm:text-2xl">
                    {featured.name}
                  </h3>
                  <p className="mt-1 text-xs text-brand-slate transition-colors duration-300 group-hover:text-white/80 sm:text-sm">
                    {featured.subtitle}
                  </p>
                </div>
                <span className="mt-3 inline-flex w-fit items-center gap-1.5 border-b-2 border-brand-accent pb-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-ink transition-colors duration-300 group-hover:text-white sm:mt-0">
                  Shop <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </RevealItem>

          {/* Standard tiles */}
          {rest.map((item) => (
            <RevealItem key={item.slug} className="h-full">
              <Link
                href={item.href}
                className="tile-sweep group flex h-full flex-col border border-brand-border bg-white p-2 transition-colors duration-500 hover:border-brand-primary sm:p-2.5"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-brand-primary">
                  <RitualArt kind={item.art} className="h-full w-full p-1.5" />
                  <span className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center bg-brand-accent text-brand-ink transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight size={14} strokeWidth={2.5} />
                  </span>
                </div>
                <span className="flex min-h-[2.75rem] items-center justify-center px-1 pt-2 text-center font-brand text-xs font-bold uppercase leading-tight tracking-wide text-brand-heading transition-colors duration-300 group-hover:text-white sm:text-[13px]">
                  {item.name}
                </span>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
