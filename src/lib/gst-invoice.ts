"use client";

/**
 * Indian GST Tax Invoice — preview, print and A4 PDF.
 *
 * The backend builds the authoritative invoice (backend/src/shared/invoice/tax-invoice.ts)
 * and returns it as `order.invoice`. When it is present we render exactly those numbers.
 * The local builder below mirrors the same maths only for orders that arrive without it
 * (older saved confirmations) — keep the two in step.
 */

import { CONTACT_ADDRESS, CONTACT_PHONE_DISPLAY } from "@/lib/contact-info";

export interface InvoiceOrderItem {
  id?: string;
  productNameSnapshot?: string;
  name?: string;
  quantity: number;
  unitPriceSnapshot?: number;
  unitPrice?: number;
  totalPrice: number;
  skuSnapshot?: string;
}

export interface InvoiceOrder {
  id: string;
  orderNumber: string;
  createdAt: string | Date;
  totalAmount: number;
  subtotal: number;
  discountAmount?: number;
  shippingCost?: number;
  paymentMethod: string;
  paymentStatus: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress: any;
  items: InvoiceOrderItem[];
  invoice?: TaxInvoice | null;
}

export interface TaxInvoiceRow {
  sn: number;
  kind: "goods" | "charge";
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
  seller: typeof SELLER_INFO;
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

export const SELLER_INFO = {
  brandName: "HM BRAND",
  legalName: "HM Agarbatti Works (M/s. Jayam Associates)",
  tagline: "Discover the Divine Within",
  address: CONTACT_ADDRESS,
  phone: CONTACT_PHONE_DISPLAY,
  email: "jayamassociatescoimbatore@gmail.com",
  website: "hmagarbattis.com",
  gstin: process.env.NEXT_PUBLIC_SELLER_GSTIN || "33AAACJ1234F1Z5",
  stateName: "Tamil Nadu",
  stateCode: "33",
  hsnCode: "33074100",
  gstRatePercent: 5,
};

const GST_STATE_CODES: Record<string, string> = {
  "jammu and kashmir": "01", "himachal pradesh": "02", punjab: "03", chandigarh: "04",
  uttarakhand: "05", haryana: "06", delhi: "07", rajasthan: "08", "uttar pradesh": "09",
  bihar: "10", sikkim: "11", "arunachal pradesh": "12", nagaland: "13", manipur: "14",
  mizoram: "15", tripura: "16", meghalaya: "17", assam: "18", "west bengal": "19",
  jharkhand: "20", odisha: "21", chhattisgarh: "22", "madhya pradesh": "23", gujarat: "24",
  "dadra and nagar haveli and daman and diu": "26", maharashtra: "27", karnataka: "29",
  goa: "30", lakshadweep: "31", kerala: "32", "tamil nadu": "33", puducherry: "34",
  "andaman and nicobar islands": "35", telangana: "36", "andhra pradesh": "37", ladakh: "38",
};

const round2 = (n: number): number => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

/** ₹1,234.50 — Indian digit grouping, always two decimals (invoice style). */
export function formatInr(amount: number): string {
  return `₹${round2(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function numberToIndianWords(num: number): string {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const words = (n: number): string => {
    if (n === 0) return "";
    if (n < 20) return `${ones[n]} `;
    if (n < 100) return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""} `;
    if (n < 1000) return `${ones[Math.floor(n / 100)]} Hundred ${words(n % 100)}`;
    if (n < 100000) return `${words(Math.floor(n / 1000))}Thousand ${words(n % 1000)}`;
    if (n < 10000000) return `${words(Math.floor(n / 100000))}Lakh ${words(n % 100000)}`;
    return `${words(Math.floor(n / 10000000))}Crore ${words(n % 10000000)}`;
  };
  const rupees = Math.floor(Math.abs(num));
  const paise = Math.round((Math.abs(num) - rupees) * 100);
  const rupeeText = rupees === 0 ? "Zero" : words(rupees).trim();
  const paiseText = paise > 0 ? ` and ${words(paise).trim()} Paise` : "";
  return `Indian Rupees ${rupeeText}${paiseText} Only`.replace(/\s+/g, " ");
}

function parseAddress(raw: unknown): Record<string, any> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Record<string, any>;
  try {
    return JSON.parse(String(raw));
  } catch {
    return { street: String(raw) };
  }
}

/** Confirmed order (checkout success screen) → invoice input. */
export function toInvoiceOrder(confirmed: {
  id: string;
  orderNumber?: string;
  date?: string;
  createdAt?: string;
  items?: Array<{
    product: { name: string; slug: string; price: number; quantity?: string };
    qty: number;
  }>;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  shippingCost?: number;
  deliveryFee?: number;
  convenienceFee?: number;
  total: number;
  customer?: Record<string, any>;
  paymentStatus?: string;
  paymentMethod?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  invoice?: TaxInvoice | null;
}): InvoiceOrder {
  const items: InvoiceOrderItem[] = (confirmed.items || []).map((line) => ({
    name: line.product.name,
    quantity: line.qty,
    unitPrice: line.product.price,
    totalPrice: round2(line.product.price * line.qty),
  }));
  const customer = confirmed.customer || {};
  const hasSplit = confirmed.deliveryFee !== undefined || confirmed.convenienceFee !== undefined;

  return {
    id: confirmed.id,
    orderNumber: confirmed.orderNumber || confirmed.id,
    createdAt: confirmed.createdAt || new Date().toISOString(),
    totalAmount: confirmed.total,
    subtotal: confirmed.subtotal ?? round2(items.reduce((s, i) => s + i.totalPrice, 0)),
    discountAmount: confirmed.discountAmount || 0,
    shippingCost: confirmed.shippingCost || 0,
    paymentMethod: confirmed.paymentMethod || "RAZORPAY",
    paymentStatus: confirmed.paymentStatus || "COMPLETED",
    razorpayPaymentId: confirmed.razorpayPaymentId,
    razorpayOrderId: confirmed.razorpayOrderId,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    shippingAddress: {
      recipientName: customer.fullName || customer.recipientName,
      street: customer.address || customer.street,
      city: customer.city,
      state: customer.state,
      postalCode: customer.pincode || customer.postalCode,
      ...(hasSplit
        ? {
            charges: {
              deliveryFee: confirmed.deliveryFee || 0,
              convenienceFee: confirmed.convenienceFee || 0,
              couponCode: confirmed.couponCode || null,
            },
          }
        : {}),
    },
    items,
    invoice: confirmed.invoice || null,
  };
}

