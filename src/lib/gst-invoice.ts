"use client";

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
}

export interface GstInvoiceLine {
  index: number;
  name: string;
  sku?: string;
  hsn: string;
  qty: number;
  rate: number;
  taxableValue: number;
  gstAmount: number;
  total: number;
}

export interface BuiltGstInvoice {
  invoiceNumber: string;
  orderNumber: string;
  orderDate: string;
  paymentMethod: string;
  paymentStatusLabel: string;
  razorpayPaymentId?: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string;
  streetAddress: string;
  cityStateZip: string;
  fullAddress: string;
  placeOfSupply: string;
  isIntraState: boolean;
  lines: GstInvoiceLine[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxableTotal: number;
  gstRatePercent: number;
  cgst: number;
  sgst: number;
  igst: number;
  gstTotal: number;
  grandTotal: number;
  amountWords: string;
}

export const SELLER_INFO = {
  brandName: "HM BRAND",
  legalName: "HM Agarbatti Works (M/s. Jayam Associates)",
  tagline: "Discover the Divine Within",
  address: CONTACT_ADDRESS,
  phone: CONTACT_PHONE_DISPLAY,
  email: "jayamassociatescoimbatore@gmail.com",
  gstin: "33AAACJ1234F1Z5",
  hsnCode: "33074100",
  stateName: "Tamil Nadu",
  stateCode: "33",
};

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export function formatInr(amount: number): string {
  return `₹${round2(amount).toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function numberToIndianWords(num: number): string {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const inWords = (n: number): string => {
    if (n === 0) return "";
    if (n < 20) return `${ones[n]} `;
    if (n < 100) return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""} `;
    if (n < 1000) return `${ones[Math.floor(n / 100)]} Hundred ${n % 100 ? inWords(n % 100) : ""}`;
    if (n < 100000) return `${inWords(Math.floor(n / 1000))}Thousand ${n % 1000 ? inWords(n % 1000) : ""}`;
    if (n < 10000000) return `${inWords(Math.floor(n / 100000))}Lakh ${n % 100000 ? inWords(n % 100000) : ""}`;
    return `${inWords(Math.floor(n / 10000000))}Crore ${n % 10000000 ? inWords(n % 10000000) : ""}`;
  };

  const rounded = Math.round(num);
  if (rounded === 0) return "Zero Rupees Only";
  return `${inWords(rounded).trim()} Rupees Only`.replace(/\s+/g, " ");
}

export function toInvoiceOrder(confirmed: {
  id: string;
  orderNumber?: string;
  date?: string;
  items?: Array<{
    product: { name: string; slug: string; price: number; quantity?: string };
    qty: number;
  }>;
  subtotal?: number;
  discountAmount?: number;
  shippingCost?: number;
  total: number;
  customer?: Record<string, any>;
  paymentStatus?: string;
  paymentMethod?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
}): InvoiceOrder {
  const mappedItems: InvoiceOrderItem[] = (confirmed.items || []).map((line) => ({
    name: line.product.name,
    quantity: line.qty,
    unitPrice: line.product.price,
    totalPrice: round2(line.product.price * line.qty),
  }));

  const computedSubtotal =
    confirmed.subtotal !== undefined
      ? confirmed.subtotal
      : round2(mappedItems.reduce((sum, item) => sum + item.totalPrice, 0));

  return {
    id: confirmed.id,
    orderNumber: confirmed.orderNumber || confirmed.id,
    createdAt: confirmed.date || new Date().toISOString(),
    totalAmount: confirmed.total,
    subtotal: computedSubtotal,
    discountAmount: confirmed.discountAmount || 0,
    shippingCost: confirmed.shippingCost || 0,
    paymentMethod: confirmed.paymentMethod || "RAZORPAY",
    paymentStatus: confirmed.paymentStatus || "COMPLETED",
    razorpayPaymentId: confirmed.razorpayPaymentId,
    razorpayOrderId: confirmed.razorpayOrderId,
    customerEmail: confirmed.customer?.email,
    customerPhone: confirmed.customer?.phone,
    shippingAddress: confirmed.customer || {},
    items: mappedItems,
  };
}

