/**
 * Clean Delivery & Convenience Fee Configuration for HM Agarbattis (Backend)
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

export interface ShippingConfig {
  enabled: boolean;
  standardFee: number;
  extendedFee: number;
  distanceThresholdKm: number;
  convenienceFeeRate: number;
  deliveryEstimateDays: string;
  deliveryDescription: string;
}

const roundInr = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

const PIN3_WITHIN_250KM_OF_COIMBATORE = new Set([
  // Tamil Nadu within ~250 km road distance of Coimbatore (641xxx)
  '641', '642', '643', '638', '639', '637', '636', '624', '625', '620', '621',
  // Kerala within ~250 km
  '678', '680', '682', '676', '673', '685', '686',
  // Southern Karnataka within ~250 km
  '570', '571',
]);

const CITIES_WITHIN_250KM = [
  'coimbatore', 'kovai', 'peelamedu', 'tiruppur', 'tirupur', 'pollachi', 'udumalpet',
  'valparai', 'mettupalayam', 'ooty', 'udhagamandalam', 'coonoor', 'nilgiris', 'gudalur',
  'erode', 'gobichettipalayam', 'bhavani', 'perundurai', 'sathyamangalam', 'dharapuram',
  'kangeyam', 'avinashi', 'palladam', 'karur', 'namakkal', 'tiruchengode',
  'rasipuram', 'salem', 'mettur', 'attur', 'dharmapuri', 'dindigul', 'palani',
  'kodaikanal', 'oddanchatram', 'theni', 'madurai', 'trichy', 'tiruchirappalli',
  'perambalur', 'ariyalur', 'palakkad', 'palghat', 'ottapalam', 'thrissur', 'trichur',
  'malappuram', 'manjeri', 'kozhikode', 'calicut', 'wayanad', 'kalpetta', 'kochi',
  'ernakulam', 'aluva', 'munnar', 'idukki', 'kottayam', 'mysuru', 'mysore',
  'chamarajanagar', 'gundlupet',
];

export function isOver250KmFromCoimbatore(address?: DeliveryAddressInput | null): boolean {
  if (!address) return false;
  const digits = String(address.pincode || '').replace(/\D/g, '');
  if (digits.length >= 3) {
    return !PIN3_WITHIN_250KM_OF_COIMBATORE.has(digits.slice(0, 3));
  }

  const city = String(address.city || '').trim().toLowerCase();
  if (city) {
    return !CITIES_WITHIN_250KM.some((name) => city.includes(name));
  }

  const state = String(address.state || '').trim().toLowerCase();
  if (state && state !== 'tamil nadu' && state !== 'kerala') {
    return true;
  }

  return false;
}

export const shippingConfig = {
  enabled: process.env.DELIVERY_FEE_ENABLED !== 'false',
  standardFee: 100,
  extendedFee: 130,
  distanceThresholdKm: 250,
  convenienceFeeRate: 0.015,
  deliveryEstimateDays: process.env.DELIVERY_ESTIMATE_DAYS || '3–5 business days',
  deliveryDescription: '₹100 within 250 km of Coimbatore · ₹130 above 250 km',

  calculate(subtotal: number, address?: DeliveryAddressInput | null): number {
    if (!this.enabled || subtotal <= 0) return 0;
    return isOver250KmFromCoimbatore(address) ? this.extendedFee : this.standardFee;
  },

  calculateConvenienceFee(discountedSubtotal: number): number {
    if (!this.enabled || discountedSubtotal <= 0) return 0;
    return roundInr(discountedSubtotal * this.convenienceFeeRate);
  },

  getPublicConfig(): ShippingConfig {
    return {
      enabled: this.enabled,
      standardFee: this.standardFee,
      extendedFee: this.extendedFee,
      distanceThresholdKm: this.distanceThresholdKm,
      convenienceFeeRate: this.convenienceFeeRate,
      deliveryEstimateDays: this.deliveryEstimateDays,
      deliveryDescription: this.deliveryDescription,
    };
  },
};
