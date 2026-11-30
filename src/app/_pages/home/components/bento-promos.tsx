import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { IndiaTricolorMarkSvg } from "@/components/sacred-icons";

export function BentoPromos() {
  return (
    <section className="bg-brand-surface-alt py-6 sm:py-11">
      <div className="page-container">
        <div className="grid items-stretch gap-4 sm:gap-5 lg:grid-cols-12">

          {/* MAIN FLAGSHIP CARD: 10-IN-1 AROMA FAMILY PACK */}
          <article className="relative flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-brand-primary text-white border border-brand-primary shadow-sm lg:col-span-7">

            <div className="relative z-10 flex w-full flex-col justify-between p-4 sm:p-7 h-full">

              {/* TOP ROW: Text Left, Image Right */}
              <div className="flex flex-col sm:flex-row items-center gap-4 lg:gap-7 flex-1">

                {/* LEFT SIDE CONTENT */}
                <div className="flex-1 space-y-2.5 sm:space-y-3 w-full">
                  {/* Clean Top Eyebrow Badge */}
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-2.5 py-0.5 text-[9px] sm:text-[11px] font-bold tracking-wider text-brand-ink shadow-xs uppercase whitespace-nowrap">
                    <Sparkles size={12} className="text-brand-ink" />
                    <span>HERITAGE FAMILY COLLECTION</span>
                  </div>

                  {/* Main Clear Title */}
                  <div>
                    <h2 className="text-lg sm:text-2xl lg:text-ui-26 font-bold leading-snug tracking-wide text-white font-brand uppercase">
                      10 in 1 Aroma Family Pack
                    </h2>
                    <p className="mt-0.5 font-tagline text-xs sm:text-sm text-brand-accent-soft font-semibold tracking-wide">
                      A sacred temple fragrance for every morning prayer
                    </p>
                  </div>

                  {/* Concise, Feel-Good Copy */}
                  <p className="font-sans text-xs sm:text-sm text-white/90 font-normal leading-snug sm:leading-relaxed max-w-md">
                    Hand-blended with sacred Loban, temple Rose, chandan Sandalwood, sweet Kewda and 6 more nostalgic fragrances &mdash; filling your home with peace, positivity, and dawn blessings.
                  </p>

                  {/* Price & CTA Row */}
                  <div className="pt-1.5 flex flex-wrap items-center gap-3">
                    <div className="flex items-baseline gap-2 bg-black/30 border border-brand-accent/60 px-3 py-1.5 rounded-lg">
                      <span className="font-price text-xs line-through text-white/75 tabular-nums">₹120</span>
                      <span className="font-brand text-lg sm:text-xl font-bold text-brand-accent-soft tabular-nums">₹100</span>
                    </div>

                    <Link
                      href="/shop?category=Family%20Pack"
                      className="btn-shine group inline-flex min-h-10 sm:min-h-11 items-center gap-1.5 rounded-full bg-brand-accent hover:bg-brand-orange-deep hover:text-white text-brand-heading px-4 py-1.5 sm:px-5 sm:py-2 font-brand text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-sm hover:-translate-y-0.5 hover:shadow-solid-gold active:scale-95 whitespace-nowrap"
                    >
                      <span>Buy Family Pack</span>
                      <ArrowRight size={13} className="btn-arrow" />
                    </Link>
                  </div>
                </div>

                {/* RIGHT SIDE IMAGE (Mascot) */}
                <div className="group/mascot relative w-full sm:w-[45%] h-44 sm:h-full min-h-[190px] flex items-center justify-center">
                  <span aria-hidden="true" className="mascot-halo pointer-events-none absolute inset-[10%] rounded-full" />
                  <div className="absolute inset-0 mascot-float">
                    <div className="mascot-hover absolute inset-0">
                      <Image
                        src="/images/hm_flagship_mascot_transparent.png"
                        alt="HM Brand Mascot with 10-in-1 Assorted Incense & Camphor"
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 40vw, 30vw"
                        className="object-contain object-center drop-shadow-[0_16px_24px_rgba(0,0,0,0.25)]"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* BOTTOM TRUST LINE */}
              <div className="border-t border-white/20 pt-3 mt-5 flex items-center justify-between text-xs text-white/90 font-medium w-full">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-brand-accent" /> Pure Botanical Flora
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span>Coimbatore Crafted</span>
                  <IndiaTricolorMarkSvg className="h-3.5 w-5" />
                </span>
              </div>
            </div>

          </article>

          {/* RIGHT COLUMN: 2 SUPPORTING WELLBEING CARDS */}
          <div className="grid gap-4 lg:col-span-5 lg:grid-rows-2">

            {/* Card 1: Wellness & Harmony */}
            <article className="group relative flex min-h-[144px] items-center justify-between gap-3 overflow-hidden rounded-2xl bg-[#EAF3DF] px-4 py-3.5 sm:gap-4 sm:rounded-3xl sm:p-6 shadow-xs border border-[#CBE0B5] transition hover:border-brand-forest/50">
              {/* Left Content */}
              <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                <span className="font-brand text-ui-11 font-bold tracking-wider text-brand-forest uppercase block">
                  MORNING HARMONY
                </span>
                <h3 className="text-sm sm:text-lg lg:text-xl font-bold leading-tight tracking-wide text-brand-heading font-brand uppercase">
                  Cardamom &amp; Fresh Flora
                </h3>
                <p className="text-xs leading-relaxed text-[#1F2937]/90 font-normal line-clamp-2">
                  Crisp cardamom seeds ground with fresh morning petals &mdash; clearing morning fatigue and filling your home with sweet serenity.
                </p>
                <div className="pt-0.5 sm:pt-1">
                  <Link
                    href="/shop"
                    className="inline-flex min-h-9 sm:min-h-10 items-center gap-1.5 rounded-full bg-brand-forest-dark hover:bg-brand-forest px-3.5 py-1.5 sm:px-4 sm:py-2 font-brand text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white transition shadow-xs active:scale-95 whitespace-nowrap"
                  >
                    <span>Try Cardamom</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              {/* Right Image: Framed & Proportional */}
              <div className="relative h-24 w-24 sm:w-36 sm:h-36 shrink-0 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs border border-[#CBE0B5] bg-white p-1 flex items-center justify-center">
                <Image
                  src="/images/hm_cardamom_promo_green.jpg"
                  alt="HM Brand Cardamom Incense Sticks with natural cardamom pods and flowers"
                  fill
                  sizes="(max-width: 640px) 96px, 144px"
                  className="object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </article>

            {/* Card 2: Mindful Living / Sacred Temple Tradition */}
            <article className="group relative flex min-h-[144px] items-center justify-between gap-3 overflow-hidden rounded-2xl bg-brand-ink px-4 py-3.5 sm:gap-4 sm:rounded-3xl sm:p-6 text-white shadow-xs border border-brand-ink transition hover:border-brand-accent/60">
              {/* Left Content */}
              <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                <span className="font-brand text-ui-11 font-bold tracking-wider text-[#FDE68A] uppercase block">
                  SACRED TEMPLE RITUAL
                </span>
                <h3 className="text-sm sm:text-lg lg:text-xl font-bold leading-tight tracking-wide text-white font-brand uppercase">
                  Cup Sambrani &amp; Loban
                </h3>
                <p className="text-xs leading-relaxed text-white/90 font-normal line-clamp-2">
                  Natural Benzoin tree resin and temple loban that release a divine, calming white smoke &mdash; blessing your home with peace.
                </p>
                <div className="pt-0.5 sm:pt-1">
                  <Link
                    href="/shop?category=Sambrani"
                    className="inline-flex min-h-9 sm:min-h-10 items-center gap-1.5 rounded-full bg-brand-accent hover:bg-brand-orange hover:text-white px-3.5 py-1.5 sm:px-4 sm:py-2 font-brand text-[11px] sm:text-xs font-bold uppercase tracking-wider text-brand-ink transition shadow-xs active:scale-95 whitespace-nowrap"
                  >
                    <span>Explore Sambrani</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              {/* Right Image: Framed & Proportional */}
              <div className="relative h-24 w-24 sm:w-36 sm:h-36 shrink-0 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs border border-white/15 bg-white/10 p-1 flex items-center justify-center">
                <Image
                  src="/images/hm_charcoal_free_promo_blue.jpg"
                  alt="HM Brand Pure Loban Cup Sambrani with Brass Diya and Temple Smoke"
                  fill
                  sizes="(max-width: 640px) 96px, 144px"
                  className="object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </article>

          </div>

        </div>
      </div>
    </section>
  );
}