/** Mirrors the backend: CGST and SGST are always equal; any paisa of rounding sits in the taxable value. */
function splitTax(total: number, rate: number, intra: boolean) {
  const tax = round2(total - total / (1 + rate / 100));
  if (intra) {
    const half = round2(tax / 2);
    return { taxableValue: round2(total - half * 2), cgst: half, sgst: half, igst: 0 };
  }
  return { taxableValue: round2(total - tax), cgst: 0, sgst: 0, igst: tax };
}

/** Local mirror of the backend builder, used only when the order has no server invoice. */
function buildLocalTaxInvoice(order: InvoiceOrder): TaxInvoice {
  const addr = parseAddress(order.shippingAddress);
  const stored = addr.charges && typeof addr.charges === "object" ? addr.charges : null;
  const deliveryFee = round2(stored ? Number(stored.deliveryFee) || 0 : Number(order.shippingCost) || 0);
  const convenienceFee = round2(stored ? Number(stored.convenienceFee) || 0 : 0);
  const rate = SELLER_INFO.gstRatePercent;

  const stateName = String(addr.state || SELLER_INFO.stateName).trim();
  const stateCode = GST_STATE_CODES[stateName.toLowerCase()] || "";
  const intra = stateName.toLowerCase() === SELLER_INFO.stateName.toLowerCase();

  const items = order.items || [];
  const itemsGross = round2(items.reduce((s, it) => s + Number(it.totalPrice || 0), 0)) || round2(Number(order.subtotal) || 0);
  const discount = round2(Math.min(itemsGross, Number(order.discountAmount) || 0));

  const rows: TaxInvoiceRow[] = [];
  let discountLeft = discount;
  items.forEach((it, idx) => {
    const qty = Math.max(1, Number(it.quantity) || 1);
    const gross = round2(Number(it.totalPrice || 0));
    const lineDiscount =
      idx === items.length - 1 ? round2(discountLeft) : round2(itemsGross > 0 ? (discount * gross) / itemsGross : 0);
    discountLeft = round2(discountLeft - lineDiscount);
    const total = round2(gross - lineDiscount);
    rows.push({
      sn: idx + 1,
      kind: "goods",
      description: it.productNameSnapshot || it.name || "Handcrafted Agarbatti",
      sku: it.skuSnapshot,
      hsnSac: SELLER_INFO.hsnCode,
      qty,
      unit: "Nos",
      rate: round2(Number(it.unitPriceSnapshot ?? it.unitPrice ?? gross / qty)),
      grossAmount: gross,
      discount: lineDiscount,
      gstRate: rate,
      total,
      ...splitTax(total, rate, intra),
    });
  });

  const chargeLines = [
    ...(deliveryFee > 0 ? [{ label: stored ? "Delivery charges" : "Delivery & handling charges", amount: deliveryFee }] : []),
    ...(convenienceFee > 0 ? [{ label: "Convenience fee (2.5%)", amount: convenienceFee }] : []),
  ];
  chargeLines.forEach((c) =>
    rows.push({
      sn: rows.length + 1,
      kind: "charge",
      description: c.label,
      hsnSac: SELLER_INFO.hsnCode,
      qty: 1,
      unit: "Service",
      rate: c.amount,
      grossAmount: c.amount,
      discount: 0,
      gstRate: rate,
      total: c.amount,
      ...splitTax(c.amount, rate, intra),
    })
  );

  const sum = (key: keyof TaxInvoiceRow) => round2(rows.reduce((s, r) => s + Number(r[key] || 0), 0));
  const rowsTotal = sum("total");
  const grandTotal = round2(Number(order.totalAmount ?? rowsTotal));
  const cgst = sum("cgst");
  const sgst = sum("sgst");
  const igst = sum("igst");
  const totalTax = round2(cgst + sgst + igst);
  const orderNumber = String(order.orderNumber || order.id || "");
  const created = new Date(order.createdAt);
  const paymentStatus = String(order.paymentStatus || "PENDING").toUpperCase();
  const paymentMethod = String(order.paymentMethod || "RAZORPAY").toUpperCase();

  return {
    invoiceNumber: `INV-${orderNumber.replace(/^HM-/, "")}`,
    invoiceDate: Number.isNaN(created.getTime()) ? new Date().toISOString() : created.toISOString(),
    orderNumber,
    seller: SELLER_INFO,
    buyer: {
      name: addr.recipientName || addr.fullName || addr.name || order.customerEmail || "Valued Customer",
      phone: order.customerPhone || addr.phone || "",
      email: order.customerEmail || addr.email || "",
      addressLine: addr.addressLine1
        ? `${addr.addressLine1}${addr.addressLine2 ? `, ${addr.addressLine2}` : ""}`
        : addr.street || addr.address || "",
      cityLine: [addr.city, stateName, addr.postalCode || addr.pincode].filter(Boolean).join(", "),
      state: stateName,
      stateCode,
    },
    placeOfSupply: stateCode ? `${stateName} (${stateCode})` : stateName,
    isIntraState: intra,
    pricesIncludeGst: true,
    rows,
    hsnSummary: [
      {
        hsnSac: SELLER_INFO.hsnCode,
        gstRate: rate,
        taxableValue: sum("taxableValue"),
        cgst,
        sgst,
        igst,
        totalTax,
      },
    ],
    totals: {
      itemsGross,
      discount,
      itemsNet: round2(itemsGross - discount),
      deliveryFee,
      convenienceFee,
      otherCharges: 0,
      taxableValue: sum("taxableValue"),
      cgst,
      sgst,
      igst,
      totalTax,
      roundOff: round2(grandTotal - rowsTotal),
      grandTotal,
    },
    amountInWords: numberToIndianWords(grandTotal),
    taxInWords: numberToIndianWords(totalTax),
    couponCode: stored?.couponCode || null,
    payment: {
      method: paymentMethod === "RAZORPAY" ? "Online (Razorpay)" : paymentMethod === "COD" ? "Cash on Delivery" : paymentMethod,
      status: paymentStatus,
      statusLabel:
        paymentStatus === "COMPLETED" ? "Paid" : paymentStatus === "FAILED" ? "Payment failed" : paymentStatus === "REFUNDED" ? "Refunded" : "Payment pending",
      razorpayPaymentId: order.razorpayPaymentId || null,
      razorpayOrderId: order.razorpayOrderId || null,
    },
  };
}

