"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag, Sparkles, ShieldCheck, Tag } from "lucide-react";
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Products List (Left) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Clean Delivery & Convenience Fee Note */}
              <div className="surface-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-brown">
                  <Sparkles size={16} className="text-brand-saffron-dark shrink-0" />
                  <span>
                    {isDemoOnlyOrder
                      ? "Demo product order · delivery and convenience fee waived"
                      : `Delivery: ₹${SHIPPING_CONFIG.standardFee} (within 250 km of Coimbatore) · ₹${SHIPPING_CONFIG.extendedFee} (above 250 km)`}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-brand-charcoal/70">
                  {isDemoOnlyOrder ? "No delivery or convenience fee" : `+ ${SHIPPING_CONFIG.convenienceFeePercentLabel} convenience fee`}
                </span>
              </div>

              {/* Items Table */}
              <div className="surface-card overflow-hidden divide-y divide-brand-border">
                {lines.map((line) => (
                  <div
                    key={line.product.slug}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-white rounded-xl border border-brand-border flex items-center justify-center overflow-hidden shrink-0 shadow-2xs p-1">
                        {line.product.image ? (
                          <Image
                            src={line.product.image}
                            alt={line.product.name}
                            fill
                            sizes="96px"
                            className="object-contain"
                          />
                        ) : (
                          <SacredDiyaSvg className="h-9 w-9" />
                        )}
                      </div>
                      <div>
                        <span className="text-ui-10 font-bold text-brand-saffron-dark uppercase tracking-wider">
                          {line.product.category}
                        </span>
                        <h3 className="font-brand text-sm sm:text-base text-brand-heading font-bold">
                          <Link href={`/product/${line.product.slug}`} className="hover:text-brand-saffron-dark">
                            {line.product.name}
                          </Link>
                        </h3>
                        <p className="text-xs text-brand-charcoal/60">
                          {line.product.quantity}
                          {line.product.bundleQuantity && line.product.bundleQuantity > 1
                            ? ` (${line.qty * line.product.bundleQuantity} boxes in ${line.qty} ${line.qty === 1 ? "bundle" : "bundles"})`
                            : ""}
                        </p>
                        <p className="text-sm font-bold text-brand-danger mt-1">
                          ₹{line.product.price}{" "}
                          <span className="text-xs font-normal text-brand-charcoal/50">
                            {line.product.bundleQuantity && line.product.bundleQuantity > 1
                              ? `per ${line.product.bundleQuantity}-box bundle`
                              : "each"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 sm:justify-end sm:gap-6 sm:pt-0">
                      {/* Quantity Selector */}
                      <div className="flex items-center rounded-lg bg-white overflow-hidden ring-1 ring-stone-200">
                        <button
                          onClick={() => setQty(line.product.slug, line.qty - 1)}
                          className="p-2 text-brand-brown hover:bg-brand-turmeric/30"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 text-xs font-bold text-brand-charcoal">{line.qty}</span>
                        <button
                          onClick={() => setQty(line.product.slug, line.qty + 1)}
                          className="p-2 text-brand-brown hover:bg-brand-turmeric/30"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Line Item Total */}
                      <div className="min-w-[55px] text-right sm:min-w-[70px]">
                        <span className="text-sm font-bold text-brand-brown">
                          ₹{line.product.price * line.qty}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => remove(line.product.slug)}
                        className="text-brand-brown/50 hover:text-brand-danger p-1.5 transition"
                        aria-label="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions below cart table */}
              <div className="flex items-center justify-between gap-2 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap text-xs font-bold uppercase tracking-wide text-brand-brown hover:text-brand-saffron-dark"
                >
                  ← Continue Shopping
                </Link>
                <button
                  onClick={clear}
                  className="whitespace-nowrap text-xs font-semibold text-brand-danger hover:underline"
                >
                  Clear cart
                </button>
              </div>
            </div>

            {/* Order Summary Box (Right) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="surface-card space-y-5 p-6 lg:sticky lg:top-24">
                <h3 className="font-brand text-lg text-brand-heading font-bold uppercase tracking-wider border-b border-brand-gold/30 pb-3">
                  Order Summary
                </h3>

                {/* Coupon Code Section */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-brown uppercase tracking-wider block">
                    Have a Coupon Code?
                  </label>

                  {/* Available Item Coupons */}
                  {cartCouponCodes.length > 0 && !appliedCoupon && (
                    <div className="rounded-lg bg-brand-turmeric/20 p-2.5 text-xs">
                      <p className="text-ui-11 font-bold text-brand-brown mb-1.5 flex items-center gap-1">
                        <Tag size={12} className="text-brand-saffron-dark" /> Works on items in your cart:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {cartCouponCodes.map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => handleApplyCoupon(undefined, code)}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-2 py-1 text-xs font-bold text-white hover:bg-brand-saffron-dark transition"
                          >
                            <span>Use &apos;{code}&apos;</span>
                            <span className="text-ui-10 text-brand-green font-extrabold group-hover:text-white">Apply</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Applied Coupon Info Box */}
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-lg bg-brand-positive-soft px-3 py-2 text-xs">
                      <div className="flex items-center gap-1.5 text-brand-positive-dark">
                        <Tag size={14} className="text-brand-positive-dark" />
                        <span>Coupon <strong>{appliedCoupon.code}</strong> applied (-₹{couponDiscount})</span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-ui-11 font-bold text-brand-primary hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={(e) => handleApplyCoupon(e)} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter coupon (e.g. 1)"
                        className="flex-1 text-xs bg-white rounded-btn px-3.5 py-2.5 text-brand-ink uppercase border border-brand-border outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                      />
                      <button
                        type="submit"
                        disabled={couponLoading}
                        className="btn-secondary px-4 py-2 text-xs font-semibold rounded-btn uppercase tracking-wider disabled:opacity-50"
                      >
                        {couponLoading ? "..." : "Apply"}
                      </button>
                    </form>
                  )}

                  {couponError && (
                    <p className="text-ui-11 font-bold text-brand-primary">{couponError}</p>
                  )}
                </div>

                {/* Calculation Rows */}
                <div className="space-y-3 pt-4 border-t border-brand-gold/30 text-xs font-medium">
                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/70">Items Subtotal ({totalItems})</span>
                    <span className="font-bold text-brand-brown">₹{subtotal}</span>
                  </div>

                  {appliedCoupon && couponDiscount > 0 && (
                    <div className="flex justify-between text-brand-green font-bold">
                      <span className="flex items-center gap-1">
                        <Tag size={12} /> Coupon Discount ({appliedCoupon.code})
                      </span>
                      <span>-₹{couponDiscount}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/70">Delivery (default ≤250 km)</span>
                    <span className="font-bold text-brand-brown">₹{shippingFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/70">Convenience Fee (2.5%)</span>
                    <span className="font-bold text-brand-brown">₹{convenienceFee}</span>
                  </div>
                  <p className="text-[11px] text-brand-charcoal/60">
                    Above 250 km from Coimbatore: ₹{SHIPPING_CONFIG.extendedFee} (calculated at checkout from PIN code).
                  </p>

                  <div className="flex justify-between items-baseline pt-4 border-t border-brand-brown/30 text-base font-bold">
                    <span className="font-display text-xl text-brand-brown">Total Amount</span>
                    <span className="text-2xl text-brand-saffron-dark">₹{finalTotal}</span>
                  </div>
                </div>

                {/* Checkout CTA (login required to order) */}
                <Link
                  href={isLoggedIn ? "/checkout" : "/login?redirect=/checkout"}
                  className="btn-primary min-h-12 w-full gap-2 text-xs uppercase tracking-wider"
                >
                  <span>{isLoggedIn ? "Proceed to Checkout" : "Login to Checkout"}</span>
                  <ArrowRight size={15} />
                </Link>
                {!isLoggedIn && (
                  <p className="text-center text-[11px] font-medium text-brand-charcoal/70">
                    Please sign in to place your order. Your cart items will be saved.
                  </p>
                )}

                <div className="pt-2 text-center">
                  <span className="text-ui-11 text-brand-charcoal/60 flex items-center justify-center gap-1.5 font-sans">
                    <ShieldCheck size={14} className="text-brand-green" />
                    <span>Secure checkout</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </InnerPage>
  );
}
