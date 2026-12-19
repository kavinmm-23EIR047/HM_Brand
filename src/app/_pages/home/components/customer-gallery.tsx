"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { RevealGroup, RevealItem, SplitHeading } from "@/components/motion/reveal";

interface CustomerPhoto {
  src: string;
  alt: string;
  place: string;
  caption: string;
}

const CUSTOMER_GALLERY_PHOTOS: CustomerPhoto[] = [
  {
    src: "/images/about/smell-first.webp",
    alt: "HM Brand team member letting a customer smell agarbatti sticks before buying",
    place: "Smell Before You Buy",
    caption: "Sharing sticks in person so you choose the fragrance you love",
  },
  {
    src: "/images/about/help-choose.webp",
    alt: "HM Brand team member guiding visitors through our agarbatti range at an expo",
    place: "Guided Selection",
    caption: "Helping families pick the right blend for daily pooja",
  },
  {
    src: "/images/about/take-home.webp",
    alt: "Smiling customers receiving a bag of HM Brand products from our team",
    place: "Happy Customers",
    caption: "Taking home fresh packs straight from our stall",
  },
  {
    src: "/images/about/stall-setup.webp",
    alt: "Visitors browsing the decorated HM Brand exhibition counter with our team",
    place: "Live Exhibitions",
    caption: "Meeting customers face to face at local expos and fairs",
  },
  {
    src: "/images/craftsmanship/featured/featured_09.webp",
    alt: "HM Brand team welcoming customers at our garland-decorated exhibition stall",
    place: "Our Team at Work",
    caption: "Always ready to welcome you and share our range",
  },
].slice(0, 5);

export function CustomerGallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const total = CUSTOMER_GALLERY_PHOTOS.length;

  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i + 1) % total)),
    [total]
  );
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i - 1 + total) % total)),
    [total]
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [openIndex, next, prev]);

  const activePhoto = openIndex === null ? null : CUSTOMER_GALLERY_PHOTOS[openIndex];

  return (
    <section className="section-spacing bg-brand-surface-warm/60 border-y border-brand-border/60">
      <div className="page-container">
        <div className="mb-7 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Community Gallery</span>
            <SplitHeading
              text="Connecting With Families Face to Face"
              className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
            />
            <p className="mt-2 text-xs leading-relaxed text-brand-slate sm:text-sm">
              Real moments from our stalls and expos — smelling each fragrance first-hand and helping families choose.
            </p>
          </div>
          <Link
            href="/craftsmanship"
            className="inline-flex w-fit items-center gap-2 border border-brand-border bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-primary transition hover:border-brand-primary hover:bg-brand-primary hover:text-white shrink-0"
          >
            <span>See Our Work</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <RevealGroup
          stagger={0.07}
          amount={0.05}
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6"
        >
          {CUSTOMER_GALLERY_PHOTOS.map((photo, i) => {
            const spanClass =
              i === 0
                ? "col-span-2 lg:col-span-3"
                : i === 1
                ? "col-span-1 lg:col-span-3"
                : "col-span-1 lg:col-span-2";
            return (
              <RevealItem key={photo.src} className={spanClass}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-label={`View gallery photo: ${photo.place}`}
                  className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden border border-brand-ink/80 bg-brand-ink text-left shadow-xs outline-offset-2"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    quality={90}
                    sizes={
                      i < 2
                        ? "(max-width: 1024px) 100vw, 50vw"
                        : "(max-width: 1024px) 50vw, 33vw"
                    }
                    className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-0 top-0 z-[2] flex h-8 w-8 items-center justify-center bg-brand-accent text-brand-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Expand size={14} />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-10 sm:px-4 sm:pb-3.5">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-brand-accent">
                      {photo.place}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-semibold text-white sm:text-sm">
                      {photo.caption}
                    </span>
                  </span>
                </button>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>

      <AnimatePresence>
        {activePhoto && openIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 p-3 sm:p-8"
            onClick={() => setOpenIndex(null)}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpenIndex(null)}
              className="icon-box absolute right-4 top-4 z-10 h-11 w-11"
            >
              <X size={20} />
            </button>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="icon-box absolute left-2 z-10 h-11 w-11 sm:left-6"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="icon-box absolute right-2 z-10 h-11 w-11 sm:right-6"
            >
              <ChevronRight size={22} />
            </button>

            <motion.figure
              key={openIndex}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl border border-white/20 bg-white"
            >
              <div className="relative aspect-[4/3] w-full bg-brand-ink">
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-primary">
                    {activePhoto.place}
                  </span>
                  <p className="font-brand text-sm font-bold text-brand-heading sm:text-base">
                    {activePhoto.caption}
                  </p>
                </div>
                <span className="text-xs font-bold text-brand-slate">
                  {openIndex + 1} / {total}
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