/** The invoice to show: the server's when available, otherwise the local mirror. */
export function resolveInvoice(order: InvoiceOrder): TaxInvoice {
  const server = order.invoice;
  if (server && Array.isArray(server.rows) && server.totals) return server;
  return buildLocalTaxInvoice(order);
}

export function formatInvoiceDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Self-contained A4 HTML document — used for the on-screen preview (iframe) and for printing. */
export function buildInvoiceHtml(inv: TaxInvoice, assetBase: string): string {
  // Same lockup as the website navbar (mascot + HM BRAND wordmark). The only image on the invoice.
  const logoUrl = `${assetBase}/images/email/hm-lockup.png`;
  const t = inv.totals;
  const half = inv.seller.gstRatePercent / 2;
  const taxHead = inv.isIntraState
    ? `<th class="num">CGST<br/><span>${half}%</span></th><th class="num">SGST<br/><span>${half}%</span></th>`
    : `<th class="num">IGST<br/><span>${inv.seller.gstRatePercent}%</span></th>`;

  const rowsHtml = inv.rows
    .map(
      (r) => `
      <tr class="${r.kind}">
        <td class="c">${r.sn}</td>
        <td><div class="desc">${escapeHtml(r.description)}</div>${r.sku ? `<div class="sub">SKU ${escapeHtml(r.sku)}</div>` : ""}</td>
        <td class="c mono">${escapeHtml(r.hsnSac)}</td>
        <td class="c">${r.kind === "goods" ? `${r.qty} ${escapeHtml(r.unit)}` : "—"}</td>
        <td class="num">${formatInr(r.rate)}</td>
        <td class="num">${r.discount > 0 ? `-${formatInr(r.discount)}` : "—"}</td>
        <td class="num">${formatInr(r.taxableValue)}</td>
        ${inv.isIntraState ? `<td class="num">${formatInr(r.cgst)}</td><td class="num">${formatInr(r.sgst)}</td>` : `<td class="num">${formatInr(r.igst)}</td>`}
        <td class="num strong">${formatInr(r.total)}</td>
      </tr>`
    )
    .join("");

  const totalRow = `
      <tr class="total-row">
        <td colspan="5" class="r">Total</td>
        <td class="num">${t.discount > 0 ? `-${formatInr(t.discount)}` : "—"}</td>
        <td class="num">${formatInr(t.taxableValue)}</td>
        ${inv.isIntraState ? `<td class="num">${formatInr(t.cgst)}</td><td class="num">${formatInr(t.sgst)}</td>` : `<td class="num">${formatInr(t.igst)}</td>`}
        <td class="num">${formatInr(t.grandTotal - t.roundOff)}</td>
      </tr>`;

  const hsnRows = inv.hsnSummary
    .map(
      (h) => `<tr><td class="mono">${escapeHtml(h.hsnSac)}</td><td class="num">${formatInr(h.taxableValue)}</td>${
        inv.isIntraState
          ? `<td class="num">${formatInr(h.cgst)}</td><td class="num">${formatInr(h.sgst)}</td>`
          : `<td class="num">${formatInr(h.igst)}</td>`
      }<td class="num strong">${formatInr(h.totalTax)}</td></tr>`
    )
    .join("");

  const sumRow = (k: string, v: string, cls = "") => `<div class="sum-row ${cls}"><span>${k}</span><span>${v}</span></div>`;
  const paid = inv.payment.status === "COMPLETED";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Tax Invoice ${escapeHtml(inv.invoiceNumber)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #F4F1EC; }
  body { font-family: "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1F1A17; font-size: 11px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .sheet { width: 190mm; margin: 16px auto; background: #fff; border-top: 5px solid #9E1830; box-shadow: 0 6px 24px rgba(31,26,23,0.08); }
  @media print { html, body { background: #fff; } .sheet { margin: 0; width: auto; box-shadow: none; } }
  @media (max-width: 760px) { .sheet { width: auto; margin: 0; } }
  .mono { font-family: "Courier New", Consolas, monospace; letter-spacing: -0.2px; }
  .strong { font-weight: 700; }
  .pad { padding: 0 22px; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 20px 22px 16px; }
  .lockup { display: block; width: 200px; height: auto; margin-bottom: 8px; }
  .legal { font-weight: 700; font-size: 11.5px; }
  .brand p { margin: 1px 0; color: #5F564D; }
  .title { text-align: right; }
  .title h1 { margin: 0; font-size: 24px; letter-spacing: 3px; color: #1F1A17; font-weight: 700; }
  .copy { margin-top: 3px; font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #8A7F74; }
  .paid { display: inline-block; margin-top: 8px; padding: 3px 10px; border-radius: 0; font-size: 10px; font-weight: 700; letter-spacing: 1px; color: ${paid ? "#14532D" : "#92400E"}; background: ${paid ? "#DCFCE7" : "#FEF3C7"}; border: 1px solid ${paid ? "#86EFAC" : "#FCD34D"}; }
  .meta { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; margin: 0 22px; background: #EFE7DA; border: 1px solid #EFE7DA; border-radius: 0; overflow: hidden; }
  .meta div { padding: 9px 12px; background: #FAF6EE; }
  .lbl { display: block; font-size: 9px; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; color: #8A7F74; margin-bottom: 3px; }
  .val { font-weight: 700; font-size: 11.5px; word-break: break-all; }
  .parties { display: grid; grid-template-columns: 1.3fr 1fr; gap: 24px; padding: 16px 22px; }
  .parties .name { font-size: 13px; font-weight: 800; margin-bottom: 2px; }
  .parties p { margin: 1px 0; color: #302923; }
  table { width: 100%; border-collapse: collapse; }
  .items-wrap { padding: 0 22px; }
  .items th { font-size: 9px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: #6B6259; padding: 8px 6px; text-align: left; border-bottom: 2px solid #9E1830; }
  .items th span { font-weight: 600; color: #9E1830; }
  .items td { padding: 9px 6px; border-bottom: 1px solid #EFE7DA; vertical-align: top; }
  .items tr.charge td { color: #5F564D; }
  .items .total-row td { font-weight: 800; border-bottom: 0; border-top: 1px solid #D8CFC2; background: #FAF6EE; }
  .desc { font-weight: 700; }
  .sub { font-size: 9.5px; color: #8A7F74; }
  .c { text-align: center; }
  .r { text-align: right; }
  .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .bottom { display: grid; grid-template-columns: 1.3fr 1fr; gap: 28px; padding: 18px 22px; }
  .words { font-weight: 700; color: #9E1830; margin: 2px 0 12px; font-size: 11.5px; }
  .hsn th { font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; color: #8A7F74; text-align: left; padding: 4px; border-bottom: 1px solid #D8CFC2; }
  .hsn th.num { text-align: right; }
  .hsn td { padding: 4px; border-bottom: 1px solid #EFE7DA; }
  .sum-row { display: flex; justify-content: space-between; padding: 3px 0; color: #4A3F35; font-variant-numeric: tabular-nums; }
  .sum-row.good { color: #14532D; font-weight: 600; }
  .sum-row.rule { border-top: 1px dashed #D8CFC2; margin-top: 4px; padding-top: 6px; }
  .grand { display: flex; justify-content: space-between; align-items: baseline; margin-top: 10px; padding: 11px 14px; background: #9E1830; color: #fff; border-radius: 0; }
  .grand span:first-child { font-size: 10px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: #F0C969; }
  .grand span:last-child { font-size: 20px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .sign { display: grid; grid-template-columns: 1.3fr 1fr; gap: 28px; padding: 14px 22px 18px; border-top: 1px solid #EFE7DA; }
  .sign > div:first-child { color: #5F564D; font-size: 10px; }
  .sign ol { margin: 4px 0 0; padding-left: 16px; }
  .signatory { text-align: right; display: flex; flex-direction: column; justify-content: space-between; min-height: 80px; }
  .signatory .for { font-weight: 700; }
  .signatory .line { font-size: 10px; color: #8A7F74; border-top: 1px solid #D8CFC2; padding-top: 4px; margin-left: 30%; }
  .thanks { padding: 14px 22px; background: #FAF6EE; border-top: 1px solid #EFE7DA; text-align: center; }
  .thanks h3 { margin: 0 0 3px; font-family: "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #9E1830; }
  .thanks p { margin: 0; color: #5F564D; font-size: 10.5px; }
  .foot { text-align: center; padding: 8px 22px; font-size: 10px; color: #8A7F74; background: #FAF6EE; border-top: 1px solid #EFE7DA; }
  .foot strong { color: #9E1830; }
</style>
</head>
<body>
<div class="sheet">
  <div class="head">
    <div class="brand">
      <div>
        <img class="lockup" src="${escapeHtml(logoUrl)}" alt="${escapeHtml(inv.seller.brandName)}" />
        <div class="legal">${escapeHtml(inv.seller.legalName)}</div>
        <p>${escapeHtml(inv.seller.address)}</p>
        <p>Ph: ${escapeHtml(inv.seller.phone)} &middot; ${escapeHtml(inv.seller.email)}</p>
        <p><strong>GSTIN:</strong> <span class="mono strong">${escapeHtml(inv.seller.gstin)}</span> &middot; <strong>State:</strong> ${escapeHtml(inv.seller.stateName)} (${escapeHtml(inv.seller.stateCode)})</p>
      </div>
    </div>
    <div class="title">
      <h1>TAX INVOICE</h1>
      <div class="copy">Original for Recipient</div>
      <div class="paid">${escapeHtml(inv.payment.statusLabel.toUpperCase())}</div>
    </div>
  </div>

  <div class="meta">
    <div><span class="lbl">Invoice No.</span><span class="val mono">${escapeHtml(inv.invoiceNumber)}</span></div>
    <div><span class="lbl">Invoice Date</span><span class="val">${escapeHtml(formatInvoiceDate(inv.invoiceDate))}</span></div>
    <div><span class="lbl">Order No.</span><span class="val mono">${escapeHtml(inv.orderNumber)}</span></div>
    <div><span class="lbl">Place of Supply</span><span class="val">${escapeHtml(inv.placeOfSupply)}</span></div>
  </div>

  <div class="parties">
    <div>
      <span class="lbl">Bill to / Ship to</span>
      <div class="name">${escapeHtml(inv.buyer.name)}</div>
      ${inv.buyer.addressLine ? `<p>${escapeHtml(inv.buyer.addressLine)}</p>` : ""}
      ${inv.buyer.cityLine ? `<p>${escapeHtml(inv.buyer.cityLine)}, India</p>` : ""}
      ${inv.buyer.phone ? `<p>Ph: ${escapeHtml(inv.buyer.phone)}</p>` : ""}
      ${inv.buyer.email ? `<p>${escapeHtml(inv.buyer.email)}</p>` : ""}
      <p>State: ${escapeHtml(inv.buyer.state)}${inv.buyer.stateCode ? ` (${escapeHtml(inv.buyer.stateCode)})` : ""} &middot; Unregistered (B2C)</p>
    </div>
    <div>
      <span class="lbl">Payment details</span>
      <p><strong>Mode:</strong> ${escapeHtml(inv.payment.method)}</p>
      <p><strong>Status:</strong> ${escapeHtml(inv.payment.statusLabel)}</p>
      ${inv.payment.razorpayPaymentId ? `<p><strong>Txn ID:</strong> <span class="mono">${escapeHtml(inv.payment.razorpayPaymentId)}</span></p>` : ""}
      ${inv.payment.razorpayOrderId ? `<p><strong>Gateway order:</strong> <span class="mono">${escapeHtml(inv.payment.razorpayOrderId)}</span></p>` : ""}
      <p><strong>Supply type:</strong> ${inv.isIntraState ? "Intra-state (CGST + SGST)" : "Inter-state (IGST)"}</p>
    </div>
  </div>

  <div class="items-wrap"><table class="items">
    <thead>
      <tr>
        <th class="c" style="width:4%">#</th>
        <th>Description</th>
        <th class="c" style="width:10%">HSN</th>
        <th class="c" style="width:7%">Qty</th>
        <th class="num" style="width:10%">Rate</th>
        <th class="num" style="width:9%">Disc.</th>
        <th class="num" style="width:11%">Taxable</th>
        ${taxHead}
        <th class="num" style="width:11%">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}${totalRow}</tbody>
  </table></div>

  <div class="bottom">
    <div>
      <span class="lbl">Amount chargeable (in words)</span>
      <div class="words">${escapeHtml(inv.amountInWords)}</div>
      <span class="lbl">Tax summary by HSN</span>
      <table class="hsn">
        <thead><tr><th>HSN/SAC</th><th class="num">Taxable</th>${inv.isIntraState ? `<th class="num">CGST</th><th class="num">SGST</th>` : `<th class="num">IGST</th>`}<th class="num">Total tax</th></tr></thead>
        <tbody>${hsnRows}</tbody>
      </table>
      <p style="margin:6px 0 0;color:#6B6259;font-size:10px;">Tax amount (in words): ${escapeHtml(inv.taxInWords)}</p>
    </div>
    <div>
      ${sumRow("Items total", formatInr(t.itemsGross))}
      ${t.discount > 0 ? sumRow(`Discount${inv.couponCode ? ` (${escapeHtml(inv.couponCode)})` : ""}`, `-${formatInr(t.discount)}`, "good") : ""}
      ${t.deliveryFee > 0 ? sumRow(`Delivery${inv.deliveryZone ? ` (${escapeHtml(inv.deliveryZone)})` : ""}`, formatInr(t.deliveryFee)) : sumRow("Delivery", "FREE", "good")}
      ${t.convenienceFee > 0 ? sumRow("Convenience fee", formatInr(t.convenienceFee)) : ""}
      ${t.otherCharges > 0 ? sumRow("Other charges", formatInr(t.otherCharges)) : ""}
      ${sumRow("Taxable value", formatInr(t.taxableValue), "rule")}
      ${inv.isIntraState ? sumRow(`CGST @ ${half}%`, formatInr(t.cgst)) + sumRow(`SGST @ ${half}%`, formatInr(t.sgst)) : sumRow(`IGST @ ${inv.seller.gstRatePercent}%`, formatInr(t.igst))}
      ${t.roundOff !== 0 ? sumRow("Round off", formatInr(t.roundOff)) : ""}
      <div class="grand"><span>Grand Total</span><span>${formatInr(t.grandTotal)}</span></div>
    </div>
  </div>

  <div class="sign">
    <div>
      <span class="lbl">Declaration</span>
      <ol>
        <li>All prices are inclusive of GST. Delivery and convenience fee form part of a composite supply.</li>
        <li>We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.</li>
        <li>Tax payable under reverse charge: No.</li>
      </ol>
    </div>
    <div class="signatory">
      <div class="for">For ${escapeHtml(inv.seller.legalName)}</div>
      <div class="line">Authorised Signatory · computer-generated invoice, no signature required</div>
    </div>
  </div>

  <div class="thanks">
    <div>
      <h3>Thank you for choosing HM Brand</h3>
      <p>Handcrafted agarbattis, dhoop and sambrani, packed in moisture-proof boxes and dispatched from our Coimbatore workshop.</p>
      <p style="margin-top:4px;">Questions about this invoice? Call ${escapeHtml(inv.seller.phone)} or write to ${escapeHtml(inv.seller.email)}.</p>
    </div>
  </div>

  <div class="foot"><strong>${escapeHtml(inv.seller.tagline)}</strong> &middot; ${escapeHtml(inv.seller.website)} &middot; ${escapeHtml(inv.seller.phone)} &middot; Subject to Coimbatore jurisdiction</div>
</div>
</body>
</html>`;
}

function assetBase(): string {
  return typeof window === "undefined" ? "" : window.location.origin;
}

export function getInvoiceHtml(order: InvoiceOrder): string {
  return buildInvoiceHtml(resolveInvoice(order), assetBase());
}

/** Prints only the A4 invoice via a hidden iframe. */
export function printGstInvoice(order: InvoiceOrder): void {
  if (typeof window === "undefined") return;
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0" });
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    iframe.remove();
    return;
  }
  doc.open();
  doc.write(getInvoiceHtml(order));
  doc.close();
  const go = () =>
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => iframe.remove(), 1500);
    }, 200);
  const pending = Array.from(doc.images).filter((img) => !img.complete);
  if (pending.length === 0) go();
  else {
    let left = pending.length;
    const done = () => (--left === 0 ? go() : undefined);
    pending.forEach((img) => {
      img.onload = done;
      img.onerror = done;
    });
  }
}

/* ───────────────────────── A4 PDF (canvas → JPEG → single-page PDF) ───────────────────────── */

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function buildSinglePagePdfFromJpeg(jpegBytes: Uint8Array, imgWidth: number, imgHeight: number): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;
  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const pushText = (str: string) => pushBytes(encoder.encode(str));
  const startObj = (id: number) => {
    offsets[id] = byteLength;
    pushText(`${id} 0 obj\n`);
  };

  pushText("%PDF-1.4\n");
  startObj(1);
  pushText("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  startObj(2);
  pushText("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  startObj(3);
  pushText("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n");
  startObj(4);
  pushText(`<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  pushBytes(jpegBytes);
  pushText("\nendstream\nendobj\n");
  const content = "q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n";
  startObj(5);
  pushText(`<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
  const xref = byteLength;
  pushText("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) pushText(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);

  const merged = new Uint8Array(byteLength);
  let pos = 0;
  for (const c of chunks) {
    merged.set(c, pos);
    pos += c.length;
  }
  return new Blob([merged], { type: "application/pdf" });
}

/** Draws the same Indian tax invoice layout onto an A4 canvas and downloads it as a PDF. */
export async function downloadGstInvoicePdf(order: InvoiceOrder): Promise<void> {
  if (typeof window === "undefined") return;
  const inv = resolveInvoice(order);
  const t = inv.totals;

  const W = 1240;
  const H = 1754;
  const M = 56;
  const R = W - M;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const SANS = "Arial, Helvetica, sans-serif";
  const MONO = "Consolas, 'Courier New', monospace";
  const INK = "#1F1A17";
  const MUTED = "#6B6259";
  const CRIMSON = "#9E1830";
  const RULE = "#D8CFC2";

  const font = (size: number, bold = false, mono = false) => {
    ctx.font = `${bold ? "bold " : ""}${size}px ${mono ? MONO : SANS}`;
  };
  const text = (s: string, x: number, y: number, o: { size?: number; bold?: boolean; mono?: boolean; color?: string; align?: CanvasTextAlign; max?: number } = {}) => {
    font(o.size ?? 17, o.bold, o.mono);
    ctx.fillStyle = o.color ?? INK;
    ctx.textAlign = o.align ?? "left";
    let str = s;
    if (o.max) {
      while (str.length > 1 && ctx.measureText(str).width > o.max) str = str.slice(0, -2);
      if (str !== s) str = `${str.trimEnd()}…`;
    }
    ctx.fillText(str, x, y);
    ctx.textAlign = "left";
  };
  const wrap = (s: string, maxW: number, size: number, bold = false) => {
    font(size, bold);
    const out: string[] = [];
    let cur = "";
    s.split(/\s+/).filter(Boolean).forEach((w) => {
      const next = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(next).width <= maxW) cur = next;
      else {
        if (cur) out.push(cur);
        cur = w;
      }
    });
    if (cur) out.push(cur);
    return out;
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color = INK, w = 1.5) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const rect = (x: number, y: number, w: number, h: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };

  rect(0, 0, W, H, "#FFFFFF");
  const top = 48;

  // ── Header ──
  // Same lockup as the website navbar (mascot + HM BRAND wordmark): the only image on the invoice.
  const logo = await loadImageElement(`${assetBase()}/images/email/hm-lockup.png`);
  rect(M, top, R - M, 10, CRIMSON);
  const lx = M + 18;
  if (logo) ctx.drawImage(logo, lx, top + 30, 390, Math.round((390 * logo.height) / logo.width));
  else text(inv.seller.brandName, lx, top + 80, { size: 34, bold: true, color: CRIMSON });
  text(inv.seller.legalName, lx, top + 152, { size: 18, bold: true });
  const addr = wrap(inv.seller.address, 640, 15).slice(0, 2);
  addr.forEach((l, i) => text(l, lx, top + 176 + i * 20, { size: 15, color: "#5F564D" }));
  const ay = top + 176 + addr.length * 20 + 2;
  text(`Ph: ${inv.seller.phone} · ${inv.seller.email}`, lx, ay, { size: 15, color: "#5F564D" });
  text(`GSTIN: ${inv.seller.gstin}  ·  State: ${inv.seller.stateName} (${inv.seller.stateCode})`, lx, ay + 22, { size: 15, bold: true });

  text("TAX INVOICE", R - 18, top + 70, { size: 36, bold: true, align: "right" });
  text("ORIGINAL FOR RECIPIENT", R - 18, top + 96, { size: 13, bold: true, color: "#8A7F74", align: "right" });
  const paid = inv.payment.status === "COMPLETED";
  const badge = inv.payment.statusLabel.toUpperCase();
  font(15, true);
  const bw = ctx.measureText(badge).width + 34;
  ctx.fillStyle = paid ? "#DCFCE7" : "#FEF3C7";
  ctx.beginPath();
  ctx.roundRect(R - 18 - bw, top + 114, bw, 34, 17);
  ctx.fill();
  text(badge, R - 18 - bw / 2, top + 137, { size: 15, bold: true, color: paid ? "#14532D" : "#92400E", align: "center" });

  let y = top + 266;

  // ── Meta strip ──
  const metaW = (R - M) / 4;
  const meta: Array<[string, string, boolean]> = [
    ["INVOICE NO.", inv.invoiceNumber, true],
    ["INVOICE DATE", formatInvoiceDate(inv.invoiceDate), false],
    ["ORDER NO.", inv.orderNumber, true],
    ["PLACE OF SUPPLY", inv.placeOfSupply, false],
  ];
  rect(M + 18, y, R - M - 36, 72, "#FAF6EE");
  meta.forEach(([k, v, mono], i) => {
    const x = M + 18 + i * ((R - M - 36) / 4) + 14;
    text(k, x, y + 28, { size: 12, bold: true, color: MUTED });
    text(v, x, y + 54, { size: mono ? 15 : 17, bold: true, mono, max: metaW - 28 });
    if (i > 0) line(M + 18 + i * ((R - M - 36) / 4), y + 12, M + 18 + i * ((R - M - 36) / 4), y + 60, "#E5DDD0", 1.2);
  });
  y += 82;

  // ── Parties ──
  const splitX = M + (R - M) * 0.565;
  const partyTop = y;
  text("BILL TO / SHIP TO", M + 18, y + 28, { size: 12, bold: true, color: MUTED });
  text(inv.buyer.name, M + 18, y + 56, { size: 21, bold: true, max: splitX - M - 36 });
  let py = y + 82;
  const buyerLines = [
    ...wrap(inv.buyer.addressLine, splitX - M - 36, 16).slice(0, 2),
    inv.buyer.cityLine ? `${inv.buyer.cityLine}, India` : "",
    inv.buyer.phone ? `Ph: ${inv.buyer.phone}` : "",
    inv.buyer.email,
    `State: ${inv.buyer.state}${inv.buyer.stateCode ? ` (${inv.buyer.stateCode})` : ""} · Unregistered (B2C)`,
  ].filter(Boolean);
  buyerLines.forEach((l) => {
    text(l, M + 18, py, { size: 16, color: "#302923", max: splitX - M - 36 });
    py += 23;
  });

  text("PAYMENT DETAILS", splitX + 18, y + 28, { size: 12, bold: true, color: MUTED });
  let ry = y + 56;
  const payLines: Array<[string, string, boolean?]> = [
    ["Mode", inv.payment.method],
    ["Status", inv.payment.statusLabel],
    ...(inv.payment.razorpayPaymentId ? ([["Txn ID", inv.payment.razorpayPaymentId, true]] as Array<[string, string, boolean]>) : []),
    ["Supply", inv.isIntraState ? "Intra-state (CGST + SGST)" : "Inter-state (IGST)"],
  ];
  payLines.forEach(([k, v, mono]) => {
    text(`${k}:`, splitX + 18, ry, { size: 16, bold: true });
    text(v, splitX + 110, ry, { size: mono ? 15 : 16, mono, color: "#302923", max: R - splitX - 130 });
    ry += 25;
  });
  y = Math.max(py, ry) + 6;
  void partyTop;

  // ── Items table ──
  type Col = { key: string; label: string; sub?: string; w: number; align: CanvasTextAlign };
  const half = inv.seller.gstRatePercent / 2;
  const fixed: Col[] = [
    { key: "sn", label: "#", w: 40, align: "center" },
    { key: "desc", label: "DESCRIPTION", w: 0, align: "left" },
    { key: "hsn", label: "HSN", w: 110, align: "center" },
    { key: "qty", label: "QTY", w: 74, align: "center" },
    { key: "rate", label: "RATE", w: 108, align: "right" },
    { key: "disc", label: "DISC.", w: 96, align: "right" },
    { key: "taxable", label: "TAXABLE", w: 118, align: "right" },
    ...(inv.isIntraState
      ? [
          { key: "cgst", label: "CGST", sub: `${half}%`, w: 96, align: "right" as CanvasTextAlign },
          { key: "sgst", label: "SGST", sub: `${half}%`, w: 96, align: "right" as CanvasTextAlign },
        ]
      : [{ key: "igst", label: "IGST", sub: `${inv.seller.gstRatePercent}%`, w: 120, align: "right" as CanvasTextAlign }]),
    { key: "total", label: "AMOUNT", w: 124, align: "right" },
  ];
  const used = fixed.reduce((s, c) => s + c.w, 0);
  fixed[1].w = R - M - used;
  const colX: number[] = [];
  let cx = M;
  fixed.forEach((c) => {
    colX.push(cx);
    cx += c.w;
  });
  const cellX = (i: number) => (fixed[i].align === "right" ? colX[i] + fixed[i].w - 10 : fixed[i].align === "center" ? colX[i] + fixed[i].w / 2 : colX[i] + 10);

  const headH = 50;
  fixed.forEach((c, i) => {
    text(c.label, cellX(i), y + (c.sub ? 22 : 31), { size: 13, bold: true, color: MUTED, align: c.align });
    if (c.sub) text(c.sub, cellX(i), y + 41, { size: 12, color: CRIMSON, align: c.align });
  });
  line(M, y + headH, R, y + headH, CRIMSON, 3);
  y += headH;

  const cellValue = (r: TaxInvoiceRow, key: string) => {
    switch (key) {
      case "sn": return String(r.sn);
      case "hsn": return r.hsnSac;
      case "qty": return r.kind === "goods" ? `${r.qty} ${r.unit}` : "—";
      case "rate": return formatInr(r.rate);
      case "disc": return r.discount > 0 ? `-${formatInr(r.discount)}` : "—";
      case "taxable": return formatInr(r.taxableValue);
      case "cgst": return formatInr(r.cgst);
      case "sgst": return formatInr(r.sgst);
      case "igst": return formatInr(r.igst);
      case "total": return formatInr(r.total);
      default: return "";
    }
  };

  const tableTop = y;
  inv.rows.slice(0, 14).forEach((r) => {
    const descLines = wrap(r.description, fixed[1].w - 20, 16, true).slice(0, 2);
    const rowH = Math.max(48, 22 + descLines.length * 21 + (r.sku ? 18 : 0));
    fixed.forEach((c, i) => {
      if (c.key === "desc") {
        descLines.forEach((dl, li) => text(dl, cellX(i), y + 28 + li * 21, { size: 16, bold: r.kind === "goods", color: r.kind === "goods" ? INK : "#4A3F35" }));
        if (r.sku) text(`SKU ${r.sku}`, cellX(i), y + 28 + descLines.length * 21, { size: 12, color: MUTED, mono: true });
      } else {
        text(cellValue(r, c.key), cellX(i), y + 30, { size: 15, bold: c.key === "total", mono: c.key === "hsn", align: c.align, color: c.key === "hsn" ? MUTED : INK });
      }
    });
    y += rowH;
    line(M, y, R, y, "#EFE7DA", 1.2);
  });

  // Total row
  const totalH = 46;
  rect(M, y, R - M, totalH, "#FAF6EE");
  text("Total", colX[5] - 10, y + 30, { size: 16, bold: true, align: "right" });
  fixed.forEach((c, i) => {
    const v: Record<string, string> = {
      disc: t.discount > 0 ? `-${formatInr(t.discount)}` : "—",
      taxable: formatInr(t.taxableValue),
      cgst: formatInr(t.cgst),
      sgst: formatInr(t.sgst),
      igst: formatInr(t.igst),
      total: formatInr(t.grandTotal - t.roundOff),
    };
    if (v[c.key]) text(v[c.key], cellX(i), y + 30, { size: 15, bold: true, align: c.align });
  });
  void tableTop;
  y += totalH + 10;

  // ── Words + HSN summary | Totals ──
  const bottomTop = y;
  text("AMOUNT CHARGEABLE (IN WORDS)", M + 18, y + 28, { size: 12, bold: true, color: MUTED });
  let wy = y + 54;
  wrap(inv.amountInWords, splitX - M - 36, 17, true).slice(0, 3).forEach((l) => {
    text(l, M + 18, wy, { size: 17, bold: true, color: CRIMSON });
    wy += 24;
  });
  wy += 14;
  text("TAX SUMMARY BY HSN", M + 18, wy, { size: 12, bold: true, color: MUTED });
  wy += 22;
  const hsnCols = inv.isIntraState ? ["HSN/SAC", "TAXABLE", "CGST", "SGST", "TOTAL TAX"] : ["HSN/SAC", "TAXABLE", "IGST", "TOTAL TAX"];
  const hsnW = (splitX - M - 36) / hsnCols.length;
  hsnCols.forEach((h, i) => text(h, i === 0 ? M + 18 : M + 18 + (i + 1) * hsnW - 4, wy, { size: 12, bold: true, color: MUTED, align: i === 0 ? "left" : "right" }));
  wy += 8;
  line(M + 18, wy, splitX - 18, wy, RULE, 1.2);
  inv.hsnSummary.forEach((h) => {
    wy += 26;
    const vals = inv.isIntraState
      ? [h.hsnSac, formatInr(h.taxableValue), formatInr(h.cgst), formatInr(h.sgst), formatInr(h.totalTax)]
      : [h.hsnSac, formatInr(h.taxableValue), formatInr(h.igst), formatInr(h.totalTax)];
    vals.forEach((v, i) => text(v, i === 0 ? M + 18 : M + 18 + (i + 1) * hsnW - 4, wy, { size: 15, mono: i === 0, bold: i === vals.length - 1, align: i === 0 ? "left" : "right" }));
  });
  wy += 30;
  wrap(`Tax amount (in words): ${inv.taxInWords}`, splitX - M - 36, 13).slice(0, 2).forEach((l) => {
    text(l, M + 18, wy, { size: 13, color: MUTED });
    wy += 18;
  });

  let sy = y + 30;
  const sx1 = splitX + 18;
  const sx2 = R - 18;
  const sumRow = (k: string, v: string, color = "#4A3F35", bold = false) => {
    text(k, sx1, sy, { size: 16, color, bold });
    text(v, sx2, sy, { size: 16, color, bold, align: "right" });
    sy += 28;
  };
  sumRow("Items total", formatInr(t.itemsGross));
  if (t.discount > 0) sumRow(`Discount${inv.couponCode ? ` (${inv.couponCode})` : ""}`, `-${formatInr(t.discount)}`, "#14532D", true);
  if (t.deliveryFee > 0) sumRow(`Delivery${inv.deliveryZone ? ` (${inv.deliveryZone})` : ""}`, formatInr(t.deliveryFee));
  else sumRow("Delivery", "FREE", "#14532D", true);
  if (t.convenienceFee > 0) sumRow("Convenience fee", formatInr(t.convenienceFee));
  if (t.otherCharges > 0) sumRow("Other charges", formatInr(t.otherCharges));
  ctx.setLineDash([6, 5]);
  line(sx1, sy - 14, sx2, sy - 14, RULE, 1.5);
  ctx.setLineDash([]);
  sy += 6;
  sumRow("Taxable value", formatInr(t.taxableValue));
  if (inv.isIntraState) {
    sumRow(`CGST @ ${half}%`, formatInr(t.cgst));
    sumRow(`SGST @ ${half}%`, formatInr(t.sgst));
  } else sumRow(`IGST @ ${inv.seller.gstRatePercent}%`, formatInr(t.igst));
  if (t.roundOff !== 0) sumRow("Round off", formatInr(t.roundOff));
  sy += 2;
  ctx.fillStyle = CRIMSON;
  ctx.beginPath();
  ctx.roundRect(sx1 - 4, sy - 10, sx2 - sx1 + 8, 64, 10);
  ctx.fill();
  text("GRAND TOTAL", sx1 + 12, sy + 28, { size: 15, bold: true, color: "#F0C969" });
  text(formatInr(t.grandTotal), sx2 - 12, sy + 34, { size: 30, bold: true, color: "#FFFFFF", align: "right" });
  sy += 70;

  y = Math.max(wy, sy) + 8;
  void bottomTop;
  line(M + 18, y, R - 18, y, "#EFE7DA", 1.2);

  // ── Declaration + signatory ──
  const signTop = y;
  text("DECLARATION", M + 18, y + 28, { size: 12, bold: true, color: MUTED });
  let dy = y + 52;
  [
    "1. All prices are inclusive of GST. Delivery and convenience fee form part of a composite supply.",
    "2. We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.",
    "3. Tax payable under reverse charge: No.",
  ].forEach((d) =>
    wrap(d, splitX - M - 36, 14).forEach((l) => {
      text(l, M + 18, dy, { size: 14, color: "#4A3F35" });
      dy += 20;
    })
  );
  text(`For ${inv.seller.legalName}`, R - 18, y + 30, { size: 15, bold: true, align: "right", max: R - splitX - 36 });
  const sigBottom = Math.max(dy, y + 130);
  line(splitX + 120, sigBottom - 30, R - 18, sigBottom - 30, RULE, 1.2);
  text("Authorised Signatory", R - 18, sigBottom - 10, { size: 13, color: MUTED, align: "right" });
  y = sigBottom + 6;
  void signTop;

  // ── Thank-you note (text only) ──
  rect(M, y, R - M, 96, "#FAF6EE");
  line(M, y, R, y, "#EFE7DA", 1.2);
  text("Thank you for choosing HM Brand", W / 2, y + 40, { size: 24, bold: true, color: CRIMSON, align: "center" });
  text(`Questions about this invoice? Call ${inv.seller.phone} or write to ${inv.seller.email}.`, W / 2, y + 72, { size: 15, color: "#5F564D", align: "center", max: R - M - 40 });
  y += 96;

  // ── Footer ──
  rect(M, y, R - M, 40, "#FAF6EE");
  line(M, y, R, y, "#EFE7DA", 1.2);
  text(`${inv.seller.tagline} · ${inv.seller.website} · ${inv.seller.phone} · Subject to Coimbatore jurisdiction`, W / 2, y + 26, { size: 14, color: MUTED, align: "center" });
  y += 40;

  line(M, y, R, y, "#EFE7DA", 1.2);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
  const bin = atob(dataUrl.split(",")[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

  const url = URL.createObjectURL(buildSinglePagePdfFromJpeg(bytes, W, H));
  const a = document.createElement("a");
  a.href = url;
  a.download = `HM-Tax-Invoice-${inv.invoiceNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
