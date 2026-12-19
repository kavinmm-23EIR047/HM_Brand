"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";

const PRICE = 100;
const MRP = 120;
const FAMILY_NOTES = ["Loban", "Rose", "Sandalwood", "Kewda", "+6 more"];

/** Three-tile promo bento: one flagship + two stacked offers. */
export function BentoPromos() {
  return (
    <section className="section-spacing">
      <div className="page-container">
        <RevealGroup stagger={0.12} className="grid gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-2">
          {/* Flagship: Family Pack */}
          <RevealItem className="lg:col-span-7 lg:row-span-2">
            <article className="group relative flex h-full min-h-[300px] flex-col overflow-hidden bg-brand-primary text-white sm:min-h-[360px] sm:flex-row lg:min-h-[440px]">
              <span aria-hidden className="kolam-dots pointer-events-none absolute inset-0 opacity-30" />
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-accent" />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-brand-accent/30 blur-3xl sm:right-10"
              />

              <div className="relative z-10 flex flex-1 flex-col justify-center gap-3 p-5 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-fit bg-brand-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-ink sm:text-[11px]">
                    Family collection
                  </span>
                  <span className="w-fit border border-white/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white sm:text-[11px]">
                    Save ₹{MRP - PRICE}
                  </span>
                </div>
                <h2 className="font-brand text-2xl font-bold uppercase leading-tight tracking-wide sm:text-3xl lg:text-4xl">
                  10 in 1 Aroma Family Pack
                </h2>
                <p className="max-w-sm text-sm leading-relaxed text-white/85">
                  Ten fragrances in one box, so every day of the week smells a little different.
                </p>
                <ul className="flex max-w-sm flex-wrap gap-1.5">
                  {FAMILY_NOTES.map((note) => (
                    <li
                      key={note}
                      className="border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/90"
                    >
                      {note}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-price text-3xl font-bold text-brand-accent-soft sm:text-4xl">₹{PRICE}</span>
                    <span className="font-price text-sm text-white/60 line-through">₹{MRP}</span>
                  </div>
                  <Link
                    href="/shop?category=Family%20Pack"
                    className="inline-flex min-h-11 items-center gap-2 border border-brand-accent bg-brand-accent px-5 text-xs font-bold uppercase tracking-[0.06em] text-brand-ink transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#fff]"
                  >
                    Buy now <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="relative h-52 w-full shrink-0 sm:h-auto sm:w-[46%]">
                <div className="mascot-float absolute inset-0">
                  <Image
                    src="/images/hm_flagship_mascot_transparent.png"
                    alt="HM Brand mascot with the 10-in-1 assorted incense pack"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 46vw, 28vw"
                    className="object-contain object-center drop-shadow-[0_16px_24px_rgba(0,0,0,0.3)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>
            </article>
          </RevealItem>

          <PromoTile
            eyebrow="Fresh and light"
            title="Cardamom & Flowers"
            line="A clean, sweet smell for busy mornings."
            href="/shop"
            cta="Try cardamom"
            image="/images/hm_cardamom_promo_green.jpg"
            alt="HM Brand cardamom incense sticks with cardamom pods and flowers"
            tone="bg-brand-forest"
          />
          <PromoTile
            eyebrow="Evening pooja"
            title="Cup Sambrani & Loban"
            line="Thick, soft temple smoke to end the day."
            href="/shop?category=Sambrani"
            cta="Shop sambrani"
            image="/images/hm_charcoal_free_promo_blue.jpg"
            alt="HM Brand loban cup sambrani with a brass diya"
            tone="bg-brand-darkest"
          />
        </RevealGroup>
      </div>
    </section>
  );
}

function PromoTile({
  eyebrow,
  title,
  line,
  href,
  cta,
  image,
  alt,
  tone,
}: {
  eyebrow: string;
  title: string;
  line: string;
  href: string;
  cta: string;
  image: string;
  alt: string;
  /** Tile background class, e.g. "bg-brand-forest" */
  tone: string;
}) {
  return (
    <RevealItem className="lg:col-span-5">
      <Link href={href} className={`group relative flex h-full min-h-[170px] overflow-hidden text-white ${tone}`}>
        <span aria-hidden className="kolam-dots pointer-events-none absolute inset-0 opacity-20" />

        <div className="relative z-10 flex flex-1 flex-col justify-center gap-1.5 p-5 sm:p-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent sm:text-[11px]">{eyebrow}</span>
          <h3 className="font-brand text-lg font-bold uppercase leading-tight tracking-wide sm:text-xl">{title}</h3>
          <p className="hidden max-w-[15rem] text-xs leading-relaxed text-white/75 sm:block">{line}</p>
          <span className="mt-2 inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]">
            {cta}
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-accent text-brand-ink transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight size={14} />
            </span>
          </span>
        </div>

        {/* The mask fades the photo into the tile colour, so there is no hard
            edge or "box" around it, and the hover zoom stays inside the fade. */}
        <div className="relative w-[46%] shrink-0 overflow-hidden [-webkit-mask-image:linear-gradient(to_right,transparent,#000_42%)] [mask-image:linear-gradient(to_right,transparent,#000_42%)]">
          <Image
            src={image}
            alt={alt}
            fill
            sizes="(max-width: 1024px) 46vw, 18vw"
            className="object-cover [backface-visibility:hidden] transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.06]"
          />
        </div>
      </Link>
    </RevealItem>
  );
}
