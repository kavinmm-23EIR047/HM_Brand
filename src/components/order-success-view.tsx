"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Copy,
  Check,
  ArrowRight,
  Printer,
  Download,
  Eye,
  Star,
  ExternalLink,
  ShieldCheck,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Sparkles,
  ShoppingBag,
  Clock,
  ChevronRight,
  UserRound,
} from "lucide-react";
import { SolidSuccessTick, SacredDispatchTracker } from "./sacred-delivery-animation";
import { SacredDiyaSvg } from "./sacred-icons";
import { InvoiceModal } from "./invoice-modal";
import {
  downloadGstInvoicePdf,
  printGstInvoice,
  toInvoiceOrder,
  type TaxInvoice,
} from "@/lib/gst-invoice";
import { GOOGLE_REVIEW_URL } from "@/lib/contact-info";

export interface ConfirmedOrderData {
  id: string;
  orderNumber?: string;
  date?: string;
  items?: Array<{
    product: {
      name: string;
      slug: string;
      price: number;
      image?: string;
      quantity?: string;
      bundleQuantity?: number | null;
    };
    qty: number;
  }>;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  shippingCost?: number;
  deliveryFee?: number;
  convenienceFee?: number;
  createdAt?: string;
  invoice?: TaxInvoice | null;
  total: number;
  customer?: {
    fullName: string;
    phone: string;
    email: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    [key: string]: any;
  };
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
}

interface OrderSuccessViewProps {
  order: ConfirmedOrderData;
}

