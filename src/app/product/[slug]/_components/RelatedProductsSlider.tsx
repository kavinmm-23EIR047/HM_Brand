"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { Product } from "@/lib/products";

interface RelatedProductsSliderProps {
  products: Product[];
}

export function RelatedProductsSlider({ products }: RelatedProductsSliderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  if (!products || products.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const scrollAmount = clientWidth * 0.85;
    const newScroll = direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
    scrollRef.current.scrollTo({ left: newScroll, behavior: "smooth" });
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 0) return;
    const totalDots = Math.min(5, products.length);
    const index = Math.round((scrollLeft / maxScroll) * (totalDots - 1));
    setActiveDot(Math.min(totalDots - 1, Math.max(0, index)));
  };

  const totalDots = Math.min(5, products.length);

  return (
    <section className="w-full rounded-2xl bg-brand-surface-warm/45 px-3 py-4 font-sans sm:rounded-3xl sm:px-6 sm:py-6">
      {/* ── HEADER ROW: TITLE & ACTION BUTTONS (NO CONTAINER) ── */}
      <div className="mb-4 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:items-end">
        <div>
          <span className="mb-1 block font-space text-[10px] font-bold tracking-[0.16em] text-brand-primary uppercase">
            YOU MIGHT ALSO LIKE
          </span>
          <h2 className="font-playfair text-2xl font-bold leading-snug tracking-tight text-brand-ink sm:text-3xl lg:text-[34px]">
            Complete your pooja shelf
          </h2>
          <p className="mt-1 max-w-xl text-xs text-brand-ink/70 sm:text-sm">
            Fragrances and essentials selected to pair naturally with this product.
          </p>
        </div>

        {/* Action Controls: View All + Prev/Next Arrows */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 self-start sm:self-end">
          <Link
            href="/shop"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-btn bg-brand-primary px-3.5 py-2 text-xs font-bold text-white shadow-2xs transition-all hover:bg-brand-primary-hover active:scale-95 sm:px-4 sm:py-2.5"
          >
            <span>See all products</span>
            <ArrowRight size={13} />
          </Link>

          {/* Prev / Next Slide Arrows */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Previous products"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs transition hover:bg-brand-primary hover:text-white active:scale-95"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Next products"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs transition hover:bg-brand-primary hover:text-white active:scale-95"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ── SLIDE BASED TRACK (BORDER-CUTTING HORIZONTAL SCROLL) ── */}
      <div className="relative w-full">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex snap-x gap-3 overflow-x-auto px-1 py-2 scrollbar-none no-scrollbar scroll-smooth sm:gap-4"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {products.map((product) => (
            <div
              key={product.slug}
              className="w-[210px] flex-none snap-start min-[420px]:w-[225px] sm:w-[250px] md:w-[270px] lg:w-[280px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      {/* ── PAGINATION DOTS ── */}
      {totalDots > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: totalDots }).map((_, dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => {
                if (!scrollRef.current) return;
                const { scrollWidth, clientWidth } = scrollRef.current;
                const maxScroll = scrollWidth - clientWidth;
                if (maxScroll > 0) {
                  scrollRef.current.scrollTo({
                    left: (dot / (totalDots - 1)) * maxScroll,
                    behavior: "smooth",
                  });
                }
                setActiveDot(dot);
              }}
              aria-label={`Go to slide ${dot + 1}`}
              className={`block rounded-full transition-all duration-300 cursor-pointer ${
                activeDot === dot ? "h-2 w-8 bg-brand-primary" : "h-2 w-2 bg-brand-border hover:bg-brand-primary/60"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
