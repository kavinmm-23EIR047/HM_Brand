"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Sparkles,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { MascotArt } from "@/components/mascot-art";
import { EnquiryCardForm } from "@/components/enquiry-card-form";
import { WholesalePartnersMarquee } from "@/components/partners-showcase";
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
  { title: "Supermarkets & Kirana", icon: Store, badge: "High Shelf Turn" },
  { title: "Pooja & Temple Supply", icon: Sparkles, badge: "Temple Grade" },
  { title: "Area Distributors", icon: Truck, badge: "Territory Support" },
  { title: "Weddings & Events", icon: Package, badge: "Custom Packing" },
];

const WORKSHOP_ADVANTAGES = [
  "Factory-direct Peelamedu workshop rates",
  "Flexible mixed-carton trial MOQ",
  "Natural tree resins & clean white smoke",
  "Proper GST billing & parcel lorry dispatch",
];

export default function WholesalePage() {
  return (
    <InnerPage
      eyebrow="Wholesale & Trade"
      title="Wholesale Enquiry"
      subtitle="Factory-direct supply from Coimbatore."
    >
      <div className="page-container space-y-8 pt-6 pb-24 sm:space-y-10 sm:py-10">
        {/* 1. COMPACT 4 PARTNER TYPES STRIP */}
        <RevealGroup stagger={0.05} className="grid grid-cols-2 auto-rows-fr gap-2.5 sm:gap-3">
          {PARTNER_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.title} className="h-full">
                <div className="flex h-full items-center gap-2.5 rounded-2xl border border-[#EAE1D3] bg-white p-3 shadow-2xs sm:gap-3 sm:p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary text-white sm:h-10 sm:w-10 sm:rounded-xl">
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="break-words font-brand text-[11px] font-bold uppercase leading-tight tracking-normal text-brand-heading sm:text-sm sm:tracking-wide">
                      {item.title}
                    </h2>
                    <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-wide text-brand-primary sm:text-[10px] sm:tracking-wider">
                      {item.badge}
                    </span>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>

        {/* 1B. SLIDING PARTNER LOGOS MARQUEE (CLICKS REDIRECT TO /partners) */}
        <WholesalePartnersMarquee />

        {/* 2. MAIN SPLIT: UNIFIED DROPDOWN CARD FORM + WORKSHOP BENEFITS */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <EnquiryCardForm defaultMode="wholesale" allowModeSwitch />
          </Reveal>

          {/* RIGHT SIDEBAR: MASCOT + COMPACT CHECKLIST + DIRECT TRADE DESK */}
          <div className="space-y-5 lg:col-span-5">
            <Reveal className="relative overflow-hidden rounded-2xl border border-[#EAE1D3] bg-[#FAF4EB] p-5 shadow-2xs">
              <div className="kolam-dots pointer-events-none absolute inset-0 opacity-25" />

              <div className="relative z-10 flex items-center gap-3.5 border-b border-[#EAE1D3] pb-4">
                <div className="shrink-0">
                  <MascotArt mood="delivery" size={88} motion="float" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-brand-accent/50 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                    <Building2 size={11} />
                    <span>Coimbatore Factory</span>
                  </span>
                  <h3 className="mt-1.5 font-brand text-base font-bold uppercase text-brand-heading sm:text-lg">
                    Trade Benefits
                  </h3>
                </div>
              </div>

              <ul className="relative z-10 mt-4 space-y-2.5">
                {WORKSHOP_ADVANTAGES.map((adv) => (
                  <li key={adv} className="flex items-center gap-2.5 text-xs font-semibold text-brand-heading sm:text-sm">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="space-y-3.5 rounded-2xl border border-brand-border bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="eyebrow">Direct Desk</span>
                  <h3 className="mt-1 font-brand text-base font-bold uppercase text-brand-heading sm:text-lg">
                    Trade Contact
                  </h3>
                </div>
                <Users size={17} className="shrink-0 text-brand-primary/60" />
              </div>

              <div className="space-y-2.5 text-xs text-brand-slate sm:text-sm">
                <a
                  href={`tel:${CONTACT_PHONE_TEL}`}
                  className="flex items-center gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 font-semibold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Phone size={15} className="shrink-0 text-brand-primary" />
                  <span>{CONTACT_PHONE_DISPLAY}</span>
                </a>

                <a
                  href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Vanakkam HM Brand, I would like your wholesale catalogue & price list."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-[#EAF5EC] p-3 font-semibold text-brand-green transition hover:border-brand-green"
                >
                  <MessageCircle size={15} className="shrink-0 text-brand-green" />
                  <span>WhatsApp: {CONTACT_WHATSAPP_DISPLAY}</span>
                </a>

                <a
                  href="mailto:jayamassociatescoimbatore@gmail.com?subject=Wholesale%20Enquiry%20-%20HM%20Brand"
                  className="flex items-center gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 font-semibold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Mail size={15} className="shrink-0 text-brand-primary" />
                  <span className="truncate">jayamassociatescoimbatore@gmail.com</span>
                </a>

                <a
                  href={CONTACT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 text-xs text-brand-slate transition hover:border-brand-primary"
                >
                  <MapPin size={15} className="mt-0.5 shrink-0 text-brand-primary" />
                  <span>{CONTACT_ADDRESS}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border/70 pt-3 text-xs">
                <Link href="/partners" className="link-line text-brand-primary">
                  Our 25 Partners &rarr;
                </Link>
                <Link href="/shop" className="link-line text-brand-primary">
                  Shop Catalog
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </InnerPage>
  );
}
