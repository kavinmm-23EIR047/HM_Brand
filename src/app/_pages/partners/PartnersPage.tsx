"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, MessageCircle, Search, Sparkles, Store, X } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { MascotArt } from "@/components/mascot-art";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";
import {
  FEATURED_PARTNERS,
  PARTNER_CATEGORY_META,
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
      className={`group flex h-full flex-col justify-between scroll-mt-28 rounded-2xl border p-3.5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-4 ${frameAccent}`}
    >
      {/* Crisp White Logo Viewport */}
      <div className="flex h-24 w-full items-center justify-center rounded-xl bg-white p-2 sm:h-28">
        <img
          src={partner.logo}
          alt={partner.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Clean Company Name Only */}
      <div className="mt-3 border-t border-[#F4EFE6] pt-2.5 text-center">
        <h3 className="font-sans text-xs font-bold leading-snug text-brand-heading transition-colors group-hover:text-brand-primary sm:text-sm line-clamp-2">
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
      : items.filter(
          (p) =>
            p.name.toLowerCase().includes(normalized) ||
            p.tag.toLowerCase().includes(normalized) ||
            p.note.toLowerCase().includes(normalized)
        );

  const retailFiltered = useMemo(() => filterList(RETAIL_PARTNERS), [normalized]);
  const templeFiltered = useMemo(() => filterList(TEMPLE_PARTNERS), [normalized]);
  const featuredFiltered = useMemo(() => filterList(FEATURED_PARTNERS), [normalized]);
  const totalMatches = retailFiltered.length + templeFiltered.length + featuredFiltered.length;

  const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Vanakkam HM Brand, I saw your partner stores & temples page and want to discuss stocking HM Brand."
  )}`;

  return (
    <InnerPage
      eyebrow="Our Stores, Temples & Stages"
      title="25 Partners Who Carry Our Craft"
      subtitle="From neighbourhood supermarkets and fruit & pooja shops across Coimbatore to quiet Ayyappa & Sai shrines and regional exhibition floors — these are the real places where our incense lives."
    >
      <div className="page-container space-y-12 py-8 sm:space-y-16 sm:py-12">
        {/* Top Mascot Note + Quick Jump + Search */}
        <Reveal className="relative overflow-hidden rounded-2xl border border-[#EAE1D3] bg-[#FAF4EB] p-5 shadow-2xs sm:p-7">
          <div className="kolam-dots pointer-events-none absolute inset-0 opacity-25" />
          <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:col-span-7">
              <div className="shrink-0">
                <MascotArt mood="vanakkam" size={96} motion="float" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-primary">
                  Every pack is a handshake
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-ink sm:text-base">
                  Whether it is a family grocer reordering weekly boxes on Avinashi Road, a temple trust choosing calm
                  sambrani for morning aarti, or listeners tuning in on 93.5 Suryan FM — we keep every relationship
                  personal.
                </p>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              {/* Search Bar */}
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find a store, temple, or expo..."
                  aria-label="Filter partners by name"
                  className="h-11 w-full rounded-xl border border-[#DDD3C4] bg-white pl-9 pr-9 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/60 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-brand-slate hover:bg-[#FAF4EB] hover:text-brand-primary cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Quick Section Jump Pills */}
              <div className="flex flex-wrap gap-2">
                <a
                  href="#retail-partners"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD3C4] bg-white px-3 py-1.5 text-xs font-bold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Store size={12} className="text-brand-primary" />
                  <span>Supermarkets ({RETAIL_PARTNERS.length})</span>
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
                  <span>Featured In ({FEATURED_PARTNERS.length})</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        {totalMatches === 0 && (
          <div className="rounded-2xl border border-brand-border bg-white p-10 text-center">
            <p className="font-brand text-xl font-bold text-brand-heading">No matching partner found for &ldquo;{query}&rdquo;</p>
            <p className="mt-1.5 text-sm text-brand-slate">Clear the filter to see all {PARTNERS.length} partners.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="btn-primary mt-4 h-10 px-5 text-xs uppercase cursor-pointer"
            >
              Show All {PARTNERS.length} Partners
            </button>
          </div>
        )}

        {/* SECTION 1: SUPERMARKETS & RETAIL STORES (13) */}
        {retailFiltered.length > 0 && (
          <section id="retail-partners" className="scroll-mt-24 space-y-6">
            <div className="flex flex-col gap-2 border-b border-brand-border pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">{PARTNER_CATEGORY_META.retail.label}</span>
                <h2 className="mt-1.5 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-3xl">
                  {PARTNER_CATEGORY_META.retail.heading}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-brand-slate">
                  {PARTNER_CATEGORY_META.retail.description}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#F4CCD4] bg-[#FFF1F3] px-3.5 py-1 text-xs font-extrabold text-brand-primary">
                {retailFiltered.length} Retail Partners
              </span>
            </div>

            <RevealGroup stagger={0.03} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
              {retailFiltered.map((partner) => (
                <RevealItem key={partner.id} className="h-full">
                  <PartnerDetailCard partner={partner} accentTone="default" />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* SECTION 2: SACRED TEMPLES & DEVOTIONAL TRUSTS (3) */}
        {templeFiltered.length > 0 && (
          <section id="temple-partners" className="scroll-mt-24 space-y-6">
            <div className="flex flex-col gap-2 border-b border-brand-border pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">{PARTNER_CATEGORY_META.temple.label}</span>
                <h2 className="mt-1.5 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-3xl">
                  {PARTNER_CATEGORY_META.temple.heading}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-brand-slate">
                  {PARTNER_CATEGORY_META.temple.description}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#ECD5A6] bg-[#FDF6E4] px-3.5 py-1 text-xs font-extrabold text-[#946812]">
                {templeFiltered.length} Sacred Trusts
              </span>
            </div>

            <RevealGroup stagger={0.05} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {templeFiltered.map((partner) => (
                <RevealItem key={partner.id} className="h-full">
                  <PartnerDetailCard partner={partner} accentTone="temple" />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* SECTION 3: ASSOCIATIONS, RADIO & EXPOS ("FEATURED IN") (9) */}
        {featuredFiltered.length > 0 && (
          <section id="featured-in" className="scroll-mt-24 space-y-6">
            <div className="flex flex-col gap-2 border-b border-brand-border pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">{PARTNER_CATEGORY_META.featured.label}</span>
                <h2 className="mt-1.5 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-3xl">
                  {PARTNER_CATEGORY_META.featured.heading}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-brand-slate">
                  {PARTNER_CATEGORY_META.featured.description}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#C7DFCE] bg-[#EDF5EF] px-3.5 py-1 text-xs font-extrabold text-brand-forest">
                {featuredFiltered.length} Featured Stages
              </span>
            </div>

            <RevealGroup stagger={0.03} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
              {featuredFiltered.map((partner) => (
                <RevealItem key={partner.id} className="h-full">
                  <PartnerDetailCard partner={partner} accentTone="featured" />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* BOTTOM TRADE / WHOLESALE INVITE BANNER */}
        <Reveal className="relative overflow-hidden rounded-2xl bg-brand-primary p-6 text-white shadow-md sm:p-10">
          <div className="kolam-dots pointer-events-none absolute inset-0 opacity-15" />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FDE68A]">
                Retailers • Temple Committees • Distributors
              </span>
              <h2 className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                Would your customers love honest incense on your counter?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                Start with a mixed sample case directly from our Peelamedu workshop. Fresh rolling dates, clear trade
                margins, and helpful people on the phone when you need restock.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
              <Link
                href="/wholesale"
                className="btn-aval inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#C89B3C] px-6 text-xs font-bold uppercase tracking-wider text-brand-ink shadow-sm hover:bg-[#D8AD4E]"
              >
                <span>Open Wholesale Enquiry</span>
                <ArrowRight size={15} className="arrow" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold uppercase tracking-wider text-white"
              >
                <MessageCircle size={15} />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </InnerPage>
  );
}
