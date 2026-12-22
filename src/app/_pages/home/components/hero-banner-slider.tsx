"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/components/store";
import { optimizeCloudinaryUrl } from "@/lib/products";

function safeBannerHref(value?: string | null) {
  if (!value) return "/shop";
  const path = value.split(/[?#]/, 1)[0];
  return ["/", "/about", "/shop", "/contact", "/wholesale", "/partners"].includes(path) ? value : "/shop";
}

interface SlideItem {
  id?: string;
  title?: string;
  desktopImage: string;
  mobileImage?: string;
  href: string;
}

export function HeroBannerSlider() {
  const { dbBanners, isBannersLoading } = useStore();

  const activeSlides: SlideItem[] = (dbBanners ?? [])
    .filter((b: any) => !b.position || b.position === "HERO_MAIN")
    .filter((b: any) => typeof (b.desktopImage || b.image) === "string" && (b.desktopImage || b.image).trim().length > 0)
    .map((b: any) => ({
      id: b.id,
      title: b.title || "HM Brand",
      desktopImage: optimizeCloudinaryUrl(b.desktopImage || b.image || "", 1600),
      mobileImage: b.mobileImage ? optimizeCloudinaryUrl(b.mobileImage, 900) : undefined,
      href: safeBannerHref(b.ctaLink),
    }));

  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const total = activeSlides.length;
  const AUTOPLAY_DELAY_MS = 8000;

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Keep the current index valid when banners change.
  useEffect(() => {
    if (current >= total) {
      setCurrent(0);
    }
  }, [current, total]);

  // Autoplay with comfortable reading delay; pauses on hover and resets after manual navigation
  useEffect(() => {
    if (total <= 1 || isPaused) return;

    const timer = setTimeout(nextSlide, AUTOPLAY_DELAY_MS);

    return () => clearTimeout(timer);
  }, [total, current, isPaused, nextSlide]);

  // Mobile swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (
      touchStartX.current === null ||
      touchEndX.current === null
    ) {
      return;
    }

    const distance = touchStartX.current - touchEndX.current;

    if (distance > 50) nextSlide();
    else if (distance < -50) prevSlide();

    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (activeSlides.length === 0) {
    if (!isBannersLoading) return null;
    return (
      <section aria-label="Loading banners" aria-busy="true" className="w-full bg-[#FAF6EC]">
        <div className="aspect-[16/7] w-full animate-pulse bg-[#EFE7D8] sm:aspect-[21/7]" />
      </section>
    );
  }

  return (
    <section
      aria-label="Promotional Hero Banners"
      className="relative w-full overflow-hidden bg-brand-surface-alt select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full-width edge-to-edge hero slider */}
      <div className="group relative w-full overflow-hidden">

          {/* Carousel track */}
          <div
            className="flex w-full items-stretch transition-transform duration-700 ease-in-out motion-reduce:transition-none"
            style={{
              transform: `translateX(-${current * 100}%)`,
            }}
          >
            {activeSlides.map((slide, index) => {
              const content = (
                <div className="relative isolate w-full overflow-hidden bg-[#FAF6EC]">
                  {/* Keep the full banner artwork flush edge to edge with zero gaps or cropping. */}
                  <picture className="block w-full">
                    {slide.mobileImage && <source media="(max-width: 767px)" srcSet={slide.mobileImage} />}
                    <img
                      src={slide.desktopImage}
                      alt={slide.title || "HM Brand Banner"}
                      draggable={false}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      loading={index === 0 ? "eager" : "lazy"}
                      className="block h-auto w-full min-w-full object-contain object-center"
                    />
                  </picture>
                </div>
              );

              return (
                <div
                  key={slide.id || index}
                  className="w-full min-w-0 flex-[0_0_100%]"
                >
                  {slide.href ? (
                    <Link
                      href={slide.href}
                      aria-label={slide.title || "Explore collection"}
                      className="block w-full"
                    >
                      {content}
                    </Link>
                  ) : (
                    content
                  )}
                </div>
              );
            })}
          </div>

          {/* Navigation arrows — shown only on hover/focus so banner artwork stays unobstructed */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous banner"
                className="pointer-events-none absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C89B3C]/40 bg-white/90 text-brand-primary opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-brand-primary hover:bg-brand-primary hover:text-white active:scale-95 group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 sm:left-4 sm:h-11 sm:w-11 lg:left-6"
              >
                <ChevronLeft size={20} strokeWidth={2.5} className="-translate-x-px" />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next banner"
                className="pointer-events-none absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C89B3C]/40 bg-white/90 text-brand-primary opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-brand-primary hover:bg-brand-primary hover:text-white active:scale-95 group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 sm:right-4 sm:h-11 sm:w-11 lg:right-6"
              >
                <ChevronRight size={20} strokeWidth={2.5} className="translate-x-px" />
              </button>
            </>
          )}
      </div>

      {/* Clean pagination bar below the banner so dots never overlap banner text */}
      {total > 1 && (
        <div
          className="flex items-center justify-center gap-2 border-b border-[#EAE1D3] bg-[#FAF6EC] py-2.5"
          role="tablist"
          aria-label="Banner slides"
        >
          {activeSlides.map((slide, i) => {
            const active = current === i;
            return (
              <button
                key={slide.id || i}
                type="button"
                role="tab"
                onClick={() => setCurrent(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-selected={active}
                className={`cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 ${
                  active
                    ? "h-2 w-7 bg-brand-primary shadow-2xs"
                    : "h-2 w-2 bg-[#C89B3C]/45 hover:bg-brand-primary/65"
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
