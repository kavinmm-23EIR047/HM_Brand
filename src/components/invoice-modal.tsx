"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Printer, Download, X } from "lucide-react";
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

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadGstInvoicePdf(order);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-xs sm:p-6">
      <div className="relative my-auto max-h-[92vh] w-full max-w-[820px] overflow-y-auto border border-[#1F1A17] bg-white shadow-2xl">
        {/* Controls Bar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1D3] bg-[#FAF6EE] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#14532D]" />
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[#1F1A17] sm:text-sm">
              Invoice · {inv.invoiceNumber}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-[#9E1830] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#7A1224] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloading ? "Preparing PDF..." : "Download A4 PDF"}</span>
            </button>
            <button
              type="button"
              onClick={() => printGstInvoice(order)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#1F1A17]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#1F1A17] transition hover:bg-[#F5EFE3]"
            >
              <Printer className="h-3.5 w-3.5 text-[#9E1830]" />
              <span>Print A4</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer p-1.5 text-[#4A3F35] transition hover:bg-black/5 hover:text-[#1F1A17]"
              aria-label="Close invoice preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Clean Wave-Style A4 Invoice Sheet */}
        <div className="font-sans text-[#1F1A17]">
          {/* Solid Crimson Header Band */}
          <div className="flex flex-col justify-between gap-6 bg-[#9E1830] px-6 py-8 text-white sm:flex-row sm:items-start sm:px-10 sm:py-9">
            <div className="flex flex-col gap-3.5">
              <div className="relative h-16 w-16 overflow-hidden rounded-lg bg-white p-1.5">
                <Image
                  src="/images/hm-brand-logo.png"
                  alt="HM Brand Logo"
                  fill
                  sizes="64px"
                  className="object-contain p-1"
                  priority
                />
              </div>
              <h1 className="text-4xl font-bold leading-none tracking-tight text-white">
                Invoice
              </h1>
            </div>

            <div className="text-left text-xs leading-relaxed text-[#FBE9ED] sm:max-w-[300px] sm:text-right">
              <div className="text-lg font-bold text-white">{SELLER_INFO.brandName}</div>
              <div className="mb-1 text-xs font-semibold text-[#F0C969]">{SELLER_INFO.legalName}</div>
              <div>{SELLER_INFO.address}</div>
              <div>Phone: {SELLER_INFO.phone}</div>
              <div>{SELLER_INFO.email}</div>
              <div className="mt-1 font-mono text-[11px] font-semibold text-white">
                GSTIN: {SELLER_INFO.gstin}
              </div>
            </div>
          </div>

          {/* Bill To + Invoice Meta */}
          <div className="px-6 py-8 sm:px-10">
            <div className="flex flex-col justify-between gap-6 border-b border-[#D8CFC2] pb-6 sm:flex-row sm:items-start">
              <div className="max-w-sm space-y-0.5 text-xs text-[#302923]">
                <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#6B6259]">
                  Bill To:
                </div>
                <div className="text-base font-bold text-[#1F1A17]">{inv.recipientName}</div>
                <p>{inv.streetAddress}</p>
                <p>{inv.cityStateZip}</p>
                <p>Phone: {inv.recipientPhone}</p>
                <p>Email: {inv.recipientEmail}</p>
                <p className="pt-0.5 font-semibold text-[#1F1A17]">
                  Place of Supply: {inv.placeOfSupply}
                </p>
              </div>

              <div className="space-y-2.5 text-left sm:min-w-[210px] sm:text-right">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6259]">
                    Invoice #
                  </div>
                  <div className="font-mono text-xs font-bold text-[#1F1A17]">
                    {inv.invoiceNumber}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6259]">
                    Order #
                  </div>
                  <div className="font-mono text-xs font-bold text-[#1F1A17]">
                    {inv.orderNumber}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6259]">
                    Date
                  </div>
                  <div className="font-mono text-xs font-bold text-[#1F1A17]">
                    {inv.orderDate}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6259]">
                    Payment
                  </div>
                  <div className="font-mono text-xs font-bold text-[#14532D]">
                    {inv.paymentMethod} · {inv.paymentStatusLabel}
                  </div>
                </div>
                {inv.razorpayPaymentId && (
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6259]">
                      Transaction ID
                    </div>
                    <div className="font-mono text-[11px] font-bold text-[#1F1A17]">
                      {inv.razorpayPaymentId}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Minimalist Items Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#1F1A17] text-[10px] font-extrabold uppercase tracking-wider text-[#1F1A17]">
                    <th className="py-3 pr-3">Items</th>
                    <th className="w-24 px-2 py-3 text-center">HSN</th>
                    <th className="w-14 px-2 py-3 text-center">Qty</th>
                    <th className="w-24 px-2 py-3 text-right">Price</th>
                    <th className="w-16 px-2 py-3 text-right">Tax</th>
                    <th className="w-28 py-3 pl-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE5D8]">
                  {inv.lines.map((line) => (
                    <tr key={line.index}>
                      <td className="py-3.5 pr-3">
                        <div className="font-bold text-[#1F1A17]">{line.name}</div>
                        {line.sku && (
                          <div className="mt-0.5 font-mono text-[10px] text-[#6B6259]">
                            SKU: {line.sku}
                          </div>
                        )}
                      </td>
                      <td className="px-2 py-3.5 text-center font-mono text-[#6B6259]">{line.hsn}</td>
                      <td className="px-2 py-3.5 text-center text-[#1F1A17]">{line.qty}</td>
                      <td className="px-2 py-3.5 text-right font-mono text-[#1F1A17]">
                        {formatInr(line.rate)}
                      </td>
                      <td className="px-2 py-3.5 text-right font-mono text-[#6B6259]">5%</td>
                      <td className="py-3.5 pl-2 text-right font-mono font-bold text-[#1F1A17]">
                        {formatInr(line.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Clean Subtotal Breakdown */}
            <div className="ml-auto mt-5 w-full max-w-[280px] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#4A3F35]">
                <span>Subtotal</span>
                <span className="font-mono">{formatInr(inv.subtotal)}</span>
              </div>
              {inv.discountAmount > 0 && (
                <div className="flex justify-between font-semibold text-[#14532D]">
                  <span>Discount</span>
                  <span className="font-mono">-{formatInr(inv.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4A3F35]">
                <span>Delivery &amp; Fees</span>
                <span className="font-mono">
                  {inv.shippingCost > 0 ? formatInr(inv.shippingCost) : "FREE"}
                </span>
              </div>
              <div className="flex justify-between text-[#4A3F35]">
                <span>Taxable Value</span>
                <span className="font-mono">{formatInr(inv.taxableTotal)}</span>
              </div>
            </div>
          </div>

          {/* Signature Split Bottom Band */}
          <div className="grid grid-cols-1 sm:grid-cols-[1.45fr_1fr]">
            <div className="bg-[#FAF6EE] px-6 py-6 text-xs sm:px-10">
              <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1F1A17]">
                Notes:
              </div>
              <p className="font-bold text-[#9E1830]">{inv.amountWords}</p>
              <p className="mt-1.5 text-[11px] text-[#4A3F35]">
                All prices include applicable 5% GST (
                {inv.isIntraState
                  ? `CGST 2.5%: ${formatInr(inv.cgst)} · SGST 2.5%: ${formatInr(inv.sgst)}`
                  : `IGST 5%: ${formatInr(inv.igst)}`}
                ).
              </p>
              <p className="mt-1 text-[11px] text-[#4A3F35]">
                Computer-generated tax invoice by {SELLER_INFO.legalName}.
              </p>
            </div>

            <div className="flex flex-col items-end justify-center bg-[#9E1830] px-6 py-6 text-white sm:px-10">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#F0C969]">
                Total
              </span>
              <span className="mt-1 font-mono text-3xl font-extrabold text-white">
                {formatInr(inv.grandTotal)}
              </span>
            </div>
          </div>

          {/* Minimal Footer */}
          <div className="border-t border-[#ECE5D8] bg-white px-6 py-3.5 text-center text-[10.5px] text-[#6B6259]">
            {SELLER_INFO.brandName} · {SELLER_INFO.address} · {SELLER_INFO.phone} · hmagarbattis.com
          </div>
        </div>
      </div>
    </div>
  );
}
