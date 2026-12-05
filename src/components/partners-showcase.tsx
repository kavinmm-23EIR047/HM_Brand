"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Store, Sparkles, Award } from "lucide-react";
import {
  FEATURED_PARTNERS,
  PARTNERS,
  RETAIL_PARTNERS,
  TEMPLE_PARTNERS,
  type PartnerCategory,
  type PartnerEntry,
} from "@/lib/partners-data";
import { Reveal, SplitHeading } from "@/components/motion/reveal";

type FilterKey = "all" | PartnerCategory;

const FILTER_TABS: { key: FilterKey; label: string; count: number }[] = [
  { key: "all", label: "All Partners", count: PARTNERS.length },
  { key: "retail", label: "Supermarkets & Stores", count: RETAIL_PARTNERS.length },
  { key: "temple", label: "Temples & Trusts", count: TEMPLE_PARTNERS.length },
  { key: "featured", label: "Featured In", count: FEATURED_PARTNERS.length },
];

export function PartnerLogoCard({
  partner,
  className = "",
}: {
  partner: PartnerEntry;
  className?: string;
}) {
  return (
    <Link
      href={`/partners#${partner.id}`}
      className={`group flex flex-col justify-between rounded-2xl border border-[#EAE1D3] bg-white p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-primary hover:shadow-md sm:p-4 ${className}`}
    >
      <div className="flex h-20 w-full items-center justify-center rounded-xl bg-white p-2 sm:h-24">
        <img
          src={partner.logo}
          alt={partner.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="mt-3 border-t border-[#F4EFE6] pt-2.5 text-center">
        <h3 className="font-sans text-xs font-bold leading-snug text-brand-heading transition-colors group-hover:text-brand-primary sm:text-[13px] line-clamp-2">
          {partner.name}
        </h3>
      </div>
    </Link>
  );
}

function MarqueeRow({
  items,
  direction,
}: {
  items: PartnerEntry[];
  direction: "left" | "right";
}) {
  const trackClass = direction === "left" ? "hm-marquee-track-left" : "hm-marquee-track-right";
  const renderChunk = (prefix: string) => (
    <div className="flex shrink-0 items-stretch gap-3.5 pr-3.5 sm:gap-4 sm:pr-4">
      {items.map((partner) => (
        <PartnerLogoCard
          key={`${prefix}-${partner.id}`}
          partner={partner}
          className="w-[168px] shrink-0 sm:w-[196px]"
        />
      ))}
    </div>
  );

  return (
    <div className="relative overflow-hidden py-1">
      {/* Soft edge fades matching #FAF7F0 */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#FAF7F0] to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#FAF7F0] to-transparent sm:w-16" />
      <div className={trackClass}>
        {renderChunk("a")}
        {renderChunk("b")}
      </div>
    </div>
  );
}

/**
 * Homepage sliding showcase: displays all 25 partners in a dual-track silky marquee
 * (hover/focus pauses cleanly) or a swipeable horizontal rail when filtered by category.
 */
export function PartnersSlider() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [paused, setPaused] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const rowTwoItems = [...TEMPLE_PARTNERS, ...FEATURED_PARTNERS];
  const filteredItems =
    filter === "retail"
      ? RETAIL_PARTNERS
      : filter === "temple"
        ? TEMPLE_PARTNERS
        : FEATURED_PARTNERS;

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section
      aria-label="Our retail, temple and community partners"
      className="relative overflow-hidden border-y border-[#EAE1D3] bg-[#FAF7F0] py-12 sm:py-16"
    >
      <div className="kolam-dots pointer-events-none absolute inset-0 opacity-25" />

      <div className="page-container relative z-10">
        {/* Header Row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Carried With Trust</span>
            <SplitHeading
              as="h2"
              text="25 stores, temples & people who know our incense"
              className="mt-2 font-brand text-2xl font-bold uppercase leading-tight tracking-wide text-brand-heading sm:text-3xl lg:text-4xl"
            />
            <p className="mt-2.5 text-sm leading-relaxed text-brand-slate sm:text-base">
              You don&rsquo;t only find HM Brand online — families pick up our agarbattis at neighbourhood
              supermarkets around Coimbatore, light them inside quiet Sai and Ayyappa shrines, and visit us at city fairs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {filter === "all" && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume partner slide" : "Pause partner slide"}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDD3C4] bg-white px-3.5 text-xs font-bold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary cursor-pointer"
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
                <span>{paused ? "Play Slide" : "Pause"}</span>
              </button>
            )}
            <Link
              href="/partners"
              className="btn-aval btn-aval-crimson inline-flex h-10 items-center gap-2 rounded-full bg-brand-primary px-5 text-xs font-bold uppercase tracking-wider text-white shadow-xs"
            >
              <span>All 25 Partners</span>
              <ArrowRight size={14} className="arrow" />
            </Link>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "border-brand-primary bg-brand-primary text-white shadow-xs"
                      : "border-[#DDD3C4] bg-white text-brand-slate hover:border-brand-primary hover:text-brand-primary"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? "bg-white/20 text-white" : "bg-[#FAF4EB] text-brand-primary"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {filter !== "all" && (
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label="Slide partners left"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD3C4] bg-white text-brand-heading transition hover:border-brand-primary hover:text-brand-primary cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label="Slide partners right"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD3C4] bg-white text-brand-heading transition hover:border-brand-primary hover:text-brand-primary cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sliding Area */}
      <div className="relative z-10 mt-6">
        {filter === "all" ? (
          <div className={`hm-marquee-group space-y-3.5 sm:space-y-4 ${paused ? "hm-marquee-paused" : ""}`}>
            <MarqueeRow items={RETAIL_PARTNERS} direction="left" />
            <MarqueeRow items={rowTwoItems} direction="right" />
          </div>
        ) : (
          <div className="page-container">
            <div
              ref={railRef}
              className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 scrollbar-none sm:gap-4"
            >
              {filteredItems.map((partner) => (
                <PartnerLogoCard
                  key={partner.id}
                  partner={partner}
                  className="w-[176px] shrink-0 snap-start sm:w-[200px]"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Wholesale / Full Page Bridge */}
      <div className="page-container relative z-10 mt-6 flex flex-col gap-3 border-t border-[#EAE1D3] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-brand-slate sm:text-sm">
          Run a supermarket, neighbourhood store, or temple trust? We dispatch wholesale boxes directly from our Peelamedu unit.
        </p>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link href="/wholesale" className="link-line text-xs font-bold uppercase tracking-wider text-brand-primary">
            Enquire for Wholesale &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Clean full grid showcase used inside the About page so visitors reading our story
 * can see all 25 retail stores, temples, and featured associations cleanly.
 */
export function AboutPartnersSection() {
  const [tab, setTab] = useState<FilterKey>("all");
  const visible =
    tab === "all"
      ? PARTNERS
      : PARTNERS.filter((p) => p.category === tab);

  return (
    <section id="partners" className="border-t border-brand-border bg-white py-14 sm:py-20">
      <div className="page-container">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Who stands with us</span>
            <SplitHeading
              text="Retail shelves, sacred trusts & community stages"
              className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
            />
            <p className="mt-3 text-sm leading-relaxed text-brand-slate sm:text-base">
              Nothing speaks for honest incense better than a corner shop owner reordering a carton because local
              aunties liked it, or a temple caretaker asking for the exact same sambrani every Kartikai season.
            </p>
          </div>

          <Link href="/partners" className="btn-box min-h-11 shrink-0 px-5 text-xs">
            Explore Full Partner Directory <ArrowRight size={14} className="btn-arrow" />
          </Link>
        </div>

        {/* Summary Strip */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#EAE1D3] bg-[#FAF7F0] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
              <Store size={18} />
            </span>
            <div>
              <p className="font-brand text-lg font-bold text-brand-heading">{RETAIL_PARTNERS.length} Retail Stores</p>
              <p className="text-xs text-brand-slate">Supermarkets, hypermarkets &amp; grocers</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#EAE1D3] bg-[#FAF7F0] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-accent/20 text-[#9A6B16]">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="font-brand text-lg font-bold text-brand-heading">{TEMPLE_PARTNERS.length} Temple Trusts</p>
              <p className="text-xs text-brand-slate">Sacred spaces around Coimbatore</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#EAE1D3] bg-[#FAF7F0] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-forest/10 text-brand-forest">
              <Award size={18} />
            </span>
            <div>
              <p className="font-brand text-lg font-bold text-brand-heading">{FEATURED_PARTNERS.length} Featured Stages</p>
              <p className="text-xs text-brand-slate">Associations, FM radio &amp; local expos</p>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-7 flex flex-wrap gap-2">
          {FILTER_TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "border-brand-primary bg-brand-primary text-white"
                    : "border-brand-border bg-white text-brand-slate hover:border-brand-primary hover:text-brand-primary"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? "bg-white/20 text-white" : "bg-[#FAF4EB] text-brand-primary"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* All 25 Logo Grid */}
        <Reveal amount={0.05} className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {visible.map((partner) => (
            <PartnerLogoCard key={partner.id} partner={partner} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
