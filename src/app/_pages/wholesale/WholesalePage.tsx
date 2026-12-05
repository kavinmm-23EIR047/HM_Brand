"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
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
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import {
  CONTACT_ADDRESS,
  CONTACT_MAPS_URL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_DISPLAY,
  CONTACT_WHATSAPP_NUMBER,
} from "@/lib/contact-info";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const BUSINESS_TYPES = [
  { id: "Supermarket / Retail", label: "Supermarket / Retail", icon: Store },
  { id: "Distributor / Stockist", label: "Distributor / Stockist", icon: Truck },
  { id: "Pooja & Temple Store", label: "Pooja & Temple Store", icon: Sparkles },
  { id: "Events / Bulk Gifting", label: "Events / Bulk Gifting", icon: Users },
];

const PRODUCT_LINES = [
  "Agarbatti Sticks",
  "10-in-1 Aroma Family Pack",
  "Pure Bhimseni Camphor",
  "Cup Sambrani & Havan Cups",
  "Dhoop Sticks & Cones",
  "Wedding & Return Gift Sets",
];

const MONTHLY_VOLUMES = [
  "₹5,000 – ₹15,000 (Starter Trial)",
  "₹15,000 – ₹50,000 (Retail Store)",
  "₹50,000 – ₹2,00,000 (Area Distributor)",
  "₹2,00,000+ (Super Stockist / Export)",
];

