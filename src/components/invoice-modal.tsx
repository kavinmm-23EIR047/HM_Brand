"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Printer, Download, X, MapPin, ShieldCheck } from "lucide-react";
import {
  buildGstInvoiceData,
  downloadGstInvoicePdf,
  formatInr,
  printGstInvoice,
  SELLER_INFO,
  type InvoiceOrder,
} from "@/lib/gst-invoice";

export function InvoiceModal({
  order,
  isOpen,
  onClose,
}: {
  order: InvoiceOrder | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [downloading, setDownloading] = useState(false);

  if (!isOpen || !order) return null;

  const inv = buildGstInvoiceData(order);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(inv.fullAddress)}`;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadGstInvoicePdf(order);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="relative my-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#C89B3C]/30 bg-[#FFFDF8] shadow-2xl">
        {/* Modal Controls Bar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1D3] bg-[#F5EFE3] px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" />
            <h3 className="font-serif text-sm font-bold text-[#302923] sm:text-base">
              GST Tax Invoice: {inv.invoiceNumber}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#9E1830] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#7A1224] disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? "Preparing PDF..." : "Download PDF"}</span>
            </button>
            <button
              type="button"
              onClick={() => printGstInvoice(order)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#302923]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#302923] shadow-2xs transition-all hover:bg-[#FAF7F0]"
            >
              <Printer className="h-4 w-4 text-[#9E1830]" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-2 text-[#4A3F35] transition-colors hover:bg-black/5 hover:text-[#302923]"
              aria-label="Close invoice preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* GST Tax Invoice Preview Sheet */}
        <div className="bg-white p-5 font-sans text-[#302923] sm:p-9">
          {/* Header & Brand */}
          <div className="flex flex-col items-start justify-between gap-5 border-b-2 border-[#C89B3C]/40 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20">
                <Image
                  src="/images/brand_logo_gold_transparent.png"
                  alt="HM Brand Logo"
                  fill
                  sizes="80px"
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E1830]">
                  {SELLER_INFO.tagline}
                </span>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-[#302923] sm:text-3xl">
                  {SELLER_INFO.brandName}
                </h1>
                <p className="text-xs font-semibold text-[#302923]">{SELLER_INFO.legalName}</p>
                <p className="mt-0.5 text-xs text-[#4A3F35]">{SELLER_INFO.address}</p>
                <p className="text-xs text-[#4A3F35]">
                  <strong>Phone:</strong> {SELLER_INFO.phone} &bull; <strong>Email:</strong> {SELLER_INFO.email}
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#9E1830]">
                  GSTIN: {SELLER_INFO.gstin} &bull; HSN CODE: {SELLER_INFO.hsnCode}
                </p>
              </div>
            </div>

            <div className="w-full rounded-xl border border-[#EAE1D3] bg-[#FAF7F0] p-4 text-left sm:w-auto sm:min-w-[225px] sm:text-right">
              <span className="mb-1.5 inline-block rounded bg-[#9E1830] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                GST TAX INVOICE
              </span>
              <div className="text-xs text-[#4A3F35]">Invoice No:</div>
              <div className="font-mono text-sm font-bold text-[#302923]">{inv.invoiceNumber}</div>
              <div className="mt-1 text-xs text-[#4A3F35]">Invoice Date:</div>
              <div className="text-xs font-semibold text-[#302923]">{inv.orderDate}</div>
              <div className="mt-1 text-xs text-[#4A3F35]">Payment Status:</div>
              <div className="text-xs font-bold text-[#15803D]">{inv.paymentStatusLabel}</div>
            </div>
          </div>

          {/* Customer & Order Meta */}
          <div className="my-6 grid grid-cols-1 gap-6 rounded-xl border border-[#EAE1D3] bg-[#FFFDF8] p-4 sm:grid-cols-2">
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E1830]">
                <ShieldCheck className="h-3.5 w-3.5" /> Billed &amp; Shipped To
              </h4>
              <p className="text-sm font-bold text-[#302923]">{inv.recipientName}</p>
              <p className="mt-0.5 text-xs text-[#4A3F35]">
                {inv.recipientEmail} &bull; {inv.recipientPhone}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#302923]">{inv.fullAddress}</p>
              <p className="mt-1 text-xs font-semibold text-[#302923]">
                Place of Supply: {inv.placeOfSupply}
              </p>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#9E1830] hover:underline"
              >
                <MapPin className="h-3 w-3 text-[#C89B3C]" />
                <span>Verify Location on Google Maps &rarr;</span>
              </a>
            </div>

            <div className="sm:border-l sm:border-[#EAE1D3] sm:pl-6">
              <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#9E1830]">
                Order &amp; Tax Details
              </h4>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between border-b border-[#F5EFE3] py-0.5">
                  <span className="text-[#4A3F35]">Order Reference:</span>
                  <span className="font-mono font-bold">{inv.orderNumber}</span>
                </div>
                <div className="flex justify-between border-b border-[#F5EFE3] py-0.5">
                  <span className="text-[#4A3F35]">Payment Gateway:</span>
                  <span className="font-semibold">{inv.paymentMethod}</span>
                </div>
                {inv.razorpayPaymentId && (
                  <div className="flex justify-between border-b border-[#F5EFE3] py-0.5">
                    <span className="text-[#4A3F35]">Transaction ID:</span>
                    <span className="font-mono text-[11px]">{inv.razorpayPaymentId}</span>
                  </div>
                )}
                <div className="flex justify-between py-0.5">
                  <span className="text-[#4A3F35]">Dispatch Origin:</span>
                  <span className="font-semibold text-[#9E1830]">
                    Coimbatore, TN ({SELLER_INFO.stateCode})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Itemized GST Table */}
          <div className="my-6 overflow-x-auto">
            <table className="w-full overflow-hidden rounded-lg border border-[#EAE1D3] text-left text-xs">
              <thead className="border-b border-[#EAE1D3] bg-[#FAF7F0] font-serif text-[#302923]">
                <tr>
                  <th className="w-10 px-2.5 py-3 text-center">#</th>
                  <th className="px-3 py-3">Product &amp; HSN</th>
                  <th className="px-2.5 py-3 text-center">Qty</th>
                  <th className="px-2.5 py-3 text-right">Rate</th>
                  <th className="px-2.5 py-3 text-right">Taxable</th>
                  <th className="px-2.5 py-3 text-right">GST 5%</th>
                  <th className="px-3 py-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFE3]">
                {inv.lines.map((line) => (
                  <tr key={line.index} className="hover:bg-[#FFFDF8]">
                    <td className="px-2.5 py-3 text-center font-mono text-[#4A3F35]">{line.index}</td>
                    <td className="px-3 py-3 font-semibold text-[#302923]">
                      {line.name}
                      <span className="block font-mono text-[10px] font-normal text-[#4A3F35]">
                        HSN: {line.hsn}
                        {line.sku ? ` · SKU: ${line.sku}` : ""}
                      </span>
                    </td>
                    <td className="px-2.5 py-3 text-center font-bold text-[#302923]">{line.qty}</td>
                    <td className="px-2.5 py-3 text-right font-mono text-[#302923]">
                      {formatInr(line.rate)}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono text-[#4A3F35]">
                      {formatInr(line.taxableValue)}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono text-[#4A3F35]">
                      {formatInr(line.gstAmount)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-[#302923]">
                      {formatInr(line.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & GST Breakdown */}
          <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-[#EAE1D3] bg-[#FAF7F0] p-4 text-xs">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A3F35]">
                Amount in Words
              </span>
              <p className="font-serif text-sm font-bold italic text-[#9E1830]">{inv.amountWords}</p>
              <div className="mt-4 space-y-1 border-t border-[#EAE1D3] pt-3 text-[11px] text-[#4A3F35]">
                <p>&bull; All prices are inclusive of applicable 5% GST.</p>
                <p>&bull; Handcrafted in Peelamedu, Coimbatore, Tamil Nadu.</p>
                <p>&bull; Computer-generated official GST Tax Invoice by Jayam Associates.</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-[#F5EFE3] py-1">
                <span className="text-[#4A3F35]">Items Subtotal:</span>
                <span className="font-mono font-semibold">{formatInr(inv.subtotal)}</span>
              </div>
              {inv.discountAmount > 0 && (
                <div className="flex justify-between border-b border-[#F5EFE3] py-1 text-[#15803D]">
                  <span>Coupon Discount:</span>
                  <span className="font-mono font-semibold">-{formatInr(inv.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-b border-[#F5EFE3] py-1">
                <span className="text-[#4A3F35]">Delivery &amp; Charges:</span>
                <span className="font-semibold text-[#15803D]">
                  {inv.shippingCost > 0 ? formatInr(inv.shippingCost) : "FREE"}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F5EFE3] py-1">
                <span className="text-[#4A3F35]">Total Taxable Value:</span>
                <span className="font-mono font-semibold">{formatInr(inv.taxableTotal)}</span>
              </div>
              {inv.isIntraState ? (
                <>
                  <div className="flex justify-between border-b border-[#F5EFE3] py-1">
                    <span className="text-[#4A3F35]">CGST (2.5% Included):</span>
                    <span className="font-mono font-semibold">{formatInr(inv.cgst)}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#F5EFE3] py-1">
                    <span className="text-[#4A3F35]">SGST (2.5% Included):</span>
                    <span className="font-mono font-semibold">{formatInr(inv.sgst)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between border-b border-[#F5EFE3] py-1">
                  <span className="text-[#4A3F35]">IGST (5% Included):</span>
                  <span className="font-mono font-semibold">{formatInr(inv.igst)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-[#C89B3C] py-2 text-sm">
                <span className="font-serif font-bold text-[#302923]">Grand Total (Incl. GST):</span>
                <span className="font-mono text-base font-bold text-[#9E1830]">
                  {formatInr(inv.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Signatures & Seal */}
          <div className="mt-10 flex flex-col items-end justify-between gap-6 border-t border-[#EAE1D3] pt-6 text-xs sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-[#C89B3C] p-1 text-center">
                <span className="font-serif text-[9px] font-bold uppercase leading-tight text-[#9E1830]">
                  HM BRAND
                  <br />
                  SEAL
                </span>
              </div>
              <div>
                <p className="font-semibold text-[#302923]">Pure Coimbatore Dispatch Verified</p>
                <p className="text-[11px] text-[#4A3F35]">Batch packed with temple blessings</p>
              </div>
            </div>

            <div className="text-right">
              <p className="font-serif text-xs font-bold text-[#302923]">For {SELLER_INFO.legalName}</p>
              <div className="h-10" />
              <p className="border-t border-[#4A3F35]/40 pt-1 text-[11px] font-semibold text-[#4A3F35]">
                Authorized Signatory
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
