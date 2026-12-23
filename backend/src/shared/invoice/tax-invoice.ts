/**
 * Indian GST Tax Invoice builder — the single source of truth for invoice numbers,
 * per-line taxable values and CGST/SGST/IGST splits. The same structure is sent to
 * the storefront (order.invoice), rendered in emails, and printed as the A4 invoice.
 *
 * Prices on HM Brand are GST-inclusive. Delivery and the convenience fee are billed
 * as part of a composite supply, so they carry the principal goods' rate and HSN.
 * The frontend mirror lives in src/lib/gst-invoice.ts — keep the maths identical.
 */

export const SELLER = {
  brandName: 'HM BRAND',
  legalName: process.env.SELLER_LEGAL_NAME || 'HM Agarbatti Works (M/s. Jayam Associates)',
  tagline: 'Discover the Divine Within',
  address: process.env.SELLER_ADDRESS || 'Peelamedu Main Rd, Sowri Palayam, Coimbatore, Tamil Nadu 641028, India',
  phone: process.env.SELLER_PHONE || '+91 63821 77441',
  email: process.env.SELLER_EMAIL || 'jayamassociatescoimbatore@gmail.com',
  website: 'hmagarbattis.com',
  gstin: process.env.SELLER_GSTIN || '33AAACJ1234F1Z5',
  stateName: 'Tamil Nadu',
  stateCode: '33',
  hsnCode: process.env.SELLER_HSN_CODE || '33074100',
  gstRatePercent: Number(process.env.SELLER_GST_RATE_PERCENT || 5),
};

export const GST_STATE_CODES: Record<string, string> = {
  'jammu and kashmir': '01', 'himachal pradesh': '02', punjab: '03', chandigarh: '04',
  uttarakhand: '05', haryana: '06', delhi: '07', rajasthan: '08', 'uttar pradesh': '09',
  bihar: '10', sikkim: '11', 'arunachal pradesh': '12', nagaland: '13', manipur: '14',
  mizoram: '15', tripura: '16', meghalaya: '17', assam: '18', 'west bengal': '19',
  jharkhand: '20', odisha: '21', chhattisgarh: '22', 'madhya pradesh': '23', gujarat: '24',
  'dadra and nagar haveli and daman and diu': '26', maharashtra: '27', karnataka: '29',
  goa: '30', lakshadweep: '31', kerala: '32', 'tamil nadu': '33', puducherry: '34',
  'andaman and nicobar islands': '35', telangana: '36', 'andhra pradesh': '37', ladakh: '38',
};

export interface OrderCharges {
  deliveryFee: number;
  deliveryZone?: string;
  convenienceFee: number;
  convenienceFeeRate?: number;
  extraCharges?: Array<{ label: string; amount: number }>;
  couponCode?: string | null;
}

