/**
 * Clean Delivery & Convenience Fee Configuration for HM Agarbattis (Frontend)
 *
 * Rules:
 *  - Default delivery charge (within 250 km of Coimbatore): ₹100
 *  - Extended delivery charge (above 250 km from Coimbatore): ₹130
 *  - Convenience fee: 1.5% of the discounted order subtotal
 */

export interface DeliveryAddressInput {
  pincode?: string | null;
  city?: string | null;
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

const roundInr = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * 3-digit Indian PIN code prefixes located roughly within 250 km road distance of Coimbatore (641xxx).
 */
const PIN3_WITHIN_250KM_OF_COIMBATORE = new Set([
  // Tamil Nadu (Coimbatore, Tiruppur, Pollachi, Nilgiris, Erode, Karur, Namakkal, Salem, Dindigul, Madurai, Theni, Trichy, Perambalur, Ariyalur, Dharmapuri)
  "641", "642", "643", "638", "639", "637", "636", "624", "625", "620", "621",
  // Kerala (Palakkad, Thrissur, Ernakulam/Kochi, Malappuram, Kozhikode, Wayanad, Idukki, Kottayam)
  "678", "680", "682", "676", "673", "685", "686",
  // Southern Karnataka (Mysuru, Chamarajanagar)
  "570", "571",
]);

/**
 * City keywords reliably within 250 km of Coimbatore (fallback when pincode isn't entered yet).
 */
const CITIES_WITHIN_250KM = [
  "coimbatore", "kovai", "peelamedu", "tiruppur", "tirupur", "pollachi", "udumalpet",
  "valparai", "mettupalayam", "ooty", "udhagamandalam", "coonoor", "nilgiris", "gudalur",
  "erode", "gobichettipalayam", "bhavani", "perundurai", "sathyamangalam", "dharapuram",
  "kangeyam", "avinas", "avinashi", "palladam", "karur", "namakkal", "tiruchengode",
  "rasipuram", "salem", "mettur", "attur", "dharmapuri", "dindigul", "palani",
  "kodaikanal", "oddanchatram", "theni", "madurai", "trichy", "tiruchirappalli",
  "perambalur", "ariyalur", "palakkad", "palghat", "ottapalam", "thrissur", "trichur",
  "malappuram", "manjeri", "kozhikode", "calicut", "wayanad", "kalpetta", "kochi",
  "ernakulam", "aluva", "munnar", "idukki", "kottayam", "mysuru", "mysore",
  "chamarajanagar", "gundlupet",
];

/**
 * Determines whether the shipping destination is more than 250 km from Coimbatore.
 * When no destination details are provided yet, defaults to `false` (default ₹100 rate).
 */
export function isOver250KmFromCoimbatore(address?: DeliveryAddressInput | null): boolean {
  if (!address) return false;
  const digits = String(address.pincode || "").replace(/\D/g, "");
  if (digits.length >= 3) {
    return !PIN3_WITHIN_250KM_OF_COIMBATORE.has(digits.slice(0, 3));
  }

  const city = String(address.city || "").trim().toLowerCase();
  if (city) {
    return !CITIES_WITHIN_250KM.some((name) => city.includes(name));
  }

  const state = String(address.state || "").trim().toLowerCase();
  if (state && state !== "tamil nadu" && state !== "kerala") {
    return true;
  }

  return false;
}

export const SHIPPING_CONFIG = {
  // Whether delivery & convenience charges are enabled
  enabled: process.env.NEXT_PUBLIC_DELIVERY_FEE_ENABLED !== "false",

  // Default delivery fee (<= 250 km from Coimbatore)
  standardFee: 100,

  // Extended delivery fee (> 250 km from Coimbatore)
  extendedFee: 130,

  // Distance threshold from Coimbatore in kilometres
  distanceThresholdKm: 250,

  // Convenience fee percentage (1.5% = 0.015)
  convenienceFeeRate: 0.015,
  convenienceFeePercentLabel: "1.5%",

  // Delivery timeframe description
  deliveryTimeText: process.env.NEXT_PUBLIC_DELIVERY_ESTIMATE || "3–5 business days",
  deliveryDescription: "₹100 within 250 km of Coimbatore · ₹130 above 250 km.",

  // Legacy property kept for compatibility with any free-delivery progress references (0 = disabled)
  freeDeliveryThreshold: 0,

  /**
   * Calculates delivery fee based on distance from Coimbatore (₹100 default, ₹130 above 250 km).
   */
  calculate(subtotal: number, address?: DeliveryAddressInput | null): number {
    if (!this.enabled || subtotal <= 0) return 0;
    return isOver250KmFromCoimbatore(address) ? this.extendedFee : this.standardFee;
  },

  /**
   * Calculates the 1.5% convenience fee on the discounted subtotal.
   */
  calculateConvenienceFee(discountedSubtotal: number): number {
    if (!this.enabled || discountedSubtotal <= 0) return 0;
    return roundInr(discountedSubtotal * this.convenienceFeeRate);
  },

  /**
   * Full calibrated order pricing breakdown matching backend validation.
   */
  getBreakdown(
    subtotal: number,
    discount = 0,
    address?: DeliveryAddressInput | null
  ): OrderChargesBreakdown {
    const cleanSubtotal = roundInr(Math.max(0, subtotal));
    const cleanDiscount = roundInr(Math.min(cleanSubtotal, Math.max(0, discount)));
    const discountedSubtotal = roundInr(Math.max(0, cleanSubtotal - cleanDiscount));
    const over250 = isOver250KmFromCoimbatore(address);
    const deliveryFee = this.calculate(discountedSubtotal, address);
    const convenienceFee = this.calculateConvenienceFee(discountedSubtotal);
    const hasDestination = Boolean(
      (address?.pincode && address.pincode.replace(/\D/g, "").length >= 3) ||
      (address?.city && address.city.trim())
    );
    const deliveryZoneLabel = !hasDestination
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
