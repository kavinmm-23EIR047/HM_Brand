"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Printer, Download, X } from "lucide-react";
import {
  downloadGstInvoicePdf,
  getInvoiceHtml,
  printGstInvoice,
  resolveInvoice,
  type InvoiceOrder,
} from "@/lib/gst-invoice";

/**
 * Invoice preview. The sheet is the exact HTML document used for printing,
 * so what the customer sees here is what lands on paper and in the PDF.
 */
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
  const [frameHeight, setFrameHeight] = useState(1100);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const html = useMemo(() => (isOpen && order ? getInvoiceHtml(order) : ""), [isOpen, order]);
  const invoiceNumber = useMemo(() => (order ? resolveInvoice(order).invoiceNumber : ""), [order]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !order) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadGstInvoicePdf(order);
    } finally {
      setDownloading(false);
    }
  };

  const fitFrame = () => {
    const doc = frameRef.current?.contentDocument;
    if (doc?.body) setFrameHeight(Math.max(600, doc.documentElement.scrollHeight + 8));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Tax invoice ${invoiceNumber}`}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94vh] w-full max-w-[860px] flex-col overflow-hidden border border-[#1F1A17] bg-[#F4F1EC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1D3] bg-white px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9E1830]">GST tax invoice</p>
            <h3 className="truncate font-mono text-xs font-bold text-[#1F1A17] sm:text-sm">{invoiceNumber}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-[#9E1830] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#7A1224] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloading ? "Preparing PDF…" : "Download PDF"}</span>
            </button>
            <button
              type="button"
              onClick={() => printGstInvoice(order)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#1F1A17]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#1F1A17] transition hover:bg-[#F5EFE3]"
            >
              <Printer className="h-3.5 w-3.5 text-[#9E1830]" />
              <span>Print</span>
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

        <div className="overflow-y-auto">
          <iframe
            ref={frameRef}
            title={`Tax invoice ${invoiceNumber}`}
            srcDoc={html}
            onLoad={fitFrame}
            className="block w-full border-0"
            style={{ height: frameHeight }}
          />
        </div>
      </div>
    </div>
  );
}
