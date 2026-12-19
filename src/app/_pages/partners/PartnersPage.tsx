"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, MessageCircle, Search, Sparkles, Store, X } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";
import {
  FEATURED_PARTNERS,
  PARTNERS,
  RETAIL_PARTNERS,
  TEMPLE_PARTNERS,
  type PartnerEntry,
} from "@/lib/partners-data";

function PartnerDetailCard({
  partner,
  accentTone = "default",
}: {
  partner: PartnerEntry;
  accentTone?: "default" | "temple" | "featured";
}) {
  const frameAccent =
    accentTone === "temple"
      ? "border-[#E6CFA0] bg-white hover:border-[#B88928]"
      : accentTone === "featured"
        ? "border-[#D8E2DC] bg-white hover:border-brand-forest"
        : "border-[#EAE1D3] bg-white hover:border-brand-primary";

  return (
    <article
      id={partner.id}
      className={`group flex h-full flex-col justify-between scroll-mt-28 rounded-xl border p-2 shadow-2xs sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-4 ${frameAccent}`}
    >
      <div className="flex h-14 w-full items-center justify-center rounded-xl bg-white p-1 sm:h-28 sm:p-2">
        <img
          src={partner.logo}
          alt={partner.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="mt-2 border-t border-[#F4EFE6] pt-1.5 text-center sm:mt-3 sm:pt-2.5">
        <h3 className="font-sans text-[10px] font-bold leading-snug text-brand-heading transition-colors group-hover:text-brand-primary sm:text-sm line-clamp-2">
          {partner.name}
        </h3>
      </div>
    </article>
  );
}

export default function PartnersPage() {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const filterList = (items: PartnerEntry[]) =>
    !normalized
      ? items
      : items.filter((p) => p.name.toLowerCase().includes(normalized));

  const retailFiltered = useMemo(() => filterList(RETAIL_PARTNERS), [normalized]);
  const templeFiltered = useMemo(() => filterList(TEMPLE_PARTNERS), [normalized]);
  const featuredFiltered = useMemo(() => filterList(FEATURED_PARTNERS), [normalized]);
  const totalMatches = retailFiltered.length + templeFiltered.length + featuredFiltered.length;

  const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Vanakkam HM Brand, I want to discuss stocking HM Brand."
  )}`;

  return (
    <InnerPage
      eyebrow="Partners"
      title="Our Partners"
      subtitle="25 stores, temples & community stages."
    >
      <div className="page-container space-y-10 pt-6 pb-24 sm:space-y-12 sm:py-10">
        {/* Compact Filter + Section Jump Toolbar */}
        <Reveal className="flex flex-col gap-3 rounded-2xl border border-[#EAE1D3] bg-[#FAF4EB] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-slate"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search partner name..."
              aria-label="Filter partners by name"
              className="h-10 w-full rounded-xl border border-[#DDD3C4] bg-white pl-9 pr-8 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/60 focus:border-brand-primary"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-brand-slate hover:bg-[#FAF4EB] hover:text-brand-primary cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="#retail-partners"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD3C4] bg-white px-3 py-1.5 text-xs font-bold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
            >
              <Store size={12} className="text-brand-primary" />
              <span>Retail ({RETAIL_PARTNERS.length})</span>
            </a>
            <a
              href="#temple-partners"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD3C4] bg-white px-3 py-1.5 text-xs font-bold text-brand-heading transition hover:border-brand-accent hover:text-[#946812]"
            >
              <Sparkles size={12} className="text-[#B88928]" />
              <span>Temples ({TEMPLE_PARTNERS.length})</span>
            </a>
            <a
              href="#featured-in"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD3C4] bg-white px-3 py-1.5 text-xs font-bold text-brand-heading transition hover:border-brand-forest hover:text-brand-forest"
            >
              <Award size={12} className="text-brand-forest" />
              <span>Featured ({FEATURED_PARTNERS.length})</span>
            </a>
          </div>
        </Reveal>

        {totalMatches === 0 && (
          <div className="rounded-2xl border border-brand-border bg-white p-8 text-center">
            <p className="font-brand text-lg font-bold text-brand-heading">No partner matches &ldquo;{query}&rdquo;</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="btn-primary mt-3 h-10 px-5 text-xs uppercase cursor-pointer"
            >
              Show All {PARTNERS.length}
            </button>
          </div>
        )}

        {/* SECTION 1: SUPERMARKETS & RETAIL STORES (13) */}
        {retailFiltered.length > 0 && (
          <section id="retail-partners" className="scroll-mt-24 space-y-5">
            <div className="flex items-end justify-between gap-3 border-b border-brand-border pb-3">
              <div>
                <span className="eyebrow">Supermarkets &amp; Stores</span>
                <h2 className="mt-1 font-brand text-xl font-bold uppercase tracking-wide text-brand-heading sm:text-2xl">
                  Retail Partners
                </h2>
              </div>
              <span className="shrink-0 rounded-full border border-[#F4CCD4] bg-[#FFF1F3] px-3 py-1 text-xs font-extrabold text-brand-primary">
                {retailFiltered.length}
              </span>
            </div>

            <RevealGroup stagger={0.03} className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
              {retailFiltered.map((partner) => (
                <RevealItem key={partner.id} className="h-full">
                  <PartnerDetailCard partner={partner} accentTone="default" />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* SECTION 2: TEMPLES & TRUSTS (3) */}
        {templeFiltered.length > 0 && (
          <section id="temple-partners" className="scroll-mt-24 space-y-5">
            <div className="flex items-end justify-between gap-3 border-b border-brand-border pb-3">
              <div>
                <span className="eyebrow">Temples &amp; Trusts</span>
                <h2 className="mt-1 font-brand text-xl font-bold uppercase tracking-wide text-brand-heading sm:text-2xl">
                  Temple Partners
                </h2>
              </div>
              <span className="shrink-0 rounded-full border border-[#ECD5A6] bg-[#FDF6E4] px-3 py-1 text-xs font-extrabold text-[#946812]">
                {templeFiltered.length}
              </span>
            </div>

            <RevealGroup stagger={0.05} className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-4">
              {templeFiltered.map((partner) => (
                <RevealItem key={partner.id} className="h-full">
                  <PartnerDetailCard partner={partner} accentTone="temple" />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* SECTION 3: ASSOCIATIONS, MEDIA & EXPOS (9) */}
        {featuredFiltered.length > 0 && (
          <section id="featured-in" className="scroll-mt-24 space-y-5">
            <div className="flex items-end justify-between gap-3 border-b border-brand-border pb-3">
              <div>
                <span className="eyebrow">Associations, Media &amp; Expos</span>
                <h2 className="mt-1 font-brand text-xl font-bold uppercase tracking-wide text-brand-heading sm:text-2xl">
                  Featured In
                </h2>
              </div>
              <span className="shrink-0 rounded-full border border-[#C7DFCE] bg-[#EDF5EF] px-3 py-1 text-xs font-extrabold text-brand-forest">
                {featuredFiltered.length}
              </span>
            </div>

            <RevealGroup stagger={0.03} className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
              {featuredFiltered.map((partner) => (
                <RevealItem key={partner.id} className="h-full">
                  <PartnerDetailCard partner={partner} accentTone="featured" />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* Compact Wholesale CTA */}
        <Reveal className="flex flex-col gap-4 rounded-2xl bg-brand-primary p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 className="font-brand text-lg font-bold uppercase tracking-wide sm:text-xl">
              Become an HM Brand Partner
            </h2>
            <p className="mt-0.5 text-xs text-white/80 sm:text-sm">
              Factory-direct wholesale boxes from Coimbatore.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/wholesale"
              className="btn-aval inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#C89B3C] px-5 text-xs font-bold uppercase tracking-wider text-brand-ink"
            >
              <span>Wholesale Enquiry</span>
              <ArrowRight size={14} className="arrow" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold uppercase tracking-wider text-white"
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
            </a>
          </div>
        </Reveal>
      </div>
    </InnerPage>
  );
}
