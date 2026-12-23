"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Minus, Trash2, ArrowRight, ShieldCheck, Tag, Truck } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { MascotBasket } from "@/components/mascot-art";
import { useStore } from "@/components/store";
import { SHIPPING_CONFIG } from "@/lib/shipping";
import { isDemo1RsProduct } from "@/lib/products";
import { CartPageSkeleton } from "@/components/loading-skeletons";
import { SacredDiyaSvg } from "@/components/sacred-icons";

export default function CartPage() {
  const {
    lines,
    setQty,
    remove,
    clear,
    subtotal,
    totalItems,
    appliedCoupon,
    couponDiscount,
    cartCouponCodes,
    applyCoupon,
    removeCoupon,
    isStoreHydrated,
    user,
    token,
  } = useStore();
  const isLoggedIn = Boolean(user && token);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const isDemoOnlyOrder = lines.length > 0 && lines.every((line) => isDemo1RsProduct(line.product));
  const chargeBreakdown = SHIPPING_CONFIG.getBreakdown(subtotal, couponDiscount, null, isDemoOnlyOrder);
  const shippingFee = chargeBreakdown.deliveryFee;
  const convenienceFee = chargeBreakdown.convenienceFee;
  const finalTotal = chargeBreakdown.totalAmount;

  const handleApplyCoupon = async (e?: React.FormEvent, explicitCode?: string) => {
    if (e) e.preventDefault();
    const code = explicitCode || couponInput;
    if (!code.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    const res = await applyCoupon(code);
    setCouponLoading(false);
    if (!res.success) {
      setCouponError(res.message || "Invalid coupon");
    } else {
      setCouponInput("");
    }
  };

  if (!isStoreHydrated) return <CartPageSkeleton />;

  return (
    <InnerPage
      eyebrow="SHOPPING"
      title="Your cart"
      subtitle="Check your items, then head to checkout."
    >
      <div className="page-container py-8 sm:py-10">
        {lines.length === 0 ? (
          <div className="empty-state mx-auto flex max-w-2xl flex-col items-center">
            <MascotBasket size={180} />
            <h2 className="font-display text-xl sm:text-2xl text-brand-brown font-bold mt-5">
              Your cart is empty
            </h2>
            <p className="text-sm text-brand-charcoal/75 mt-3 max-w-md font-sans leading-relaxed">
              Pick a fragrance you like and it will show up here.
            </p>
            <Link
              href="/shop"
              className="btn-primary mt-8 gap-2 px-5 text-ui-10 uppercase tracking-wide sm:px-8 sm:text-xs"
            >
              <span>Browse Products</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8">
            {/* Items (left) */}
            <div className="space-y-3 lg:col-span-8 lg:flex lg:flex-col">
              {/* Slim delivery strip */}
              <div className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-white px-4 py-3 text-xs text-brand-charcoal/80 shadow-2xs">
                <Truck size={18} className="shrink-0 text-brand-primary" />
                <span>
                  {isDemoOnlyOrder ? (
                    "Demo product order · delivery and convenience fee waived"
                  ) : (
                    <>
                      Delivery <strong className="text-brand-heading">₹{SHIPPING_CONFIG.standardFee}</strong> within 250 km of Coimbatore,{" "}
                      <strong className="text-brand-heading">₹{SHIPPING_CONFIG.extendedFee}</strong> beyond · {SHIPPING_CONFIG.convenienceFeePercentLabel} convenience fee
                    </>
                  )}
                </span>
              </div>

              {/* Item cards (fills the column on desktop so both sides end level) */}
              <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-2xs lg:flex lg:flex-1 lg:flex-col">
                <div className="flex items-center justify-between border-b border-brand-border px-4 py-3 sm:px-5">
                  <h2 className="text-sm font-bold text-brand-heading">
                    {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
                  </h2>
                  <button type="button" onClick={clear} className="text-xs font-semibold text-brand-slate hover:text-brand-danger">
                    Clear cart
                  </button>
                </div>
                <ul className="divide-y divide-brand-border lg:flex-1">
                  {lines.map((line) => {
                    const mrp = Number(String(line.product.mrp ?? "").replace(/[^\d.]/g, "")) || 0;
                    const showMrp = mrp > line.product.price;
                    const offPct = showMrp ? Math.round(((mrp - line.product.price) / mrp) * 100) : 0;
                    const bundle = line.product.bundleQuantity && line.product.bundleQuantity > 1 ? line.product.bundleQuantity : 0;
                    return (
                      <li key={line.product.slug} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
                        <Link
                          href={`/product/${line.product.slug}`}
                          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-brand-border bg-white sm:h-28 sm:w-28"
                        >
                          {line.product.image ? (
                            <Image src={line.product.image} alt={line.product.name} fill sizes="112px" className="object-contain p-1" />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center"><SacredDiyaSvg className="h-9 w-9" /></span>
                          )}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link href={`/product/${line.product.slug}`} className="line-clamp-2 text-sm font-semibold text-brand-heading hover:text-brand-primary sm:text-base">
                            {line.product.name}
                          </Link>
                          <p className="mt-0.5 truncate text-xs text-brand-slate">
                            {line.product.quantity}
                            {bundle ? ` · ${line.qty * bundle} boxes` : ""}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                            <span className="text-base font-bold text-brand-heading">₹{line.product.price * line.qty}</span>
                            {showMrp && <span className="text-xs text-brand-slate line-through">₹{mrp * line.qty}</span>}
                            {showMrp && <span className="text-xs font-bold text-brand-green">{offPct}% off</span>}
                          </div>
                          {line.qty > 1 && (
                            <p className="text-[11px] text-brand-slate">₹{line.product.price} {bundle ? `per ${bundle}-box bundle` : "each"}</p>
                          )}
                          <div className="mt-3 flex items-center gap-4">
                            <div className="flex items-center overflow-hidden rounded-lg border border-brand-border">
                              <button
                                type="button"
                                onClick={() => setQty(line.product.slug, line.qty - 1)}
                                className="flex h-9 w-9 items-center justify-center text-brand-heading transition hover:bg-brand-surface-warm"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={15} />
                              </button>
                              <span className="w-9 text-center text-sm font-bold text-brand-heading" aria-live="polite">{line.qty}</span>
                              <button
                                type="button"
                                onClick={() => setQty(line.product.slug, line.qty + 1)}
                                className="flex h-9 w-9 items-center justify-center text-brand-heading transition hover:bg-brand-surface-warm"
                                aria-label="Increase quantity"
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => remove(line.product.slug)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-slate transition hover:text-brand-danger"
                            >
                              <Trash2 size={14} />
                              Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="border-t border-brand-border px-4 py-3 sm:px-5">
                  <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline">
                    <Plus size={14} /> Add more items
                  </Link>
                </div>
              </div>
            </div>

            {/* Price details (right) */}
            <div className="lg:col-span-4 lg:flex lg:flex-col">
              <div id="cart-price-details" className="scroll-mt-4 space-y-4 lg:flex lg:flex-1 lg:flex-col">
                {/* Coupon */}
                <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-2xs">
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-brand-heading">
                    <Tag size={16} className="text-brand-primary" /> Coupons
                  </p>
                  {cartCouponCodes.length > 0 && !appliedCoupon && (
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {cartCouponCodes.map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleApplyCoupon(undefined, code)}
                          className="rounded-full border border-dashed border-brand-primary/60 bg-brand-surface-warm px-3 py-1 text-xs font-bold text-brand-primary transition hover:bg-brand-primary hover:text-white"
                        >
                          Apply {code}
                        </button>
                      ))}
                    </div>
                  )}
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-lg bg-brand-positive-soft px-3 py-2 text-xs">
                      <span className="text-brand-positive-dark">
                        <strong>{appliedCoupon.code}</strong> applied · you save ₹{couponDiscount}
                      </span>
                      <button type="button" onClick={removeCoupon} className="font-bold text-brand-primary hover:underline">
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={(e) => handleApplyCoupon(e)} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter coupon code"
                        aria-label="Coupon code"
                        className="min-w-0 flex-1 rounded-lg border border-brand-border bg-white px-3 py-2.5 text-sm uppercase text-brand-ink outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                      />
                      <button
                        type="submit"
                        disabled={couponLoading}
                        className="rounded-lg border border-brand-primary px-4 text-sm font-bold text-brand-primary transition hover:bg-brand-primary hover:text-white disabled:opacity-50"
                      >
                        {couponLoading ? "…" : "Apply"}
                      </button>
                    </form>
                  )}
                  {couponError && <p className="mt-1.5 text-xs font-semibold text-brand-primary">{couponError}</p>}
                </div>

                {/* Price details */}
                <div className="rounded-2xl border border-brand-border bg-white shadow-2xs lg:flex lg:flex-1 lg:flex-col">
                  <p className="border-b border-brand-border px-4 py-3 text-xs font-bold uppercase tracking-wider text-brand-slate">Price details</p>
                  <div className="space-y-2.5 px-4 py-4 text-sm lg:flex-1">
                    <div className="flex justify-between">
                      <span className="text-brand-charcoal/75">Price ({totalItems} {totalItems === 1 ? "item" : "items"})</span>
                      <span className="text-brand-heading">₹{subtotal}</span>
                    </div>
                    {appliedCoupon && couponDiscount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-brand-charcoal/75">Coupon ({appliedCoupon.code})</span>
                        <span className="font-semibold text-brand-green">-₹{couponDiscount}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-brand-charcoal/75">Delivery</span>
                      <span className={shippingFee === 0 ? "font-semibold text-brand-green" : "text-brand-heading"}>{shippingFee === 0 ? "FREE" : `₹${shippingFee}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-charcoal/75">Convenience fee ({SHIPPING_CONFIG.convenienceFeePercentLabel})</span>
                      <span className="text-brand-heading">₹{convenienceFee}</span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-dashed border-brand-border pt-3">
                      <span className="text-base font-bold text-brand-heading">Total amount</span>
                      <span className="text-xl font-bold text-brand-heading">₹{finalTotal}</span>
                    </div>
                    {appliedCoupon && couponDiscount > 0 && (
                      <p className="rounded-lg bg-brand-positive-soft px-3 py-2 text-xs font-semibold text-brand-positive-dark">
                        You save ₹{couponDiscount} on this order
                      </p>
                    )}
                    <p className="text-[11px] text-brand-slate">
                      Beyond 250 km, delivery is ₹{SHIPPING_CONFIG.extendedFee}, worked out from your PIN code at checkout.
                    </p>
                  </div>
                  <div className="hidden px-4 pb-4 lg:block">
                    <Link
                      href={isLoggedIn ? "/checkout" : "/login?redirect=/checkout"}
                      className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold"
                    >
                      <span>{isLoggedIn ? "Proceed to checkout" : "Log in to checkout"}</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                  <div className="space-y-1 border-t border-brand-border px-4 py-3">
                    <p className="flex items-center justify-center gap-1.5 text-xs text-brand-slate">
                      <ShieldCheck size={15} className="text-brand-green" />
                      Safe and secure payments · 100% genuine products
                    </p>
                    {!isLoggedIn && (
                      <p className="text-center text-xs text-brand-slate">Please log in to place your order. Your cart is saved.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Phones: floating checkout card above the bottom navigation */}
            <div className="h-32 lg:hidden" aria-hidden="true" />
            <div
              className="fixed inset-x-3 z-[44] rounded-2xl border border-brand-border bg-white/95 px-3.5 py-2.5 shadow-[0_10px_30px_rgba(31,26,23,0.18)] backdrop-blur-md lg:hidden"
              style={{ bottom: "calc(5.1rem + env(safe-area-inset-bottom))" }}
            >
              <div className="mx-auto flex max-w-xl items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold leading-tight text-brand-heading">₹{finalTotal}</p>
                  <button
                    type="button"
                    onClick={() => document.getElementById("cart-price-details")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                    className="text-xs font-semibold text-brand-primary"
                  >
                    View price details
                  </button>
                </div>
                <Link
                  href={isLoggedIn ? "/checkout" : "/login?redirect=/checkout"}
                  className="btn-primary inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg px-6 text-sm font-bold"
                >
                  <span>{isLoggedIn ? "Checkout" : "Log in to checkout"}</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </InnerPage>
  );
}