export interface TaxInvoiceRow {
  sn: number;
  kind: 'goods' | 'charge';
  description: string;
  sku?: string;
  hsnSac: string;
  qty: number;
  unit: string;
  rate: number;
  grossAmount: number;
  discount: number;
  taxableValue: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface TaxInvoice {
  invoiceNumber: string;
  invoiceDate: string;
  orderNumber: string;
  seller: typeof SELLER;
  buyer: {
    name: string;
    phone: string;
    email: string;
    addressLine: string;
    cityLine: string;
    state: string;
    stateCode: string;
  };
  placeOfSupply: string;
  isIntraState: boolean;
  pricesIncludeGst: true;
  rows: TaxInvoiceRow[];
  hsnSummary: Array<{ hsnSac: string; taxableValue: number; gstRate: number; cgst: number; sgst: number; igst: number; totalTax: number }>;
  totals: {
    itemsGross: number;
    discount: number;
    itemsNet: number;
    deliveryFee: number;
    convenienceFee: number;
    otherCharges: number;
    taxableValue: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalTax: number;
    roundOff: number;
    grandTotal: number;
  };
  amountInWords: string;
  taxInWords: string;
  couponCode?: string | null;
  deliveryZone?: string;
  payment: {
    method: string;
    status: string;
    statusLabel: string;
    razorpayPaymentId?: string | null;
    razorpayOrderId?: string | null;
  };
}

const round2 = (n: number): number => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export function numberToIndianWords(num: number): string {
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const words = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return `${ones[n]} `;
    if (n < 100) return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''} `;
    if (n < 1000) return `${ones[Math.floor(n / 100)]} Hundred ${words(n % 100)}`;
    if (n < 100000) return `${words(Math.floor(n / 1000))}Thousand ${words(n % 1000)}`;
    if (n < 10000000) return `${words(Math.floor(n / 100000))}Lakh ${words(n % 100000)}`;
    return `${words(Math.floor(n / 10000000))}Crore ${words(n % 10000000)}`;
  };
  const rupees = Math.floor(Math.abs(num));
  const paise = Math.round((Math.abs(num) - rupees) * 100);
  const rupeeText = rupees === 0 ? 'Zero' : words(rupees).trim();
  const paiseText = paise > 0 ? ` and ${words(paise).trim()} Paise` : '';
  return `Indian Rupees ${rupeeText}${paiseText} Only`.replace(/\s+/g, ' ');
}

export function parseAddress(raw: unknown): Record<string, any> {
  if (!raw) return {};
  if (typeof raw === 'object') return raw as Record<string, any>;
  try {
    return JSON.parse(String(raw));
  } catch {
    return { street: String(raw) };
  }
}

/** Reads the stored charge breakdown, falling back to legacy orders where all fees sat in shippingCost. */
export function readOrderCharges(order: { shippingCost?: any; shippingAddress?: any; discountAmount?: any }): OrderCharges {
  const addr = parseAddress(order.shippingAddress);
  const stored = addr.charges;
  if (stored && typeof stored === 'object') {
    return {
      deliveryFee: round2(Number(stored.deliveryFee) || 0),
      deliveryZone: stored.deliveryZone,
      convenienceFee: round2(Number(stored.convenienceFee) || 0),
      convenienceFeeRate: stored.convenienceFeeRate,
      extraCharges: Array.isArray(stored.extraCharges) ? stored.extraCharges : [],
      couponCode: stored.couponCode || null,
    };
  }
  return { deliveryFee: round2(Number(order.shippingCost) || 0), convenienceFee: 0, extraCharges: [] };
}

/** Back-calculates tax from a GST-inclusive amount. CGST and SGST are always equal; any paisa of rounding sits in the taxable value. */
function splitTax(total: number, rate: number, intra: boolean) {
  const tax = round2(total - total / (1 + rate / 100));
  if (intra) {
    const half = round2(tax / 2);
    return { taxableValue: round2(total - half * 2), cgst: half, sgst: half, igst: 0 };
  }
  return { taxableValue: round2(total - tax), cgst: 0, sgst: 0, igst: tax };
}

export function buildTaxInvoice(order: any): TaxInvoice {
  const addr = parseAddress(order.shippingAddress);
  const charges = readOrderCharges(order);
  const rate = SELLER.gstRatePercent;

  const stateName = String(addr.state || SELLER.stateName).trim();
  const stateCode = GST_STATE_CODES[stateName.toLowerCase()] || '';
  const isIntraState = stateName.toLowerCase() === SELLER.stateName.toLowerCase();

  const items: any[] = order.items || [];
  const itemsGross = round2(items.reduce((s, it) => s + Number(it.totalPrice || 0), 0)) || round2(Number(order.subtotal) || 0);
  const discount = round2(Math.min(itemsGross, Number(order.discountAmount) || 0));

  const rows: TaxInvoiceRow[] = [];
  let discountLeft = discount;
  items.forEach((it, idx) => {
    const qty = Math.max(1, Number(it.quantity) || 1);
    const gross = round2(Number(it.totalPrice || 0));
    const isLast = idx === items.length - 1;
    const lineDiscount = isLast ? round2(discountLeft) : round2(itemsGross > 0 ? (discount * gross) / itemsGross : 0);
    discountLeft = round2(discountLeft - lineDiscount);
    const total = round2(gross - lineDiscount);
    rows.push({
      sn: idx + 1,
      kind: 'goods',
      description: it.productNameSnapshot || it.name || 'Handcrafted Agarbatti',
      sku: it.skuSnapshot || undefined,
      hsnSac: SELLER.hsnCode,
      qty,
      unit: 'Nos',
      rate: round2(Number(it.unitPriceSnapshot ?? it.unitPrice ?? gross / qty)),
      grossAmount: gross,
      discount: lineDiscount,
      gstRate: rate,
      total,
      ...splitTax(total, rate, isIntraState),
    });
  });

  const chargeLines: Array<{ label: string; amount: number }> = [
    ...(charges.deliveryFee > 0
      ? [{ label: `Delivery charges${charges.deliveryZone ? ` (${charges.deliveryZone})` : ''}`, amount: charges.deliveryFee }]
      : []),
    ...(charges.convenienceFee > 0
      ? [{ label: `Convenience fee (${round2((charges.convenienceFeeRate ?? 0.025) * 100)}%)`, amount: charges.convenienceFee }]
      : []),
    ...(charges.extraCharges || []).map((c) => ({ label: c.label, amount: round2(Number(c.amount) || 0) })),
  ];
  chargeLines.forEach((c) => {
    rows.push({
      sn: rows.length + 1,
      kind: 'charge',
      description: c.label,
      hsnSac: SELLER.hsnCode,
      qty: 1,
      unit: 'Service',
      rate: c.amount,
      grossAmount: c.amount,
      discount: 0,
      gstRate: rate,
      total: c.amount,
      ...splitTax(c.amount, rate, isIntraState),
    });
  });

  const sum = (key: keyof TaxInvoiceRow) => round2(rows.reduce((s, r) => s + Number(r[key] || 0), 0));
  const rowsTotal = sum('total');
  const grandTotal = round2(Number(order.totalAmount ?? rowsTotal));
  const roundOff = round2(grandTotal - rowsTotal);
  const cgst = sum('cgst');
  const sgst = sum('sgst');
  const igst = sum('igst');
  const totalTax = round2(cgst + sgst + igst);

  const hsnMap = new Map<string, TaxInvoice['hsnSummary'][number]>();
  rows.forEach((r) => {
    const key = `${r.hsnSac}@${r.gstRate}`;
    const cur = hsnMap.get(key) || { hsnSac: r.hsnSac, gstRate: r.gstRate, taxableValue: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 };
    cur.taxableValue = round2(cur.taxableValue + r.taxableValue);
    cur.cgst = round2(cur.cgst + r.cgst);
    cur.sgst = round2(cur.sgst + r.sgst);
    cur.igst = round2(cur.igst + r.igst);
    cur.totalTax = round2(cur.cgst + cur.sgst + cur.igst);
    hsnMap.set(key, cur);
  });

  const orderNumber = String(order.orderNumber || order.id || '');
  const street = addr.addressLine1
    ? `${addr.addressLine1}${addr.addressLine2 ? `, ${addr.addressLine2}` : ''}`
    : addr.street || addr.address || '';
  const paymentStatus = String(order.paymentStatus || 'PENDING').toUpperCase();
  const paymentMethod = String(order.paymentMethod || 'RAZORPAY').toUpperCase();

  return {
    invoiceNumber: `INV-${orderNumber.replace(/^HM-/, '')}`,
    invoiceDate: new Date(order.createdAt || Date.now()).toISOString(),
    orderNumber,
    seller: SELLER,
    buyer: {
      name: addr.recipientName || addr.fullName || addr.name || order.customerEmail || 'Valued Customer',
      phone: order.customerPhone || addr.phone || '',
      email: order.customerEmail || addr.email || '',
      addressLine: street,
      cityLine: [addr.city, stateName, addr.postalCode || addr.pincode].filter(Boolean).join(', '),
      state: stateName,
      stateCode,
    },
    placeOfSupply: stateCode ? `${stateName} (${stateCode})` : stateName,
    isIntraState,
    pricesIncludeGst: true,
    rows,
    hsnSummary: Array.from(hsnMap.values()),
    totals: {
      itemsGross,
      discount,
      itemsNet: round2(itemsGross - discount),
      deliveryFee: charges.deliveryFee,
      convenienceFee: charges.convenienceFee,
      otherCharges: round2((charges.extraCharges || []).reduce((s, c) => s + (Number(c.amount) || 0), 0)),
      taxableValue: sum('taxableValue'),
      cgst,
      sgst,
      igst,
      totalTax,
      roundOff,
      grandTotal,
    },
    amountInWords: numberToIndianWords(grandTotal),
    taxInWords: numberToIndianWords(totalTax),
    couponCode: charges.couponCode,
    deliveryZone: charges.deliveryZone,
    payment: {
      method: paymentMethod === 'RAZORPAY' ? 'Online (Razorpay)' : paymentMethod === 'COD' ? 'Cash on Delivery' : paymentMethod,
      status: paymentStatus,
      statusLabel:
        paymentStatus === 'COMPLETED' ? 'Paid' : paymentStatus === 'FAILED' ? 'Payment failed' : paymentStatus === 'REFUNDED' ? 'Refunded' : 'Payment pending',
      razorpayPaymentId: order.razorpayPaymentId || null,
      razorpayOrderId: order.razorpayOrderId || null,
    },
  };
}

/** Adds the computed `invoice` to an order payload sent to the storefront. */
export function withInvoice<T extends Record<string, any>>(order: T | null | undefined): (T & { invoice: TaxInvoice }) | null {
  if (!order) return null;
  return { ...order, invoice: buildTaxInvoice(order) };
}
