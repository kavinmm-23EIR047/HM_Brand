/**
 * Clean Delivery & Convenience Fee Configuration for HM Agarbattis (Frontend)
 *
 * Rules:
 *  - Default delivery charge (within 250 km of Coimbatore): ₹100
 *  - Extended delivery charge (above 250 km from Coimbatore): ₹130
 *  - Convenience fee: 2.5% of the discounted order subtotal
 *  - Distance zone is driven directly by the selected State + District dropdown (with PIN code fallback).
 */

import { DISTRICTS_WITHIN_250KM_OF_COIMBATORE } from "./india-districts";

export interface DeliveryAddressInput {
  pincode?: string | null;
  city?: string | null; // Stores selected District
  state?: string | null;
}

export interface OrderChargesBreakdown {
  subtotal: number;
  discount: number;
  discountedSubtotal: number;
  deliveryFee: number;
  deliveryZoneLabel: string;
  isOver250Km: boolean;
  convenienceFeeRate: number;
  convenienceFee: number;
  totalAmount: number;
}

const roundInr = (value: number): number => Math.round(value);

const PIN3_WITHIN_250KM_OF_COIMBATORE = new Set([
  "641", "642", "643", "638", "639", "637", "636", "624", "625", "620", "621",
  "678", "680", "682", "676", "673", "685", "686",
  "570", "571",
]);

/**
 * Determines whether the shipping destination is more than 250 km from Coimbatore.
 * Prioritizes exact selected District dropdown so changing District immediately updates delivery fee.
 */
export function isOver250KmFromCoimbatore(address?: DeliveryAddressInput | null): boolean {
  if (!address) return false;

  const district = String(address.city || "").trim().toLowerCase();
  if (district) {
    return !DISTRICTS_WITHIN_250KM_OF_COIMBATORE.has(district);
  }

  const digits = String(address.pincode || "").replace(/\D/g, "");
  if (digits.length >= 3) {
    return !PIN3_WITHIN_250KM_OF_COIMBATORE.has(digits.slice(0, 3));
  }

  const state = String(address.state || "").trim().toLowerCase();
  if (state && state !== "tamil nadu" && state !== "kerala") {
    return true;
  }

  return false;
}

export const SHIPPING_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_DELIVERY_FEE_ENABLED !== "false",
  standardFee: 100,
  extendedFee: 130,
  distanceThresholdKm: 250,
  convenienceFeeRate: 0.025,
  convenienceFeePercentLabel: "2.5%",
  deliveryTimeText: process.env.NEXT_PUBLIC_DELIVERY_ESTIMATE || "3–5 business days",
  deliveryDescription: "₹100 within 250 km of Coimbatore · ₹130 above 250 km.",
  freeDeliveryThreshold: 0,

  calculate(subtotal: number, address?: DeliveryAddressInput | null): number {
    if (!this.enabled || subtotal <= 0) return 0;
    return isOver250KmFromCoimbatore(address) ? this.extendedFee : this.standardFee;
  },

  calculateConvenienceFee(discountedSubtotal: number): number {
    if (!this.enabled || discountedSubtotal <= 0) return 0;
    return roundInr(discountedSubtotal * this.convenienceFeeRate);
  },

  getBreakdown(
    subtotal: number,
    discount = 0,
    address?: DeliveryAddressInput | null,
    feesExempt = false
  ): OrderChargesBreakdown {
    const cleanSubtotal = roundInr(Math.max(0, subtotal));
    const cleanDiscount = roundInr(Math.min(cleanSubtotal, Math.max(0, discount)));
    const discountedSubtotal = roundInr(Math.max(0, cleanSubtotal - cleanDiscount));
    const over250 = isOver250KmFromCoimbatore(address);
    const deliveryFee = feesExempt ? 0 : this.calculate(discountedSubtotal, address);
    const convenienceFee = feesExempt ? 0 : this.calculateConvenienceFee(discountedSubtotal);
    const hasDestination = Boolean(
      (address?.city && address.city.trim()) ||
      (address?.pincode && address.pincode.replace(/\D/g, "").length >= 3)
    );
    const deliveryZoneLabel = feesExempt
      ? "Demo product order — delivery and convenience fee waived"
      : !hasDestination
      ? "Within 250 km of Coimbatore (default)"
      : over250
        ? "Above 250 km from Coimbatore"
        : "Within 250 km of Coimbatore";

    return {
      subtotal: cleanSubtotal,
      discount: cleanDiscount,
      discountedSubtotal,
      deliveryFee,
      deliveryZoneLabel,
      isOver250Km: over250,
      convenienceFeeRate: this.convenienceFeeRate,
      convenienceFee,
      totalAmount: roundInr(discountedSubtotal + deliveryFee + convenienceFee),
    };
  },

  getLabel(subtotal: number, address?: DeliveryAddressInput | null): string {
    const fee = this.calculate(subtotal, address);
    return fee === 0 ? "₹0" : `₹${fee}`;
  },
};
