"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import type { GalleryPhoto } from "@/lib/workshop-gallery";

/**
 * Activity photo grid + lightbox.
 * The first photo is a 2×2 feature tile; the rest are single tiles.
 * With 13 photos this closes as a 2-column grid on mobile and a 4×4 grid on desktop.
 */
export function ActivityGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const total = photos.length;

  const next = useCallback(() => setOpen((i) => (i === null ? i : (i + 1) % total)), [total]);
  const prev = useCallback(() => setOpen((i) => (i === null ? i : (i - 1 + total) % total)), [total]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, next, prev]);

  const active = open === null ? null : photos[open];

  return (
    <>
      <RevealGroup
        stagger={0.05}
        amount={0.05}
        className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4 lg:gap-4"
      >
        {photos.map((photo, i) => (
          <RevealItem key={photo.src} className={`relative aspect-square min-h-0 ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`View photo: ${photo.caption}`}
              className="group absolute inset-0 block cursor-pointer overflow-hidden border border-brand-ink/80 bg-brand-ink text-left outline-offset-2"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                quality={90}
                sizes={i === 0 ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
                className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
              />
              <span className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center bg-brand-accent text-brand-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <Expand size={14} />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-2.5 pt-10">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-brand-accent">{photo.place}</span>
                <span className={`mt-0.5 block truncate font-semibold text-white ${i === 0 ? "text-sm sm:text-lg" : "text-xs sm:text-sm"}`}>
                  {photo.caption}
                </span>
              </span>
            </button>
          </RevealItem>
        ))}
      </RevealGroup>

      <AnimatePresence>
        {active && open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={active.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 p-3 sm:p-8"
            onClick={() => setOpen(null)}
          >
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="icon-box absolute right-4 top-4 z-10 h-11 w-11">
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
              key={open}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-6xl border border-white/20 bg-white"
            >
              <div className="relative aspect-[4/3] max-h-[80vh] w-full bg-black">
                <Image src={active.src} alt={active.alt} fill quality={90} sizes="100vw" className="object-contain" />
              </div>
              <figcaption className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-brand-accent">{active.place}</span>
                  <span className="block text-sm font-semibold text-brand-ink">{active.caption}</span>
                </span>
                <span className="text-xs font-bold text-brand-slate">
                  {open + 1} / {total}
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
