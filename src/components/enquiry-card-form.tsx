"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Headphones,
  MessageCircle,
  Store,
} from "lucide-react";
import { CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export type EnquiryMode = "customer" | "wholesale";

const CUSTOMER_TOPICS = [
  "Fragrance or Product Recommendation",
  "My Order Status & Delivery",
  "Store Visit & Timings (Peelamedu)",
  "Sample Pack or Festival Combo",
  "Feedback / General Question",
];

const BUSINESS_TYPES = [
  "Supermarket / Retail Store",
  "Area Distributor / Stockist",
  "Pooja & Temple Store",
  "Wedding / Return Gifting",
  "Corporate / Temple Trust",
];

const PRODUCT_RANGES = [
  "Complete Range (All Products)",
  "Hand-Rolled Agarbatti Sticks",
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

function SelectDropdown({
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  required?: boolean;
}) {
  return (
    <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
      {label}
      {required ? " *" : ""}
      <div className="relative mt-1.5">
        <select
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-xl border border-[#DDD3C4] bg-[#FFFEFA] pl-3.5 pr-10 text-sm font-semibold text-brand-ink outline-none transition hover:border-brand-primary/60 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-primary"
        />
      </div>
    </label>
  );
}

interface EnquiryCardFormProps {
  defaultMode?: EnquiryMode;
  allowModeSwitch?: boolean;
  onModeChange?: (mode: EnquiryMode) => void;
}

/**
 * Unified, clearly differentiated Card Form supporting:
 * 1) Customer Care & Order Support (with Topic dropdown)
 * 2) Wholesale, B2B & Dealership Enquiry (with Business Category, Product Range & Volume dropdowns)
 */
export function EnquiryCardForm({
  defaultMode = "customer",
  allowModeSwitch = true,
  onModeChange,
}: EnquiryCardFormProps) {
  const [mode, setMode] = useState<EnquiryMode>(defaultMode);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const switchMode = (next: EnquiryMode) => {
    setMode(next);
    setErrorMsg("");
    setSubmittedRecord(null);
    onModeChange?.(next);
  };

  // Shared identity fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Customer Care state
  const [customerTopic, setCustomerTopic] = useState(CUSTOMER_TOPICS[0]);
  const [customerMessage, setCustomerMessage] = useState("");

  // Wholesale state (all clean dropdowns!)
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]);
  const [productRange, setProductRange] = useState(PRODUCT_RANGES[0]);
  const [monthlyVolume, setMonthlyVolume] = useState(MONTHLY_VOLUMES[1]);
  const [businessName, setBusinessName] = useState("");
  const [cityState, setCityState] = useState("");
  const [wholesaleNotes, setWholesaleNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<{
    mode: EnquiryMode;
    whatsappUrl: string;
    name: string;
    subtitle: string;
  } | null>(null);

  const fieldClass =
    "mt-1.5 h-11 w-full rounded-xl border border-[#DDD3C4] bg-[#FFFEFA] px-3.5 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/50 hover:border-brand-primary/50 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15";

  const buildCustomerWhatsAppUrl = () => {
    const lines = [
      "Vanakkam HM Brand Coimbatore! I have a Customer Support enquiry.",
      `Topic: ${customerTopic}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      customerMessage.trim() ? `Message: ${customerMessage.trim()}` : null,
    ].filter(Boolean);
    return `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const buildWholesaleWhatsAppUrl = () => {
    const lines = [
      "Vanakkam HM Brand Coimbatore! I have a Wholesale / Dealership Enquiry.",
      `Business Category: ${businessType}`,
      `Product Range: ${productRange}`,
      `Est. Order Value: ${monthlyVolume}`,
      businessName.trim() ? `Store / Firm: ${businessName.trim()}` : null,
      `Contact Name: ${name.trim() || "Buyer"}`,
      `Phone: ${phone.trim()}`,
      cityState.trim() ? `Location: ${cityState.trim()}` : null,
      wholesaleNotes.trim() ? `Notes: ${wholesaleNotes.trim()}` : null,
    ].filter(Boolean);
    return `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const handleCustomerSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    if (!customerMessage.trim()) {
      setErrorMsg("Please write your question or message.");
      return;
    }
    const url = buildCustomerWhatsAppUrl();
    window.open(url, "_blank", "noopener,noreferrer");
    setSubmittedRecord({
      mode: "customer",
      whatsappUrl: url,
      name: name.trim() || "Friend",
      subtitle: `Topic: ${customerTopic}`,
    });
  };

  const handleWholesaleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    if (!name.trim() || !phone.trim() || !cityState.trim()) {
      setErrorMsg("Please fill in your name, mobile number, and city/state.");
      return;
    }

    setSubmitting(true);
    const whatsappUrl = buildWholesaleWhatsAppUrl();
    const compiledNotes = [
      `Business Category: ${businessType}`,
      `Product Range: ${productRange}`,
      `Estimated Volume: ${monthlyVolume}`,
      businessName.trim() ? `Store / Firm: ${businessName.trim()}` : null,
      `City / State: ${cityState.trim()}`,
      wholesaleNotes.trim() ? `Buyer Message: ${wholesaleNotes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      await fetch(`${API_BASE_URL}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: businessName.trim() ? `${name.trim()} (${businessName.trim()})` : name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          purpose: `Wholesale Enquiry — ${businessType}`,
          preferredFragrance: productRange,
          couponGiven: "WHOLESALE",
          notes: compiledNotes,
          source: "WEBSITE",
        }),
      });
    } catch {
      // Smooth WhatsApp fallback remains ready even if backend is offline
    } finally {
      setSubmitting(false);
      setSubmittedRecord({
        mode: "wholesale",
        whatsappUrl,
        name: name.trim(),
        subtitle: businessName.trim() || businessType,
      });
    }
  };

  const isWholesale = mode === "wholesale";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5DAC8] bg-white shadow-card">
      {/* Top Differentiating Accent Strip */}
      <div className={`h-1.5 w-full transition-colors ${isWholesale ? "bg-[#C89B3C]" : "bg-brand-primary"}`} />

      {/* Segmented Differentiator Header */}
      {allowModeSwitch && (
        <div className="border-b border-[#EFE6D8] bg-[#FAF7F0] p-3 sm:px-6 sm:py-4">
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-slate">
            Select Enquiry Desk
          </p>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E5DAC8] bg-white p-1">
            <button
              type="button"
              onClick={() => switchMode("customer")}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer sm:text-sm ${
                !isWholesale
                  ? "bg-brand-primary text-white shadow-2xs"
                  : "text-brand-slate hover:bg-[#FAF4EB] hover:text-brand-heading"
              }`}
            >
              <Headphones size={15} className="shrink-0" />
              <span className="truncate">Customer Care</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode("wholesale")}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer sm:text-sm ${
                isWholesale
                  ? "bg-[#C89B3C] text-brand-ink shadow-2xs"
                  : "text-brand-slate hover:bg-[#FAF4EB] hover:text-brand-heading"
              }`}
            >
              <Store size={15} className="shrink-0" />
              <span className="truncate">Wholesale &amp; Bulk</span>
            </button>
          </div>
        </div>
      )}

      {/* Card Body */}
      <div className="p-5 sm:p-7">
        {/* Card Header Badge & Title */}
        <div className="mb-5 flex flex-wrap items-start justify-between gap-2 border-b border-[#F3ECE0] pb-4">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                isWholesale
                  ? "border-[#E6CFA0] bg-[#FDF6E4] text-[#8E620C]"
                  : "border-[#F4CCD4] bg-[#FFF1F3] text-brand-primary"
              }`}
            >
              {isWholesale ? <Building2 size={11} /> : <Headphones size={11} />}
              <span>{isWholesale ? "B2B Trade & Dealership Desk" : "Customer Care & Order Desk"}</span>
            </span>
            <h2 className="mt-2 font-brand text-xl font-bold uppercase tracking-wide text-brand-heading sm:text-2xl">
              {isWholesale ? "Wholesale Rate Card Request" : "Send Us a Message"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-brand-slate sm:text-sm">
              {isWholesale
                ? "Pick your business category and range below. Our Peelamedu trade team responds within 24 hours."
                : "Questions about a fragrance, your order, or visiting us? Write here and chat cleanly on WhatsApp."}
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {submittedRecord ? (
            <motion.div
              key="submitted-state"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 rounded-2xl border border-brand-green/30 bg-[#EAF5EC] p-6 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-white">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="font-script text-2xl font-bold text-brand-primary">
                  Vanakkam {submittedRecord.name}!
                </p>
                <h3 className="mt-1 font-brand text-lg font-bold uppercase text-brand-heading">
                  {submittedRecord.mode === "wholesale" ? "Wholesale Enquiry Logged" : "WhatsApp Message Ready"}
                </h3>
                <p className="mt-1 text-xs text-brand-slate sm:text-sm">{submittedRecord.subtitle}</p>
              </div>
              <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
                <a
                  href={submittedRecord.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold uppercase tracking-wider text-white"
                >
                  <MessageCircle size={15} />
                  <span>Open in WhatsApp</span>
                  <ArrowRight size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#DDD3C4] bg-white px-5 text-xs font-bold uppercase tracking-wider text-brand-heading transition hover:border-brand-primary cursor-pointer"
                >
                  New Enquiry
                </button>
              </div>
            </motion.div>
          ) : !isWholesale ? (
            <motion.form
              key="customer-form"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleCustomerSubmit}
              className="space-y-4"
            >
              {/* Group 1: Topic Dropdown Card Sub-box */}
              <div className="rounded-xl border border-[#EFE6D8] bg-[#FAF7F0]/70 p-3.5">
                <SelectDropdown
                  label="What is your enquiry about?"
                  value={customerTopic}
                  onChange={setCustomerTopic}
                  options={CUSTOMER_TOPICS}
                />
              </div>

              {/* Group 2: Contact Details Card Sub-box */}
              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                  Your Name <span className="font-normal lowercase text-brand-slate">(optional)</span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className={fieldClass}
                  />
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                  Mobile / WhatsApp <span className="font-normal lowercase text-brand-slate">(optional)</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={fieldClass}
                  />
                </label>
              </div>

              <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                Message *
                <textarea
                  required
                  rows={4}
                  value={customerMessage}
                  onChange={(e) => setCustomerMessage(e.target.value)}
                  placeholder="Ask about fragrances, an existing order, or delivery..."
                  className="mt-1.5 w-full rounded-xl border border-[#DDD3C4] bg-[#FFFEFA] p-3.5 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/50 hover:border-brand-primary/50 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
                />
              </label>

              {errorMsg && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-brand-danger">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="btn-whatsapp inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-xs font-bold uppercase tracking-wider text-white shadow-sm cursor-pointer sm:w-auto"
              >
                <MessageCircle size={16} />
                <span>Send on WhatsApp</span>
                <ArrowRight size={14} />
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="wholesale-form"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleWholesaleSubmit}
              className="space-y-4"
            >
              {/* Sub-card 1: Trade Dropdown Selections */}
              <div className="space-y-3.5 rounded-xl border border-[#EFE6D8] bg-[#FAF7F0]/75 p-3.5 sm:p-4">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <SelectDropdown
                    label="Business Category"
                    value={businessType}
                    onChange={setBusinessType}
                    options={BUSINESS_TYPES}
                    required
                  />
                  <SelectDropdown
                    label="Product Range"
                    value={productRange}
                    onChange={setProductRange}
                    options={PRODUCT_RANGES}
                  />
                </div>
                <SelectDropdown
                  label="Estimated Monthly Volume"
                  value={monthlyVolume}
                  onChange={setMonthlyVolume}
                  options={MONTHLY_VOLUMES}
                />
              </div>

              {/* Sub-card 2: Contact & Store Details */}
              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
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

                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                  Store / Firm Name
                  <input
                    type="text"
                    autoComplete="organization"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Sri Murugan Supermarket"
                    className={fieldClass}
                  />
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                  Mobile / WhatsApp *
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

                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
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
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                  Email <span className="font-normal lowercase text-brand-slate">(optional)</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="store@example.com"
                    className={fieldClass}
                  />
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-brand-heading">
                  Notes / Carton Qty <span className="font-normal lowercase text-brand-slate">(optional)</span>
                  <input
                    type="text"
                    value={wholesaleNotes}
                    onChange={(e) => setWholesaleNotes(e.target.value)}
                    placeholder="e.g. 10 cases, GST bill"
                    className={fieldClass}
                  />
                </label>
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-brand-danger">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-aval btn-aval-crimson inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-xs font-bold uppercase tracking-wider text-white shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <span>{submitting ? "Submitting..." : "Request Wholesale Rate Card"}</span>
                  <ArrowRight size={15} className="arrow" />
                </button>

                <a
                  href={buildWholesaleWhatsAppUrl()}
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
    </div>
  );
}