export function buildGstInvoiceData(order: InvoiceOrder): BuiltGstInvoice {
  let addr: Record<string, any> = {};
  if (typeof order.shippingAddress === "string") {
    try {
      addr = JSON.parse(order.shippingAddress);
    } catch {
      addr = { street: order.shippingAddress };
    }
  } else if (order.shippingAddress) {
    addr = order.shippingAddress;
  }

  const recipientName = addr.recipientName || addr.fullName || addr.name || order.customerEmail || "Valued Customer";
  const recipientPhone = order.customerPhone || addr.phone || "N/A";
  const recipientEmail = order.customerEmail || addr.email || "N/A";

  const streetAddress = addr.addressLine1
    ? `${addr.addressLine1}${addr.addressLine2 ? `, ${addr.addressLine2}` : ""}`
    : addr.street || addr.address || "";
  const stateName = String(addr.state || "Tamil Nadu").trim();
  const cityStateZip = [addr.city, stateName, addr.postalCode || addr.pincode].filter(Boolean).join(", ");
  const fullAddress = [streetAddress, cityStateZip, "India"].filter(Boolean).join(", ");

  const rawDate = new Date(order.createdAt);
  const orderDate = Number.isNaN(rawDate.getTime())
    ? String(order.createdAt)
    : rawDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  const orderNumber = order.orderNumber || order.id;
  const invoiceNumber = `INV-${orderNumber.replace(/^HM-/, "")}`;

  const gstRatePercent = 5;
  const gstDivisor = 1 + gstRatePercent / 100;

  const lines: GstInvoiceLine[] = (order.items || []).map((item, idx) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const total = round2(Number(item.totalPrice || 0));
    const rate = round2(Number(item.unitPriceSnapshot ?? item.unitPrice ?? total / qty));
    const taxableValue = round2(total / gstDivisor);
    const gstAmount = round2(total - taxableValue);
    return {
      index: idx + 1,
      name: item.productNameSnapshot || item.name || "Handcrafted Agarbatti",
      sku: item.skuSnapshot,
      hsn: SELLER_INFO.hsnCode,
      qty,
      rate,
      taxableValue,
      gstAmount,
      total,
    };
  });

  const grandTotal = round2(Number(order.totalAmount || 0));
  const subtotal = round2(Number(order.subtotal || lines.reduce((sum, l) => sum + l.total, 0)));
  const discountAmount = round2(Number(order.discountAmount || 0));
  const shippingCost = round2(Number(order.shippingCost || 0));

  const taxableTotal = round2(grandTotal / gstDivisor);
  const gstTotal = round2(grandTotal - taxableTotal);
  const isIntraState = stateName.toLowerCase().includes("tamil nadu");
  const cgst = isIntraState ? round2(gstTotal / 2) : 0;
  const sgst = isIntraState ? round2(gstTotal - cgst) : 0;
  const igst = isIntraState ? 0 : gstTotal;

  return {
    invoiceNumber,
    orderNumber,
    orderDate,
    paymentMethod: order.paymentMethod || "RAZORPAY",
    paymentStatusLabel: order.paymentStatus === "COMPLETED" ? "PAID & CONFIRMED" : order.paymentStatus || "CONFIRMED",
    razorpayPaymentId: order.razorpayPaymentId,
    recipientName,
    recipientPhone,
    recipientEmail,
    streetAddress,
    cityStateZip,
    fullAddress,
    placeOfSupply: stateName,
    isIntraState,
    lines,
    subtotal,
    discountAmount,
    shippingCost,
    taxableTotal,
    gstRatePercent,
    cgst,
    sgst,
    igst,
    gstTotal,
    grandTotal,
    amountWords: numberToIndianWords(grandTotal),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPrintableInvoiceHtml(inv: BuiltGstInvoice, logoUrl: string): string {
  const taxBreakdownRows = inv.isIntraState
    ? `
      <tr><td>CGST (2.5% Included)</td><td class="num">${formatInr(inv.cgst)}</td></tr>
      <tr><td>SGST (2.5% Included)</td><td class="num">${formatInr(inv.sgst)}</td></tr>`
    : `<tr><td>IGST (5% Included)</td><td class="num">${formatInr(inv.igst)}</td></tr>`;

  const itemsHtml = inv.lines
    .map(
      (line) => `
      <tr>
        <td class="center">${line.index}</td>
        <td>
          <strong>${escapeHtml(line.name)}</strong>
          ${line.sku ? `<div class="sub">SKU: ${escapeHtml(line.sku)}</div>` : ""}
        </td>
        <td class="center mono">${line.hsn}</td>
        <td class="center">${line.qty}</td>
        <td class="num mono">${formatInr(line.rate)}</td>
        <td class="num mono">${formatInr(line.taxableValue)}</td>
        <td class="num mono">${formatInr(line.gstAmount)}</td>
        <td class="num mono"><strong>${formatInr(line.total)}</strong></td>
      </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>GST Tax Invoice - ${escapeHtml(inv.invoiceNumber)}</title>
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #26201b; background: #fff; font-size: 12px; line-height: 1.45; }
  .sheet { max-width: 780px; margin: 0 auto; border: 1.5px solid #c89b3c; padding: 20px 24px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #9e1830; padding-bottom: 14px; }
  .brand { display: flex; align-items: center; gap: 14px; }
  .brand img { width: 70px; height: 70px; object-fit: contain; }
  .brand h1 { margin: 0; font-size: 20px; color: #9e1830; letter-spacing: 0.4px; }
  .brand .legal { font-weight: 700; font-size: 12px; color: #302923; margin-top: 2px; }
  .brand p { margin: 2px 0; font-size: 11px; color: #4a3f35; }
  .gst-line { font-family: monospace; font-size: 11px; font-weight: 700; color: #9e1830; margin-top: 4px; }
  .inv-box { background: #faf7f0; border: 1px solid #e5dac8; border-radius: 6px; padding: 10px 14px; min-width: 220px; text-align: right; }
  .badge { display: inline-block; background: #9e1830; color: #fff; font-size: 10px; font-weight: 700; letter-spacing: 1px; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; }
  .inv-box .row { margin-top: 6px; font-size: 11px; }
  .inv-box .val { font-weight: 700; font-family: monospace; font-size: 12px; color: #111827; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; padding: 12px 14px; background: #fffdf8; border: 1px solid #eae1d3; border-radius: 6px; }
  .meta-grid h4 { margin: 0 0 6px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #9e1830; }
  .meta-grid p { margin: 2px 0; font-size: 11.5px; }
  .kv { display: flex; justify-content: space-between; border-bottom: 1px solid #f2ece2; padding: 3px 0; font-size: 11px; }
  .kv:last-child { border-bottom: none; }
  table { width: 100%; border-collapse: collapse; margin: 14px 0; }
  th { background: #faf7f0; color: #302923; font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; padding: 8px 6px; border: 1px solid #e5dac8; text-align: left; }
  td { padding: 8px 6px; border: 1px solid #eee6da; font-size: 11.5px; vertical-align: top; }
  .sub { font-size: 10px; color: #6b5f52; font-family: monospace; }
  .center { text-align: center; }
  .num { text-align: right; white-space: nowrap; }
  .mono { font-family: monospace; }
  .summary-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; margin-top: 12px; align-items: start; }
  .words-box { background: #faf7f0; border: 1px solid #eae1d3; border-radius: 6px; padding: 12px; font-size: 11px; }
  .words-box .lbl { font-size: 10px; text-transform: uppercase; font-weight: 700; color: #4a3f35; }
  .words-box .words { font-size: 13px; font-weight: 700; color: #9e1830; margin: 4px 0 8px; }
  .totals-table { margin: 0; }
  .totals-table td { border: none; border-bottom: 1px solid #f2ece2; padding: 5px 4px; }
  .totals-table .grand td { border-top: 2px solid #c89b3c; border-bottom: none; padding-top: 8px; font-size: 13px; font-weight: 700; color: #9e1830; }
  .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 28px; padding-top: 14px; border-top: 1px solid #eae1d3; font-size: 11px; }
  .sig { text-align: right; }
  .sig .line { margin-top: 32px; border-top: 1px solid #4a3f35; padding-top: 4px; font-weight: 700; font-size: 10.5px; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="HM Brand Logo" />
        <div>
          <h1>${SELLER_INFO.brandName}</h1>
          <div class="legal">${SELLER_INFO.legalName}</div>
          <p>${escapeHtml(SELLER_INFO.address)}</p>
          <p>Phone: ${SELLER_INFO.phone} &bull; Email: ${SELLER_INFO.email}</p>
          <div class="gst-line">GSTIN: ${SELLER_INFO.gstin} &bull; HSN: ${SELLER_INFO.hsnCode}</div>
        </div>
      </div>
      <div class="inv-box">
        <span class="badge">GST Tax Invoice</span>
        <div class="row">Invoice No: <span class="val">${escapeHtml(inv.invoiceNumber)}</span></div>
        <div class="row">Date: <span class="val">${escapeHtml(inv.orderDate)}</span></div>
        <div class="row">Status: <span class="val" style="color:#15803d;">${escapeHtml(inv.paymentStatusLabel)}</span></div>
      </div>
    </div>

    <div class="meta-grid">
      <div>
        <h4>Billed &amp; Shipped To</h4>
        <p><strong>${escapeHtml(inv.recipientName)}</strong></p>
        <p>${escapeHtml(inv.recipientEmail)} &bull; ${escapeHtml(inv.recipientPhone)}</p>
        <p>${escapeHtml(inv.fullAddress)}</p>
        <p><strong>Place of Supply:</strong> ${escapeHtml(inv.placeOfSupply)}</p>
      </div>
      <div>
        <h4>Order &amp; Payment Details</h4>
        <div class="kv"><span>Order Reference</span><span class="mono"><strong>${escapeHtml(inv.orderNumber)}</strong></span></div>
        <div class="kv"><span>Payment Method</span><span>${escapeHtml(inv.paymentMethod)}</span></div>
        ${inv.razorpayPaymentId ? `<div class="kv"><span>Transaction ID</span><span class="mono">${escapeHtml(inv.razorpayPaymentId)}</span></div>` : ""}
        <div class="kv"><span>Dispatch Origin</span><span>Coimbatore, Tamil Nadu (${SELLER_INFO.stateCode})</span></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="center" style="width:32px">#</th>
          <th>Product Description</th>
          <th class="center" style="width:70px">HSN</th>
          <th class="center" style="width:40px">Qty</th>
          <th class="num" style="width:72px">Rate</th>
          <th class="num" style="width:78px">Taxable</th>
          <th class="num" style="width:68px">GST 5%</th>
          <th class="num" style="width:82px">Total</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>

    <div class="summary-grid">
      <div class="words-box">
        <div class="lbl">Amount in Words</div>
        <div class="words">${escapeHtml(inv.amountWords)}</div>
        <div>&bull; Prices shown are inclusive of applicable GST (5%).</div>
        <div>&bull; Handcrafted in Peelamedu, Coimbatore, Tamil Nadu.</div>
        <div>&bull; Computer-generated GST Tax Invoice; no physical signature required.</div>
      </div>
      <table class="totals-table">
        <tr><td>Items Subtotal</td><td class="num">${formatInr(inv.subtotal)}</td></tr>
        ${inv.discountAmount > 0 ? `<tr><td style="color:#15803d;">Coupon Discount</td><td class="num" style="color:#15803d;">-${formatInr(inv.discountAmount)}</td></tr>` : ""}
        <tr><td>Delivery &amp; Charges</td><td class="num">${inv.shippingCost > 0 ? formatInr(inv.shippingCost) : "FREE"}</td></tr>
        <tr><td>Total Taxable Value</td><td class="num">${formatInr(inv.taxableTotal)}</td></tr>
        ${taxBreakdownRows}
        <tr class="grand"><td>Grand Total (Incl. GST)</td><td class="num">${formatInr(inv.grandTotal)}</td></tr>
      </table>
    </div>

    <div class="footer">
      <div>
        <strong>HM BRAND SEAL</strong><br />
        <span>Pure Coimbatore Dispatch Verified</span>
      </div>
      <div class="sig">
        <div>For ${SELLER_INFO.legalName}</div>
        <div class="line">Authorized Signatory</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/** Prints ONLY the clean 1-page A4 GST Tax Invoice using a hidden iframe. */
export function printGstInvoice(order: InvoiceOrder): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const inv = buildGstInvoiceData(order);
  const logoUrl = `${window.location.origin}/images/brand_logo_gold_transparent.png`;
  const html = buildPrintableInvoiceHtml(inv, logoUrl);

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    iframe.remove();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => iframe.remove(), 1500);
    }, 250);
  };

  const img = doc.querySelector("img");
  if (img && !img.complete) {
    img.onload = triggerPrint;
    img.onerror = triggerPrint;
  } else {
    triggerPrint();
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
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

  pushText("%PDF-1.4\n");

  const startObj = (id: number) => {
    offsets[id] = byteLength;
    pushText(`${id} 0 obj\n`);
  };

  // 1: Catalog
  startObj(1);
  pushText("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // 2: Pages
  startObj(2);
  pushText("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  // 3: Page (A4 in points: 595.28 x 841.89)
  startObj(3);
  pushText(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n"
  );

  // 4: Image XObject
  startObj(4);
  pushText(
    `<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText("\nendstream\nendobj\n");

  // 5: Page Content Stream
  const contentStream = "q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n";
  startObj(5);
  pushText(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  // Cross-reference table
  const xrefOffset = byteLength;
  pushText("xref\n0 6\n");
  pushText("0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) {
    pushText(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const merged = new Uint8Array(byteLength);
  let pos = 0;
  for (const chunk of chunks) {
    merged.set(chunk, pos);
    pos += chunk.length;
  }
  return new Blob([merged], { type: "application/pdf" });
}

/** Generates and immediately downloads an A4 PDF GST Tax Invoice with the HM Brand logo. */
export async function downloadGstInvoicePdf(order: InvoiceOrder): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const inv = buildGstInvoiceData(order);

  const width = 1240;
  const height = 1754;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // White A4 background + outer gold border
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#C89B3C";
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Header Logo
  const logoImg = await loadImageElement(`${window.location.origin}/images/brand_logo_gold_transparent.png`);
  if (logoImg) {
    ctx.drawImage(logoImg, 72, 72, 130, 120);
  }

  // Seller Header Text
  const headerX = logoImg ? 222 : 72;
  ctx.fillStyle = "#9E1830";
  ctx.font = "bold 36px Georgia, serif";
  ctx.fillText(SELLER_INFO.brandName, headerX, 112);

  ctx.fillStyle = "#302923";
  ctx.font = "bold 19px Arial, sans-serif";
  ctx.fillText(SELLER_INFO.legalName, headerX, 142);

  ctx.fillStyle = "#4A3F35";
  ctx.font = "16px Arial, sans-serif";
  ctx.fillText(SELLER_INFO.address, headerX, 168);
  ctx.fillText(`Phone: ${SELLER_INFO.phone}  |  Email: ${SELLER_INFO.email}`, headerX, 192);

  ctx.fillStyle = "#9E1830";
  ctx.font = "bold 16px monospace";
  ctx.fillText(`GSTIN: ${SELLER_INFO.gstin}   |   HSN CODE: ${SELLER_INFO.hsnCode}`, headerX, 218);

  // Top-right Tax Invoice Box
  ctx.fillStyle = "#FAF7F0";
  ctx.fillRect(830, 72, 338, 152);
  ctx.strokeStyle = "#E5DAC8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(830, 72, 338, 152);

  ctx.fillStyle = "#9E1830";
  ctx.fillRect(968, 86, 182, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GST TAX INVOICE", 1059, 108);

  ctx.textAlign = "right";
  ctx.fillStyle = "#4A3F35";
  ctx.font = "15px Arial, sans-serif";
  ctx.fillText(`Invoice No: ${inv.invoiceNumber}`, 1150, 146);
  ctx.fillText(`Date: ${inv.orderDate}`, 1150, 172);
  ctx.fillStyle = "#15803D";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillText(inv.paymentStatusLabel, 1150, 200);
  ctx.textAlign = "left";

  // Header divider
  ctx.strokeStyle = "#9E1830";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(72, 244);
  ctx.lineTo(width - 72, 244);
  ctx.stroke();

  // Customer & Order Meta Box
  ctx.fillStyle = "#FFFDF8";
  ctx.fillRect(72, 268, width - 144, 188);
  ctx.strokeStyle = "#EAE1D3";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 268, width - 144, 188);

  ctx.fillStyle = "#9E1830";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillText("BILLED & SHIPPED TO:", 94, 298);
  ctx.fillText("ORDER & PAYMENT DETAILS:", 640, 298);

  ctx.fillStyle = "#302923";
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillText(inv.recipientName, 94, 330);

  ctx.fillStyle = "#4A3F35";
  ctx.font = "16px Arial, sans-serif";
  ctx.fillText(`${inv.recipientEmail}  |  ${inv.recipientPhone}`, 94, 356);
  const addrWrapped = wrapCanvasText(ctx, inv.fullAddress, 500).slice(0, 2);
  addrWrapped.forEach((line, i) => ctx.fillText(line, 94, 384 + i * 24));
  ctx.fillStyle = "#302923";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillText(`Place of Supply: ${inv.placeOfSupply}`, 94, 438);

  // Right meta column
  const metaRows: Array<[string, string]> = [
    ["Order Ref:", inv.orderNumber],
    ["Gateway:", inv.paymentMethod],
    ...(inv.razorpayPaymentId ? ([["Txn ID:", inv.razorpayPaymentId]] as Array<[string, string]>) : []),
    ["Origin:", `Coimbatore, TN (${SELLER_INFO.stateCode})`],
  ];
  metaRows.forEach(([k, v], i) => {
    const ry = 330 + i * 28;
    ctx.fillStyle = "#4A3F35";
    ctx.font = "16px Arial, sans-serif";
    ctx.fillText(k, 640, ry);
    ctx.fillStyle = "#111827";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "right";
    ctx.fillText(v, 1144, ry);
    ctx.textAlign = "left";
  });

  // Items Table Header
  let y = 486;
  ctx.fillStyle = "#FAF7F0";
  ctx.fillRect(72, y, width - 144, 46);
  ctx.strokeStyle = "#E5DAC8";
  ctx.strokeRect(72, y, width - 144, 46);

  ctx.fillStyle = "#302923";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillText("#", 90, y + 29);
  ctx.fillText("PRODUCT DESCRIPTION", 136, y + 29);
  ctx.fillText("HSN", 545, y + 29);
  ctx.fillText("QTY", 660, y + 29);
  ctx.textAlign = "right";
  ctx.fillText("RATE", 815, y + 29);
  ctx.fillText("TAXABLE", 940, y + 29);
  ctx.fillText("GST 5%", 1045, y + 29);
  ctx.fillText("TOTAL", 1152, y + 29);
  ctx.textAlign = "left";

  y += 46;
  inv.lines.slice(0, 14).forEach((line) => {
    const rowH = 54;
    ctx.strokeStyle = "#F0E9DD";
    ctx.strokeRect(72, y, width - 144, rowH);

    ctx.fillStyle = "#4A3F35";
    ctx.font = "16px monospace";
    ctx.fillText(String(line.index), 90, y + 32);

    ctx.fillStyle = "#111827";
    ctx.font = "bold 16px Arial, sans-serif";
    const nameClipped = line.name.length > 34 ? `${line.name.slice(0, 32)}..` : line.name;
    ctx.fillText(nameClipped, 136, y + 32);

    ctx.fillStyle = "#4A3F35";
    ctx.font = "15px monospace";
    ctx.fillText(line.hsn, 535, y + 32);
    ctx.font = "bold 16px Arial, sans-serif";
    ctx.fillText(String(line.qty), 670, y + 32);

    ctx.textAlign = "right";
    ctx.font = "16px monospace";
    ctx.fillText(formatInr(line.rate), 815, y + 32);
    ctx.fillText(formatInr(line.taxableValue), 940, y + 32);
    ctx.fillText(formatInr(line.gstAmount), 1045, y + 32);
    ctx.font = "bold 16px monospace";
    ctx.fillText(formatInr(line.total), 1152, y + 32);
    ctx.textAlign = "left";

    y += rowH;
  });

  // Summary section
  y += 30;
  ctx.fillStyle = "#FAF7F0";
  ctx.fillRect(72, y, 560, 195);
  ctx.strokeStyle = "#EAE1D3";
  ctx.strokeRect(72, y, 560, 195);

  ctx.fillStyle = "#4A3F35";
  ctx.font = "bold 14px Arial, sans-serif";
  ctx.fillText("AMOUNT IN WORDS:", 92, y + 32);
  ctx.fillStyle = "#9E1830";
  ctx.font = "bold 18px Georgia, serif";
  wrapCanvasText(ctx, inv.amountWords, 520)
    .slice(0, 2)
    .forEach((wl, idx) => ctx.fillText(wl, 92, y + 64 + idx * 26));

  ctx.fillStyle = "#4A3F35";
  ctx.font = "14px Arial, sans-serif";
  ctx.fillText("• Prices are inclusive of applicable 5% GST.", 92, y + 132);
  ctx.fillText("• Handcrafted in Peelamedu, Coimbatore, Tamil Nadu.", 92, y + 156);
  ctx.fillText("• Computer-generated official GST Tax Invoice.", 92, y + 180);

  // Totals Column
  const totals: Array<[string, string, boolean?]> = [
    ["Items Subtotal:", formatInr(inv.subtotal)],
    ...(inv.discountAmount > 0 ? ([["Coupon Discount:", `-${formatInr(inv.discountAmount)}`]] as Array<[string, string]>) : []),
    ["Delivery & Charges:", inv.shippingCost > 0 ? formatInr(inv.shippingCost) : "FREE"],
    ["Total Taxable Value:", formatInr(inv.taxableTotal)],
    ...(inv.isIntraState
      ? ([
          ["CGST (2.5% Incl.):", formatInr(inv.cgst)],
          ["SGST (2.5% Incl.):", formatInr(inv.sgst)],
        ] as Array<[string, string]>)
      : ([["IGST (5% Incl.):", formatInr(inv.igst)]] as Array<[string, string]>)),
    ["Grand Total (Incl. GST):", formatInr(inv.grandTotal), true],
  ];

  totals.forEach(([label, val, isGrand], idx) => {
    const ty = y + 26 + idx * 30;
    if (isGrand) {
      ctx.strokeStyle = "#C89B3C";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(670, ty - 20);
      ctx.lineTo(1168, ty - 20);
      ctx.stroke();
    }
    ctx.fillStyle = isGrand ? "#9E1830" : "#4A3F35";
    ctx.font = isGrand ? "bold 20px Georgia, serif" : "16px Arial, sans-serif";
    ctx.fillText(label, 670, ty + 6);
    ctx.textAlign = "right";
    ctx.font = isGrand ? "bold 22px monospace" : "bold 16px monospace";
    ctx.fillText(val, 1168, ty + 6);
    ctx.textAlign = "left";
  });

  // Footer Signature
  const footerY = height - 125;
  ctx.strokeStyle = "#EAE1D3";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, footerY - 35);
  ctx.lineTo(width - 72, footerY - 35);
  ctx.stroke();

  ctx.fillStyle = "#9E1830";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("HM BRAND · PURE COIMBATORE DISPATCH VERIFIED", 72, footerY + 10);
  ctx.fillStyle = "#4A3F35";
  ctx.font = "14px Arial, sans-serif";
  ctx.fillText("Thank you for welcoming HM Brand into your daily pooja.", 72, footerY + 34);

  ctx.textAlign = "right";
  ctx.fillStyle = "#302923";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`For ${SELLER_INFO.legalName}`, width - 72, footerY - 6);
  ctx.fillStyle = "#4A3F35";
  ctx.font = "15px Arial, sans-serif";
  ctx.fillText("Authorized Signatory", width - 72, footerY + 42);
  ctx.textAlign = "left";

  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const jpegBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    jpegBytes[i] = binary.charCodeAt(i);
  }

  const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, width, height);
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `HM-Tax-Invoice-${inv.invoiceNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