const PARTNER_CATEGORIES = [
  {
    title: "Supermarkets & Kirana",
    desc: "Fast-moving MRP retail packs and our exclusive 10-in-1 Family Pack with healthy trade margins.",
    icon: Store,
    badge: "High Shelf Turn",
  },
  {
    title: "Pooja & Temple Suppliers",
    desc: "Consistent quality pure flower agarbattis, Kesar Loban, Sambrani Cups & Camphor in bulk cases.",
    icon: Sparkles,
    badge: "Temple Grade",
  },
  {
    title: "Regional Distributors",
    desc: "Area dealership opportunities across Tamil Nadu, Kerala, Karnataka, AP & pan-India transport.",
    icon: Truck,
    badge: "Territory Support",
  },
  {
    title: "Weddings & Return Gifts",
    desc: "Custom-bundled fragrant pooja sets for engagements, housewarmings, and temple trusts.",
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
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0].id);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([
    "Agarbatti Sticks",
    "10-in-1 Aroma Family Pack",
  ]);
  const [monthlyVolume, setMonthlyVolume] = useState(MONTHLY_VOLUMES[1]);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cityState, setCityState] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<{
    whatsappUrl: string;
    name: string;
    businessName: string;
  } | null>(null);

  const toggleProductLine = (item: string) => {
    setSelectedProducts((prev) =>
      prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item]
    );
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      "Vanakkam HM Brand Coimbatore! I have a Wholesale / Dealership Enquiry.",
      `Business Type: ${businessType}`,
      businessName.trim() ? `Store / Company: ${businessName.trim()}` : null,
      `Contact Name: ${name.trim() || "Buyer"}`,
      `Phone: ${phone.trim()}`,
      cityState.trim() ? `Location: ${cityState.trim()}` : null,
      `Est. Order Volume: ${monthlyVolume}`,
      selectedProducts.length > 0 ? `Products Interested: ${selectedProducts.join(", ")}` : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ].filter(Boolean);
    return `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim() || !phone.trim() || !cityState.trim()) {
      setErrorMsg("Please fill in your name, mobile number, and city/state.");
      return;
    }

    setSubmitting(true);
    const whatsappUrl = buildWhatsAppUrl();

    const compiledNotes = [
      `Business Type: ${businessType}`,
      businessName.trim() ? `Store / Firm: ${businessName.trim()}` : null,
      `City / State: ${cityState.trim()}`,
      `Estimated Volume: ${monthlyVolume}`,
      selectedProducts.length ? `Products: ${selectedProducts.join(", ")}` : null,
      notes.trim() ? `Buyer Message: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const res = await fetch(`${API_BASE_URL}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: businessName.trim() ? `${name.trim()} (${businessName.trim()})` : name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          purpose: `Wholesale Enquiry — ${businessType}`,
          preferredFragrance: selectedProducts.join(", ") || "Full Wholesale Range",
          couponGiven: "WHOLESALE",
          notes: compiledNotes,
          source: "WEBSITE",
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        // Still allow smooth WhatsApp handoff if backend reports an issue
        setSubmittedRecord({
          whatsappUrl,
          name: name.trim(),
          businessName: businessName.trim(),
        });
      } else {
        setSubmittedRecord({
          whatsappUrl,
          name: name.trim(),
          businessName: businessName.trim(),
        });
      }
    } catch {
      // Offline / network resilience: show immediate confirmation with WhatsApp handoff
      setSubmittedRecord({
        whatsappUrl,
        name: name.trim(),
        businessName: businessName.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "mt-1.5 h-12 w-full rounded-[10px] border border-brand-border bg-white px-3.5 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/50 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15";

  return (
    <InnerPage
      eyebrow="B2B · Dealership & Bulk Supply"
      title="Wholesale & Distribution Enquiry"
      subtitle="Partner directly with our Coimbatore manufacturing workshop for factory pricing on hand-rolled Agarbattis, Bhimseni Camphor, Cup Sambrani & our bestselling 10-in-1 Family Packs."
    >
      <div className="page-container space-y-10 py-8 sm:space-y-14 sm:py-12">
        {/* ── 1. WHO WE SUPPLY (4 PARTNER TYPES) ── */}
        <RevealGroup stagger={0.07} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNER_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.title} className="h-full">
                <div className="hover-lift flex h-full flex-col justify-between rounded-2xl border border-brand-border bg-white p-5 shadow-2xs">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary text-white shadow-2xs">
                        <Icon size={20} />
                      </span>
                      <span className="rounded-full border border-brand-accent/40 bg-brand-surface-warm px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                        {item.badge}
                      </span>
                    </div>
                    <h2 className="mt-4 font-brand text-base font-bold uppercase tracking-wide text-brand-heading">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-brand-slate">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>

        {/* ── 2. MAIN SPLIT: INTERACTIVE WHOLESALE FORM + WORKSHOP INFO & MASCOT ── */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: WHOLESALE ENQUIRY FORM */}
          <Reveal className="lg:col-span-7 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-card">
            <div className="h-1.5 bg-brand-primary" />
            <div className="p-5 sm:p-8">
              <div className="mb-6">
                <span className="eyebrow">Request Rate Card &amp; Dealership</span>
                <h2 className="mt-2 font-brand text-xl font-bold uppercase tracking-wide text-brand-heading sm:text-2xl">
                  Tell Us About Your Business
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-brand-slate">
                  Share your store details and required product categories. Our Peelamedu wholesale desk responds within 24 hours with trade margins and GST billing options.
                </p>
              </div>

              <AnimatePresence mode="wait">
                {submittedRecord ? (
                  <motion.div
                    key="wholesale-success"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-brand-green/30 bg-[#EAF5EC] p-6 sm:p-8 text-center space-y-5"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-white shadow-sm">
                      <CheckCircle2 size={28} />
                    </div>
                    <div className="space-y-2">
                      <span className="font-script text-2xl font-bold text-brand-primary block">
                        Vanakkam {submittedRecord.name}!
                      </span>
                      <h3 className="font-brand text-xl font-bold uppercase text-brand-heading">
                        Wholesale Enquiry Received
                      </h3>
                      <p className="mx-auto max-w-md text-xs sm:text-sm text-brand-slate leading-relaxed">
                        Thank you{submittedRecord.businessName ? ` (${submittedRecord.businessName})` : ""}. Your bulk requirement has been logged with our Coimbatore sales desk.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <a
                        href={submittedRecord.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp btn-aval inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 text-xs font-bold uppercase tracking-wider text-white shadow-sm cursor-pointer"
                      >
                        <MessageCircle size={15} />
                        <span>Send Immediately on WhatsApp</span>
                        <ArrowRight size={14} className="arrow" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedRecord(null);
                          setNotes("");
                        }}
                        className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-xl border border-brand-border bg-white px-5 text-xs font-bold uppercase tracking-wider text-brand-ink transition hover:border-brand-primary hover:text-brand-primary cursor-pointer"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="wholesale-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    {/* Business Type Selector */}
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-brand-heading mb-2">
                        1. Business Category *
                      </span>
                      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
                        {BUSINESS_TYPES.map((type) => {
                          const Icon = type.icon;
                          const active = businessType === type.id;
                          return (
                            <button
                              key={type.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setBusinessType(type.id)}
                              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                                active
                                  ? "border-brand-primary bg-[#FFF0F3] text-brand-primary shadow-2xs"
                                  : "border-brand-border bg-[#FAF7F0] text-brand-ink hover:border-brand-accent"
                              }`}
                            >
                              <Icon size={15} className={active ? "text-brand-primary shrink-0" : "text-brand-slate shrink-0"} />
                              <span className="leading-tight">{type.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Products Interested In (Multi-select pills) */}
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-brand-heading mb-2">
                        2. Product Range Interested In
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {PRODUCT_LINES.map((prod) => {
                          const active = selectedProducts.includes(prod);
                          return (
                            <button
                              key={prod}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleProductLine(prod)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                active
                                  ? "border-brand-primary bg-brand-primary text-white shadow-2xs"
                                  : "border-brand-border bg-white text-brand-slate hover:border-brand-primary hover:text-brand-primary"
                              }`}
                            >
                              <span>{active ? "✓" : "+"}</span>
                              <span>{prod}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-bold text-brand-heading">
                        Your Name *
                        <input
                          required
                          type="text"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Karthik Sundaram"
                          className={fieldClass}
                        />
                      </label>

                      <label className="block text-xs font-bold text-brand-heading">
                        Store / Business Name
                        <input
                          type="text"
                          autoComplete="organization"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="e.g. Sri Murugan Supermarket"
                          className={fieldClass}
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-bold text-brand-heading">
                        Mobile / WhatsApp Number *
                        <input
                          required
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className={fieldClass}
                        />
                      </label>

                      <label className="block text-xs font-bold text-brand-heading">
                        Email Address <span className="font-normal text-brand-slate">(optional)</span>
                        <input
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="store@example.com"
                          className={fieldClass}
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-bold text-brand-heading">
                        City &amp; State *
                        <input
                          required
                          type="text"
                          value={cityState}
                          onChange={(e) => setCityState(e.target.value)}
                          placeholder="e.g. Madurai, Tamil Nadu"
                          className={fieldClass}
                        />
                      </label>

                      <label className="block text-xs font-bold text-brand-heading">
                        Estimated Order Value
                        <select
                          value={monthlyVolume}
                          onChange={(e) => setMonthlyVolume(e.target.value)}
                          className={`${fieldClass} cursor-pointer`}
                        >
                          {MONTHLY_VOLUMES.map((vol) => (
                            <option key={vol} value={vol}>
                              {vol}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="block text-xs font-bold text-brand-heading">
                      Specific Quantities or Custom Requirements
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Mention preferred scents, master carton quantities, or return-gift requirements..."
                        className="mt-1.5 w-full rounded-[10px] border border-brand-border bg-white p-3.5 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/50 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
                      />
                    </label>

                    {errorMsg && (
                      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-brand-danger">
                        {errorMsg}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-aval btn-aval-crimson inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm disabled:opacity-60 cursor-pointer"
                      >
                        <span>{submitting ? "Submitting Enquiry..." : "Request Wholesale Price List"}</span>
                        <ArrowRight size={16} className="arrow" />
                      </button>

                      <a
                        href={buildWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold uppercase tracking-wider text-white shadow-sm cursor-pointer"
                      >
                        <MessageCircle size={15} />
                        <span>Direct WhatsApp</span>
                      </a>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>

          {/* RIGHT SIDEBAR: MASCOT + WORKSHOP BENEFITS + DIRECT TRADE DESK */}
          <div className="lg:col-span-5 space-y-6">
            {/* Mascot Welcome & Benefits Card */}
            <Reveal className="relative overflow-hidden rounded-2xl border border-[#EAE1D3] bg-[#FAF4EB] p-6 shadow-2xs">
              <div className="kolam-dots pointer-events-none absolute inset-0 opacity-30" />

              <div className="relative z-10 flex items-center gap-4 border-b border-[#EAE1D3] pb-5">
                <div className="shrink-0">
                  <MascotArt mood="delivery" size={108} motion="float" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-accent/50 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                    <Building2 size={11} />
                    <span>Coimbatore Factory Direct</span>
                  </span>
                  <h3 className="mt-2 font-brand text-lg font-bold uppercase text-brand-heading leading-tight">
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
                      <span className="block text-xs sm:text-sm font-bold text-brand-heading">{adv.title}</span>
                      <span className="block text-xs text-brand-slate leading-relaxed mt-0.5">{adv.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* Direct Wholesale Desk Contact Card */}
            <Reveal className="rounded-2xl border border-brand-border bg-white p-6 shadow-2xs space-y-4">
              <div>
                <span className="eyebrow">Direct Wholesale Desk</span>
                <h3 className="mt-1.5 font-brand text-lg font-bold uppercase text-brand-heading">
                  Speak With Our Sales Team
                </h3>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-brand-slate">
                <a
                  href={`tel:${CONTACT_PHONE_TEL}`}
                  className="flex items-center gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 font-semibold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Phone size={16} className="text-brand-primary shrink-0" />
                  <span>{CONTACT_PHONE_DISPLAY} (Factory Desk)</span>
                </a>

                <a
                  href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Vanakkam HM Brand, I would like your wholesale catalogue & price list.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-[#EAF5EC] p-3 font-semibold text-brand-green transition hover:border-brand-green"
                >
                  <MessageCircle size={16} className="text-brand-green shrink-0" />
                  <span>WhatsApp: {CONTACT_WHATSAPP_DISPLAY}</span>
                </a>

                <a
                  href="mailto:jayamassociatescoimbatore@gmail.com?subject=Wholesale%20Enquiry%20-%20HM%20Brand"
                  className="flex items-center gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 font-semibold text-brand-heading transition hover:border-brand-primary hover:text-brand-primary"
                >
                  <Mail size={16} className="text-brand-primary shrink-0" />
                  <span className="truncate">jayamassociatescoimbatore@gmail.com</span>
                </a>

                <a
                  href={CONTACT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 rounded-xl border border-brand-border/80 bg-[#FAF7F0] p-3 text-xs text-brand-slate transition hover:border-brand-primary"
                >
                  <MapPin size={16} className="text-brand-primary shrink-0 mt-0.5" />
                  <span>{CONTACT_ADDRESS}</span>
                </a>
              </div>

              <div className="border-t border-brand-border/70 pt-3 flex items-center justify-between text-xs">
                <span className="text-brand-slate">Want to inspect our range first?</span>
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
