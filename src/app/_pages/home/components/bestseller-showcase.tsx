"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/store";
import type { Product } from "@/lib/products";
import { ProductCard } from "@/app/product/[slug]/_components/ProductCard";
import { SectionHeader } from "./section-header";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "agarbatti", label: "Agarbatti" },
  { id: "camphor", label: "Camphor" },
  { id: "dhoop", label: "Dhoop" },
  { id: "cone", label: "Cones" },
  { id: "havan", label: "Havan Cups" },
  { id: "sambrani", label: "Sambrani" },
  { id: "pooja", label: "Pooja" },
  { id: "gift", label: "Gift Sets" },
  { id: "family", label: "Family Pack" },
];

const TAB_CATEGORY_KEYWORDS: Record<string, string[]> = {
  agarbatti: ["agarbatti"],
  camphor: ["camphor"],
  dhoop: ["dhoop"],
  cone: ["incense cone", "cone"],
  havan: ["havan cup", "chandan cup"],
  sambrani: ["sambrani powder", "sambhrani powder"],
  pooja: ["pooja essential"],
  gift: ["gift set"],
  family: ["family pack"],
};

const PAGE_SIZE = 8;
const EASE = [0.22, 1, 0.36, 1] as const;

function productMatchesTab(product: Product, tabId: string): boolean {
  if (tabId === "all") return true;
  const keywords = TAB_CATEGORY_KEYWORDS[tabId] || [tabId.toLowerCase()];
  const labels = [product.category, ...(Array.isArray((product as any).categoryLabels) ? (product as any).categoryLabels : [])]
    .filter(Boolean)
    .map((label: string) => label.toLowerCase());
  return labels.some((label) => keywords.some((kw) => label.includes(kw)));
}

export function BestsellerShowcase() {
  const { dbProducts, isInitialDataLoading } = useStore();
  const [activeTab, setActiveTab] = useState("all");
  const reduce = useReducedMotion();

  const visibleTabs = useMemo(() => {
    if (!dbProducts?.length) return FILTER_TABS;
    return FILTER_TABS.filter((tab) => tab.id === "all" || dbProducts.some((p) => productMatchesTab(p, tab.id)));
  }, [dbProducts]);

  const products = useMemo(
    () => (dbProducts ?? []).filter((p) => productMatchesTab(p, activeTab)).slice(0, PAGE_SIZE),
    [dbProducts, activeTab]
  );

  if (!dbProducts?.length) {
    if (!isInitialDataLoading) return null;
    return (
      <section aria-label="Loading popular products" aria-busy="true" className="section-spacing">
        <div className="page-container">
          <div className="mb-6 h-8 w-2/3 max-w-md animate-pulse bg-brand-border/50" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="border border-brand-border bg-white">
                <div className="aspect-square animate-pulse bg-brand-border/40" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-1/3 animate-pulse bg-brand-border/40" />
                  <div className="h-4 w-4/5 animate-pulse bg-brand-border/40" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-spacing">
      <div className="page-container">
        <SectionHeader
          eyebrow="Bestsellers"
          title="Most loved by families"
          action={
            <Link
              href="/shop"
              className="btn-box min-h-10 shrink-0 px-4 py-2 text-[11px] sm:px-5 sm:text-xs"
            >
              Shop all <ArrowRight size={14} className="btn-arrow" />
            </Link>
          }
        />

        {/* Filter tabs: box segments with a sliding crimson fill */}
        <LayoutGroup id="bestseller-tabs">
          <div
            role="tablist"
            aria-label="Filter bestsellers by category"
            className="scrollbar-none -mx-4 mb-5 flex gap-0 overflow-x-auto px-4 sm:mx-0 sm:mb-7 sm:px-0"
          >
            <div className="flex border border-brand-border bg-white">
              {visibleTabs.map((tab) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative h-10 shrink-0 cursor-pointer whitespace-nowrap border-r border-brand-border px-3.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors last:border-r-0 sm:h-11 sm:px-5 sm:text-xs ${
                      active ? "text-white" : "text-brand-ink hover:bg-brand-surface-warm hover:text-brand-primary"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="bestseller-tab-fill"
                        transition={{ type: "spring", stiffness: 480, damping: 38 }}
                        className="absolute inset-0 bg-brand-primary"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </LayoutGroup>

        {/* Animated product grid: cards reflow with layout animation when filtering */}
        <motion.ul layout={!reduce} className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {products.map((product, index) => (
              <motion.li
                key={product.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                transition={{ duration: 0.5, delay: reduce ? 0 : index * 0.045, ease: EASE }}
                className="min-w-0"
              >
                <ProductCard product={product} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {products.length === 0 && (
          <p className="border border-dashed border-brand-border py-12 text-center text-sm text-brand-slate">
            Nothing in this category yet.
          </p>
        )}
      </div>
    </section>
  );
}
