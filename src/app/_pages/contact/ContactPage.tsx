"use client";

import React from "react";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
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

const EMAIL = "jayamassociatescoimbatore@gmail.com";
const HOURS = "Mon–Sat · 9:00 AM – 8:00 PM";

function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const CHANNELS = [
  {
    label: "Call us",
    value: CONTACT_PHONE_DISPLAY,
    note: "Talk to the team directly",
    href: `tel:${CONTACT_PHONE_TEL}`,
    icon: <Phone size={20} />,
    external: false,
  },
  {
    label: "WhatsApp",
    value: CONTACT_WHATSAPP_DISPLAY,
    note: "Quickest way to reach us",
    href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Vanakkam HM Brand, I need help with an enquiry."
    )}`,
    icon: <MessageCircle size={20} />,
    external: true,
  },
  {
    label: "Email",
    value: "Write to us",
    note: EMAIL,
    href: `mailto:${EMAIL}`,
    icon: <Mail size={20} />,
    external: false,
  },
  {
    label: "Instagram",
    value: "@hmagarbatti5",
    note: "New launches & festival offers",
    href: "https://instagram.com/hmagarbatti5",
    icon: <InstagramIcon />,
    external: true,
  },
];

export default function ContactPage() {
  return (
    <InnerPage
      eyebrow="Contact"
      title="Contact Us"
      subtitle="Customer support & wholesale desk, Coimbatore."
    >
      <div className="page-container space-y-8 pt-6 pb-24 sm:space-y-10 sm:py-10">
        {/* Contact Channels */}
        <RevealGroup
          stagger={0.07}
          className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4"
        >
          {CHANNELS.map((c) => (
            <RevealItem key={c.label} className="h-full">
              <a
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noreferrer" : undefined}
                className="card-box group h-full rounded-2xl p-5"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary text-white transition-colors duration-300 group-hover:bg-brand-ink">
                    {c.icon}
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="text-brand-slate transition-all duration-300 group-hover:rotate-45 group-hover:text-brand-primary"
                  />
                </div>
                <span className="mt-5 block text-xs font-bold uppercase tracking-[0.14em] text-brand-accent sm:text-[13px]">
                  {c.label}
                </span>
                <span className="mt-1.5 block text-lg font-bold leading-snug text-brand-ink sm:text-xl">
                  {c.value}
                </span>
                <span className="mt-1.5 block break-all text-sm font-medium leading-snug text-brand-ink/85 sm:text-[15px]">
                  {c.note}
                </span>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Differentiated Unified Card Form + Peelamedu Map */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <EnquiryCardForm defaultMode="customer" allowModeSwitch />
          </Reveal>

          <Reveal
            delay={0.08}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#E5DAC8] bg-white shadow-card lg:col-span-5"
          >
            <div className="relative min-h-[260px] flex-1 border-b border-brand-border bg-brand-surface-warm sm:min-h-[300px]">
              <iframe
                title="HM Brand, Peelamedu, Coimbatore on Google Maps"
                src="https://maps.google.com/maps?q=Peelamedu%20Main%20Rd%2C%20Sowri%20Palayam%2C%20Coimbatore%2C%20Tamil%20Nadu%20641028&t=&z=15&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full grayscale-[25%]"
                style={{ border: 0 }}
              />
            </div>

            <div className="divide-y divide-brand-border">
              <div className="flex gap-3 bg-white p-5">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-primary" />
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent">
                    Visit Workshop &amp; Desk
                  </span>
                  <p className="mt-1 text-sm leading-relaxed text-brand-ink">{CONTACT_ADDRESS}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-5">
                <div className="flex gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-brand-primary" />
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent">
                      Open
                    </span>
                    <p className="mt-1 text-sm text-brand-ink">{HOURS}</p>
                  </div>
                </div>
                <a
                  href={CONTACT_MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-box min-h-11 px-4 text-xs"
                >
                  Get directions <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </InnerPage>
  );
}
