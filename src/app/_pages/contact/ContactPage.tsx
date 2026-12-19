"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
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
        {/* Founder & CEO: very short brief, then photo */}
        <Reveal>
          <div className="grid grid-cols-[1fr_auto] items-start gap-4 overflow-hidden rounded-2xl border border-[#E5DAC8] bg-white p-5 shadow-card sm:items-center sm:gap-8 sm:p-6">
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent">
                Meet our founder
              </span>
              <h2 className="mt-1.5 font-brand text-lg font-bold uppercase tracking-wide text-brand-heading sm:text-xl">
                Dravid Khannaa M
              </h2>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-slate">Founder &amp; CEO</p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-ink/85">
                Building India&rsquo;s conscious spiritual FMCG brand from Coimbatore, one honest packet at a time.
                Every message you send here reaches a real person on our team.
              </p>
              <Link
                href="/about"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-primary hover:underline"
              >
                Read our story <ArrowRight size={13} />
              </Link>
            </div>
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-brand-accent sm:h-40 sm:w-40">
              <Image
                src="/images/founder/dravid-khannaa.webp"
                alt="Dravid Khannaa M, Founder and CEO of HM Agarbattis"
                fill
                quality={90}
                sizes="160px"
                className="object-cover object-[50%_30%]"
              />
            </div>
          </div>
        </Reveal>

        {/* Contact Channels */}
        <RevealGroup stagger={0.07} className="grid grid-cols-2 auto-rows-fr gap-2.5 sm:gap-4">
          {CHANNELS.map((c) => (
            <RevealItem key={c.label} className="h-full min-w-0">
              <a
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noreferrer" : undefined}
                className="card-box group h-full !flex-col items-stretch gap-2 rounded-2xl p-3 sm:gap-0 sm:p-5"
              >
                <div className="flex shrink-0 items-start justify-between sm:w-full">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white transition-colors duration-300 group-hover:bg-brand-ink sm:h-11 sm:w-11">
                    {c.icon}
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="hidden text-brand-slate transition-all duration-300 group-hover:rotate-45 group-hover:text-brand-primary sm:block"
                  />
                </div>
                <div className="min-w-0 flex-1 sm:mt-5">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent sm:text-[13px]">
                    {c.label}
                  </span>
                  <span className="mt-0.5 block text-base font-bold leading-snug text-brand-ink sm:mt-1.5 sm:text-xl">
                    {c.value}
                  </span>
                  <span className="mt-0.5 block break-words text-xs font-medium leading-snug text-brand-ink/75 sm:mt-1.5 sm:text-[15px] sm:text-brand-ink/85">
                    {c.note}
                  </span>
                </div>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Differentiated Unified Card Form + Peelamedu Map */}
        <div className="grid items-stretch gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="min-w-0 lg:col-span-7">
            <EnquiryCardForm defaultMode="customer" allowModeSwitch />
          </Reveal>

          <Reveal
            delay={0.08}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5DAC8] bg-white shadow-card lg:col-span-5"
          >
            <div className="flex items-center gap-3 border-t-4 border-brand-accent bg-[#FAF7F0] px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white">
                <MapPin size={20} />
              </span>
              <div className="min-w-0">
                <h2 className="font-brand text-base font-bold uppercase tracking-wide text-brand-heading sm:text-lg">Find our workshop</h2>
                <p className="text-xs text-brand-slate sm:text-sm">Peelamedu, Coimbatore</p>
              </div>
            </div>
            <div className="relative min-h-[240px] flex-1 border-y border-brand-border bg-brand-surface-warm sm:min-h-[300px]">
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
                  className="btn-box min-h-11 rounded-lg px-4 text-xs"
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
