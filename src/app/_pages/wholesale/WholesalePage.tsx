"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { MascotArt } from "@/components/mascot-art";
import { EnquiryCardForm } from "@/components/enquiry-card-form";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import {
  CONTACT_ADDRESS,
  CONTACT_MAPS_URL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_DISPLAY,
  CONTACT_WHATSAPP_NUMBER,
} from "@/lib/contact-info";

const PARTNER_CATEGORIES = [
  {
    title: "Supermarkets & Kirana",
    desc: "Fast-moving retail packs and 10-in-1 Family Packs with reliable trade margins.",
    icon: Store,
    badge: "High Shelf Turn",
  },
  {
    title: "Pooja & Temple Supply",
    desc: "Consistent flower agarbattis, Kesar Loban, Sambrani Cups & Camphor in bulk cases.",
    icon: Sparkles,
    badge: "Temple Grade",
  },
  {
    title: "Area Distributors",
    desc: "Dealership territories across Tamil Nadu, Kerala, Karnataka & AP parcel transport.",
    icon: Truck,
    badge: "Territory Support",
  },
  {
    title: "Weddings & Return Gifts",
    desc: "Custom-bundled fragrant pooja sets for housewarmings, weddings & temple events.",
    icon: Package,
    badge: "Custom Packing",
  },
];

const WORKSHOP_ADVANTAGES = [
  {
    title: "Factory-Direct Workshop Rates",
    desc: "Zero middlemen — source straight from our Peelamedu manufacturing unit in Coimbatore.",
  },
  {
    title: "Flexible Trial MOQ",
    desc: "Start with assorted sample cartons across multiple fragrances before scaling up.",
  },
  {
    title: "Clean Aroma Customers Repeat",
    desc: "Botanical tree resins and flower extracts burn gently with soothing white smoke.",
  },
  {
    title: "GST Billing & Fast Transport",
    desc: "Proper tax invoices and reliable dispatch via parcel lorry transport or courier.",
  },
];

export default function WholesalePage() {
  return (
    <InnerPage
      eyebrow="B2B · Dealership & Bulk Supply"
      title="Wholesale & Distribution Enquiry"
      subtitle="Partner directly with our Coimbatore manufacturing workshop for factory pricing on hand-rolled Agarbattis, Bhimseni Camphor, Cup Sambrani & our bestselling 10-in-1 Family Packs."
    >
      <div className="page-container space-y-10 pt-8 pb-24 sm:space-y-14 sm:py-12">
        {/* 1. COMPACT 4 PARTNER TYPES OVERVIEW */}
        <RevealGroup stagger={0.06} className="grid grid-cols-1 gap-3.5 min-[540px]:grid-cols-2 lg:grid-cols-4">
          {PARTNER_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.title} className="h-full">
                <div className="hover-lift flex h-full flex-col justify-between rounded-2xl border border-[#EAE1D3] bg-white p-4 shadow-2xs sm:p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white shadow-2xs">
                        <Icon size={18} />
                      </span>
                      <span className="rounded-full border border-brand-accent/40 bg-brand-surface-warm px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                        {item.badge}
                      </span>
                    </div>
                    <h2 className="mt-3.5 font-brand text-base font-bold uppercase tracking-wide text-brand-heading">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-brand-slate sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>

        {/* 2. MAIN SPLIT: UNIFIED DROPDOWN CARD FORM + WORKSHOP BENEFITS */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <EnquiryCardForm defaultMode="wholesale" allowModeSwitch />
          </Reveal>

          {/* RIGHT SIDEBAR: MASCOT + WORKSHOP BENEFITS + DIRECT TRADE DESK */}
          <div className="space-y-6 lg:col-span-5">
            <Reveal className="relative overflow-hidden rounded-2xl border border-[#EAE1D3] bg-[#FAF4EB] p-6 shadow-2xs">
              <div className="kolam-dots pointer-events-none absolute inset-0 opacity-30" />

              <div className="relative z-10 flex items-center gap-4 border-b border-[#EAE1D3] pb-5">
                <div className="shrink-0">
                  <MascotArt mood="delivery" size={104} motion="float" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-accent/50 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                    <Building2 size={11} />
                    <span>Coimbatore Factory Direct</span>
                  </span>
                  <h3 className="mt-2 font-brand text-lg font-bold uppercase leading-tight text-brand-heading">
                    Why Retailers Choose HM Brand
                  </h3>
                  <p className="mt-1 text-xs text-brand-slate">
                    Strong repeat demand backed by honest ingredients.
                  </p>
                </div>
              </div>

              <ul className="relative z-10 mt-5 space-y-3.5">
                {WORKSHOP_ADVANTAGES.map((adv) => (
                  <li key={adv.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                      <ShieldCheck size={14} />
                    </span>
                    <div>
                      <span className="block text-xs font-bold text-brand-heading sm:text-sm">
                        {adv.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-brand-slate">
                        {adv.desc}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="space-y-4 rounded-2xl border border-brand-border bg-white p-6 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="eyebrow">Direct Trade Desk</span>
                  <h3 className="mt-1 font-brand text-lg font-bold uppercase text-brand-heading">
                    Speak With Our Sales Team
                  </h3>
                </div>
                <Users size={18} className="shrink-0 text-brand-primary/60" />
              </div>

              <div className="space-y-3 text-xs text-brand-slate sm:text-sm">
                <a
                  href={`tel:${CONTACT_PHONE_TEL}`}
                  className="flex items-center gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 font-semibold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Phone size={16} className="shrink-0 text-brand-primary" />
                  <span>{CONTACT_PHONE_DISPLAY} (Factory Desk)</span>
                </a>

                <a
                  href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Vanakkam HM Brand, I would like your wholesale catalogue & price list."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-[#EAF5EC] p-3 font-semibold text-brand-green transition hover:border-brand-green"
                >
                  <MessageCircle size={16} className="shrink-0 text-brand-green" />
                  <span>WhatsApp: {CONTACT_WHATSAPP_DISPLAY}</span>
                </a>

                <a
                  href="mailto:jayamassociatescoimbatore@gmail.com?subject=Wholesale%20Enquiry%20-%20HM%20Brand"
                  className="flex items-center gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 font-semibold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Mail size={16} className="shrink-0 text-brand-primary" />
                  <span className="truncate">jayamassociatescoimbatore@gmail.com</span>
                </a>

                <a
                  href={CONTACT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 text-xs text-brand-slate transition hover:border-brand-primary"
                >
                  <MapPin size={16} className="mt-0.5 shrink-0 text-brand-primary" />
                  <span>{CONTACT_ADDRESS}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border/70 pt-3 text-xs">
                <Link href="/partners" className="link-line text-brand-primary">
                  Meet our 25 Partners &rarr;
                </Link>
                <Link href="/shop" className="link-line text-brand-primary">
                  Browse Catalog
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </InnerPage>
  );
}
