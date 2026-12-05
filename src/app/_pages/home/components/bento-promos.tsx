"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";

/** Three-tile promo bento: one flagship + two stacked offers. */
export function BentoPromos() {
  return (
    <section className="section-spacing">
      <div className="page-container">
        <RevealGroup stagger={0.12} className="grid gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-2">
          {/* Flagship: Family Pack */}
          <RevealItem className="lg:col-span-7 lg:row-span-2">
            <article className="group relative flex h-full min-h-[300px] flex-col overflow-hidden bg-brand-primary text-white sm:min-h-[360px] sm:flex-row lg:min-h-[440px]">
              <span aria-hidden className="kolam-dots pointer-events-none absolute inset-0 opacity-25" />

              <div className="relative z-10 flex flex-1 flex-col justify-center gap-3 p-5 sm:p-8 lg:p-10">
                <span className="w-fit bg-brand-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-ink sm:text-[11px]">
                  Family collection
                </span>
                <h2 className="font-brand text-2xl font-bold uppercase leading-tight tracking-wide sm:text-3xl lg:text-4xl">
                  10 in 1 Aroma Family Pack
                </h2>
                <p className="max-w-sm text-sm leading-relaxed text-white/85">
                  Ten fragrances in one box: loban, rose, sandalwood, kewda and more.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-price text-3xl font-bold text-brand-accent-soft">₹100</span>
                    <span className="font-price text-sm text-white/60 line-through">₹120</span>
                  </div>
                  <Link
                    href="/shop?category=Family%20Pack"
                    className="btn-box !border-white !bg-white px-5 py-3 text-xs !text-brand-ink hover:!bg-brand-accent"
                  >
                    Buy now <ArrowRight size={14} className="btn-arrow" />
                  </Link>
                </div>
              </div>

              <div className="relative h-48 w-full shrink-0 sm:h-auto sm:w-[44%]">
                <div className="mascot-float absolute inset-0">
                  <Image
                    src="/images/hm_flagship_mascot_transparent.png"
                    alt="HM Brand mascot with the 10-in-1 assorted incense pack"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 44vw, 26vw"
                    className="object-contain object-center drop-shadow-[0_16px_24px_rgba(0,0,0,0.3)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>
            </article>
          </RevealItem>

          <PromoTile
            eyebrow="Fresh and light"
            title="Cardamom & Flowers"
            href="/shop"
            cta="Try cardamom"
            image="/images/hm_cardamom_promo_green.jpg"
            alt="HM Brand cardamom incense sticks with cardamom pods and flowers"
            className="bg-brand-forest text-white"
          />
          <PromoTile
            eyebrow="Evening pooja"
            title="Cup Sambrani & Loban"
            href="/shop?category=Sambrani"
            cta="Shop sambrani"
            image="/images/hm_charcoal_free_promo_blue.jpg"
            alt="HM Brand loban cup sambrani with a brass diya"
            className="bg-brand-ink text-white"
          />
        </RevealGroup>
      </div>
    </section>
  );
}

function PromoTile({
  eyebrow,
  title,
  href,
  cta,
  image,
  alt,
  className,
}: {
  eyebrow: string;
  title: string;
  href: string;
  cta: string;
  image: string;
  alt: string;
  className: string;
}) {
  return (
    <RevealItem className="lg:col-span-5">
      <Link href={href} className={`group relative flex h-full min-h-[170px] overflow-hidden ${className}`}>
        <div className="relative z-10 flex flex-1 flex-col justify-center gap-2 p-5 sm:p-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent sm:text-[11px]">{eyebrow}</span>
          <h3 className="font-brand text-lg font-bold uppercase leading-tight tracking-wide sm:text-xl">{title}</h3>
          <span className="mt-2 inline-flex w-fit items-center gap-2 border-b-2 border-brand-accent pb-1 text-xs font-bold uppercase tracking-[0.12em]">
            {cta}
            <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1.5" />
          </span>
        </div>
        <div className="relative w-[42%] shrink-0 overflow-hidden">
          <Image
            src={image}
            alt={alt}
            fill
            sizes="(max-width: 1024px) 42vw, 18vw"
            className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110"
          />
        </div>
      </Link>
    </RevealItem>
  );
}
