"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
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
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Vanakkam HM Brand, I need help with an enquiry.")}`,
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

const TOPICS = ["A fragrance", "My order", "Bulk / dealership", "Something else"];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", topic: TOPICS[0], message: "" });

  const sendWhatsAppQuery = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = [
      "Vanakkam HM Brand, I have an enquiry.",
      `About: ${form.topic}`,
      form.name.trim() && `Name: ${form.name.trim()}`,
      form.phone.trim() && `My phone: ${form.phone.trim()}`,
      `Message: ${form.message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const field =
    "mt-1.5 min-h-12 w-full rounded-btn border border-brand-border bg-white px-3.5 text-sm outline-none transition placeholder:text-brand-slate/50 focus:border-brand-ink focus:ring-1 focus:ring-brand-ink";

  return (
    <InnerPage
      eyebrow="Contact"
      title="We're here to help"
      subtitle="Real people in Coimbatore. Ask us about a fragrance, an order, or buying in bulk."
    >
      <div className="page-container space-y-10 py-10 sm:space-y-14 sm:py-14">
        {/* Contact channels */}
        <RevealGroup stagger={0.07} className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {CHANNELS.map((c) => (
            <RevealItem key={c.label} className="h-full">
              <a
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noreferrer" : undefined}
                className="card-box group h-full p-5"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center bg-brand-primary text-white transition-colors duration-300 group-hover:bg-brand-ink">
                    {c.icon}
                  </span>
                  <ArrowUpRight size={18} className="text-brand-slate transition-all duration-300 group-hover:rotate-45 group-hover:text-brand-primary" />
                </div>
                <span className="mt-5 block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent">{c.label}</span>
                <span className="mt-1 block text-base font-bold text-brand-ink">{c.value}</span>
                <span className="mt-1 block break-all text-xs text-brand-slate">{c.note}</span>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Form + visit */}
        <div className="grid items-stretch gap-4 lg:grid-cols-2 lg:gap-6">
          <Reveal className="border border-brand-border bg-white p-5 sm:p-8">
            <span className="eyebrow">Send a message</span>
            <h2 className="mt-2 font-brand text-xl font-bold uppercase tracking-wide text-brand-heading sm:text-2xl">
              Tell us what you need
            </h2>
            <p className="mt-2 text-sm text-brand-slate">
              We&rsquo;ll open WhatsApp with your message ready. You can check it before sending.
            </p>

            <form onSubmit={sendWhatsAppQuery} className="mt-6 space-y-4">
              <fieldset>
                <legend className="text-sm font-semibold text-brand-ink">It&rsquo;s about</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, topic: t })}
                      aria-pressed={form.topic === t}
                      className={`min-h-11 cursor-pointer border px-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                        form.topic === t
                          ? "border-brand-primary bg-brand-primary text-white"
                          : "border-brand-border bg-white text-brand-ink hover:border-brand-ink"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-brand-ink">
                  Name <span className="font-normal text-brand-slate">(optional)</span>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    className={field}
                  />
                </label>
                <label className="block text-sm font-semibold text-brand-ink">
                  Phone <span className="font-normal text-brand-slate">(optional)</span>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    type="tel"
                    autoComplete="tel"
                    placeholder="Your phone number"
                    className={field}
                  />
                </label>
              </div>

              <label className="block text-sm font-semibold text-brand-ink">
                Message *
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                  rows={4}
                  placeholder="Write your question here…"
                  className={`${field} resize-y py-3 leading-6`}
                />
              </label>

              <button type="submit" className="btn-primary min-h-12 w-full gap-2 px-6 text-xs uppercase sm:w-auto">
                <MessageCircle size={16} /> Continue in WhatsApp
              </button>
            </form>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col border border-brand-border bg-white">
            <div className="relative min-h-[260px] flex-1 border-b border-brand-border bg-brand-surface-warm">
              <iframe
                title="HM Brand, Peelamedu, Coimbatore on Google Maps"
                src="https://maps.google.com/maps?q=Peelamedu%20Main%20Rd%2C%20Sowri%20Palayam%2C%20Coimbatore%2C%20Tamil%20Nadu%20641028&t=&z=15&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full grayscale-[30%]"
                style={{ border: 0 }}
              />
            </div>
            <div className="grid gap-px bg-brand-border sm:grid-cols-2">
              <div className="flex gap-3 bg-white p-5">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-primary" />
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent">Visit us</span>
                  <p className="mt-1 text-sm leading-relaxed text-brand-ink">{CONTACT_ADDRESS}</p>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-3 bg-white p-5">
                <div className="flex gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-brand-primary" />
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-accent">Open</span>
                    <p className="mt-1 text-sm text-brand-ink">{HOURS}</p>
                  </div>
                </div>
                <a href={CONTACT_MAPS_URL} target="_blank" rel="noreferrer" className="btn-box min-h-11 px-4 text-xs">
                  Get directions <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Dedicated Wholesale & Bulk Orders Callout */}
        <Reveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-brand-border bg-[#FAF4EB] p-5 sm:p-7">
          <div>
            <span className="eyebrow">B2B &amp; Trade Partners</span>
            <h3 className="mt-1 font-brand text-lg font-bold uppercase text-brand-heading">
              Looking for Bulk Cases, Supermarkets or Dealership?
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-brand-slate">
              Submit your business requirements on our dedicated Wholesale Enquiry page for factory-direct Coimbatore pricing.
            </p>
          </div>
          <Link
            href="/wholesale"
            className="btn-aval btn-aval-crimson inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-xs font-bold uppercase tracking-wider text-white shadow-xs whitespace-nowrap"
          >
            <span>Open Wholesale Enquiry</span>
            <ArrowRight size={14} className="arrow" />
          </Link>
        </Reveal>
      </div>
    </InnerPage>
  );
}