export function OrderSuccessView({ order }: OrderSuccessViewProps) {
  const [copied, setCopied] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const displayId = order.orderNumber || order.id;
  const invoiceOrder = toInvoiceOrder(order);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(displayId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handlePrint = () => {
    printGstInvoice(invoiceOrder);
  };

  const handleDownloadInvoice = async () => {
    setDownloadingInvoice(true);
    try {
      await downloadGstInvoicePdf(invoiceOrder);
    } finally {
      setDownloadingInvoice(false);
    }
  };

  const formattedDate =
    order.date ||
    new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  // Festive Celebration Confetti Blast
  const triggerCelebration = useCallback(() => {
    if (typeof window === "undefined") return;

    try {
      // 1. Center Grand Burst (spreads papers across the whole screen)
      confetti({
        particleCount: 110,
        spread: 120,
        origin: { y: 0.4 },
        colors: ["#C89B3C", "#9E1830", "#10B981", "#F59E0B", "#DFB75A", "#FFFFFF"],
        ticks: 280,
        gravity: 0.75,
        scalar: 1.2,
        disableForReducedMotion: true,
      });

      // 2. Left Cannon Paper Blast
      setTimeout(() => {
        confetti({
          particleCount: 65,
          angle: 60,
          spread: 65,
          origin: { x: 0.05, y: 0.65 },
          colors: ["#C89B3C", "#9E1830", "#10B981", "#DFB75A", "#FFFFFF"],
          ticks: 220,
          gravity: 0.85,
          scalar: 1.1,
          disableForReducedMotion: true,
        });
      }, 180);

      // 3. Right Cannon Paper Blast
      setTimeout(() => {
        confetti({
          particleCount: 65,
          angle: 120,
          spread: 65,
          origin: { x: 0.95, y: 0.65 },
          colors: ["#C89B3C", "#9E1830", "#10B981", "#DFB75A", "#FFFFFF"],
          ticks: 220,
          gravity: 0.85,
          scalar: 1.1,
          disableForReducedMotion: true,
        });
      }, 360);

      // 4. Gentle Golden Paper Shower
      setTimeout(() => {
        confetti({
          particleCount: 45,
          spread: 140,
          origin: { y: 0.1 },
          colors: ["#DFB75A", "#C89B3C", "#10B981", "#FFFFFF"],
          ticks: 260,
          gravity: 0.65,
          scalar: 1.0,
          disableForReducedMotion: true,
        });
      }, 550);
    } catch {
      // Silently ignore if canvas-confetti is unavailable
    }
  }, []);

  // Blast celebratory papers upon arriving at payment success screen
  useEffect(() => {
    const timer = setTimeout(() => {
      triggerCelebration();
    }, 280);
    return () => clearTimeout(timer);
  }, [triggerCelebration]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* ── Top Hero Confirmation Banner ── */}
      <div className="surface-card p-6 sm:p-8 text-center relative overflow-hidden bg-gradient-to-b from-white to-[#FAF7F0] border border-[#302923]/15 shadow-sm">
        {/* Animated Green Checkmark Badge with Pop-in & Draw & Tap to Celebrate */}
        <div className="mb-3.5 flex flex-col items-center justify-center gap-1.5">
          <SolidSuccessTick size={76} onClick={triggerCelebration} />
          <button
            type="button"
            onClick={triggerCelebration}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 transition cursor-pointer select-none mt-1 opacity-90 hover:opacity-100"
            title="Click to celebrate with confetti papers!"
          >
            <Sparkles size={12} className="text-[#C89B3C]" />
            <span>Tap tick to celebrate!</span>
          </button>
        </div>

        {/* Regal Headline */}
        <span className="font-sans text-[11px] font-extrabold uppercase tracking-wider text-[#9E1830] block mb-1">
          Order confirmed
        </span>
        <h2 className="font-brand text-2xl sm:text-3xl font-bold text-[#302923] uppercase tracking-wide">
          Thank You For Your Order!
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#4A3F35] max-w-lg mx-auto leading-relaxed">
          Thank you! We’ve got your order, and our team in Peelamedu, Coimbatore will pack it soon.
        </p>

        {/* Order Reference Pill & 1-Click Copy */}
        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 p-1.5 sm:px-4 sm:py-2 rounded-xl bg-white border border-[#302923]/20 shadow-2xs">
          <span className="text-xs text-[#4A3F35] font-semibold">Order Reference:</span>
          <span className="font-mono text-xs sm:text-sm font-bold text-[#9E1830] tracking-wider select-all">
            {displayId}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-[#302923] bg-[#F5EFE3] hover:bg-[#302923] hover:text-white rounded-md transition cursor-pointer border border-[#302923]/20"
            title="Copy reference number"
          >
            {copied ? (
              <>
                <Check size={12} className="text-emerald-600" />
                <span className="text-emerald-700 font-extrabold">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Payment Verification Badges */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-btn bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-[11px]">
            <ShieldCheck size={13} className="text-emerald-700 shrink-0" />
            <span>Payment received via Razorpay</span>
          </span>
          {order.razorpayPaymentId && (
            <span className="text-[11px] font-mono text-[#4A3F35] bg-stone-100 px-2.5 py-0.5 rounded-btn border border-stone-200">
              Txn: {order.razorpayPaymentId}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[11px] text-[#4A3F35] font-medium">
            <Calendar size={12} /> {formattedDate}
          </span>
        </div>
      </div>

      {/* ── Main Responsive 2-Column Grid with Equalized Height Gap Filling ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (7 Columns): Live Dispatch Journey Tracker & Delivery Destination */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Responsive Dispatch Tracker */}
          <SacredDispatchTracker onTickClick={triggerCelebration} />

          {/* Delivery Destination Card with Full Gap Filling */}
          <div className="surface-card p-5 sm:p-6 space-y-4 border border-[#302923]/15 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#302923]/10 pb-3">
                <div className="w-7 h-7 rounded-lg bg-[#F5EFE3] text-[#9E1830] flex items-center justify-center shrink-0">
                  <MapPin size={16} />
                </div>
                <h4 className="font-brand text-xs sm:text-sm font-bold uppercase tracking-wider text-[#302923]">
                  Delivery Destination
                </h4>
              </div>

              {order.customer ? (
                <div className="space-y-3 text-xs leading-relaxed text-[#302923]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A3F35] block">
                      Recipient
                    </span>
                    <p className="text-sm font-bold text-[#302923]">{order.customer.fullName}</p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A3F35] block">
                      Shipping Address
                    </span>
                    <p className="font-medium text-[#302923]/90">
                      {order.customer.address}
                    </p>
                    <p className="font-medium text-[#302923]/90">
                      {order.customer.city}, {order.customer.state} - <strong>{order.customer.pincode}</strong>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#302923]/10 flex flex-wrap gap-x-6 gap-y-1.5 text-xs font-medium text-[#4A3F35]">
                    <p className="flex items-center gap-1.5">
                      <Phone size={12} className="text-[#9E1830] shrink-0" />
                      <span>{order.customer.phone}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail size={12} className="text-[#9E1830] shrink-0" />
                      <span className="truncate">{order.customer.email}</span>
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#4A3F35]">Delivery address logged with order.</p>
              )}
            </div>

            <div className="pt-4 border-t border-[#302923]/10">
              <div className="flex items-center gap-2.5 rounded-xl bg-[#F5EFE3]/80 p-3 text-xs text-[#302923]">
                <Clock size={16} className="text-[#9E1830] shrink-0" />
                <div>
                  <p className="font-bold text-[11px]">Expected delivery</p>
                  <p className="text-[10px] text-[#4A3F35]">Usually 3 to 5 working days.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 Columns): Items Summary, Totals & Action CTAs with Equalized Heights */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Sacred Basket Summary */}
          <div className="surface-card p-5 sm:p-6 space-y-4 border border-[#302923]/15">
            <div className="flex items-center justify-between border-b border-[#302923]/10 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag size={17} className="text-[#9E1830]" />
                <h4 className="font-brand text-xs sm:text-sm font-bold uppercase tracking-wider text-[#302923]">
                  Basket Items ({order.items?.length || 0})
                </h4>
              </div>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Paid: ₹{order.total}
              </span>
            </div>

            {/* Items list */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-[#302923]/10">
              {order.items && order.items.length > 0 ? (
                order.items.map((line, idx) => (
                  <div key={idx} className="pt-2.5 flex items-center gap-3 text-xs">
                    <div className="relative w-11 h-11 bg-white rounded-lg border border-[#302923]/15 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                      {line.product.image ? (
                        <Image
                          src={line.product.image}
                          alt={line.product.name}
                          fill
                          sizes="44px"
                          className="object-contain"
                        />
                      ) : (
                        <SacredDiyaSvg className="h-6 w-6" />
                      )}
                      <span className="absolute -top-1 -right-1 bg-[#9E1830] text-white text-[9px] font-bold h-4 min-w-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                        {line.qty}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#302923] block truncate text-xs">
                        {line.product.name}
                      </span>
                      <span className="text-[10px] text-[#4A3F35]">
                        {line.product.quantity || "Standard Pack"}
                        {line.product.bundleQuantity && line.product.bundleQuantity > 1
                          ? ` · ${line.qty * line.product.bundleQuantity} boxes`
                          : ""}
                      </span>
                    </div>
                    <span className="font-bold text-[#9E1830] text-xs tabular-nums shrink-0">
                      ₹{line.product.price * line.qty}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#4A3F35] py-2">All items confirmed.</p>
              )}
            </div>

            {/* Pricing totals */}
            <div className="pt-3 border-t border-[#302923]/15 space-y-1.5 text-xs">
              {order.subtotal !== undefined && (
                <div className="flex justify-between text-[#4A3F35]">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#302923]">₹{order.subtotal}</span>
                </div>
              )}
              {order.discountAmount ? (
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Coupon Discount ({order.couponCode || "COUPON"})</span>
                  <span>-₹{order.discountAmount}</span>
                </div>
              ) : null}
              {order.deliveryFee !== undefined || order.convenienceFee !== undefined ? (
                <>
                  <div className="flex justify-between text-[#4A3F35]">
                    <span>Delivery</span>
                    <span className="font-bold text-[#302923]">
                      {Number(order.deliveryFee || 0) > 0 ? `₹${order.deliveryFee}` : "FREE"}
                    </span>
                  </div>
                  {Number(order.convenienceFee || 0) > 0 && (
                    <div className="flex justify-between text-[#4A3F35]">
                      <span>Convenience fee (2.5%)</span>
                      <span className="font-bold text-[#302923]">₹{order.convenienceFee}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex justify-between text-[#4A3F35]">
                  <span>Delivery &amp; fees</span>
                  <span className="font-bold text-[#302923]">
                    {Number(order.shippingCost || 0) > 0 ? `₹${order.shippingCost}` : "FREE"}
                  </span>
                </div>
              )}
              {order.invoice && (
                <div className="flex justify-between text-[11px] text-[#6B6259]">
                  <span>Includes GST ({order.invoice.isIntraState ? "CGST + SGST" : "IGST"})</span>
                  <span className="tabular-nums">₹{order.invoice.totals.totalTax.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-[#302923]/15 text-sm font-bold">
                <span className="font-brand uppercase tracking-wider text-[#302923]">
                  Total Amount Paid
                </span>
                <span className="text-base text-[#9E1830] font-bold">₹{order.total}</span>
              </div>
            </div>
          </div>

          {/* Action CTAs Card with Height Equalization and Gap Filling */}
          <div className="surface-card p-5 sm:p-6 space-y-4 border border-[#302923]/15 flex-1 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Invoice: one main action, two quiet secondary actions side by side */}
              <div className="space-y-2.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4A3F35]">GST Tax Invoice</span>
                <button
                  type="button"
                  onClick={handleDownloadInvoice}
                  disabled={downloadingInvoice}
                  className="btn-primary flex w-full cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold disabled:opacity-60"
                >
                  <Download size={16} />
                  <span>{downloadingInvoice ? "Saving PDF…" : "Download Invoice (PDF)"}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceOpen(true)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#302923]/15 bg-white px-3 py-2.5 text-[13px] font-semibold text-[#302923] transition hover:border-[#9E1830]/40 hover:bg-[#FAF6EE]"
                  >
                    <Eye size={15} className="text-[#9E1830]" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#302923]/15 bg-white px-3 py-2.5 text-[13px] font-semibold text-[#302923] transition hover:border-[#9E1830]/40 hover:bg-[#FAF6EE]"
                  >
                    <Printer size={15} className="text-[#9E1830]" />
                    <span>Print</span>
                  </button>
                </div>
              </div>

              {/* Next steps: a clean list instead of a stack of bordered buttons */}
              <div>
                <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#4A3F35]">Next steps</span>
                <ul className="divide-y divide-[#302923]/10 overflow-hidden rounded-md border border-[#302923]/12">
                  {[
                    { href: "/account", label: "Track this order", sub: "Account & orders", icon: <UserRound size={16} className="text-[#9E1830]" />, external: false },
                    { href: "/shop", label: "Shop more", sub: "Agarbattis, dhoop & sambrani", icon: <Sparkles size={16} className="text-[#9E1830]" />, external: false },
                    { href: GOOGLE_REVIEW_URL, label: "Leave a Google review", sub: "Takes 30 seconds", icon: <Star size={16} className="fill-[#F59E0B] text-[#F59E0B]" />, external: true },
                  ].map((item) => {
                    const inner = (
                      <>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF6EE]">{item.icon}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold text-[#302923]">{item.label}</span>
                          <span className="block truncate text-[11px] text-[#6B6259]">{item.sub}</span>
                        </span>
                        {item.external ? <ExternalLink size={14} className="shrink-0 text-[#6B6259]" /> : <ChevronRight size={16} className="shrink-0 text-[#6B6259]" />}
                      </>
                    );
                    const cls = "flex items-center gap-3 px-3 py-2.5 transition hover:bg-[#FAF6EE]";
                    return (
                      <li key={item.label}>
                        {item.external ? (
                          <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
                        ) : (
                          <Link href={item.href} className={cls}>{inner}</Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#302923]/10 flex items-center justify-between text-[11px] text-[#4A3F35]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-700 shrink-0" />
                <span>GST Tax Invoice ready to preview &amp; download</span>
              </span>
              <span className="font-semibold text-emerald-800">Verified</span>
            </div>
          </div>
        </div>
      </div>

      <InvoiceModal
        isOpen={invoiceOpen}
        order={invoiceOrder}
        onClose={() => setInvoiceOpen(false)}
      />
    </div>
  );
}
