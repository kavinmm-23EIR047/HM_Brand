"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, Plus, ShoppingBag, Star } from "lucide-react";
import { useStore } from "@/components/store";
import { hasProductRating, type Product } from "@/lib/products";
import { SacredDiyaSvg } from "@/components/sacred-icons";
import { ProductKeyFeatures } from "@/components/product-key-features";
import { ProductImage } from "@/components/product-image";

const FALLBACK_IMAGE = "/images/products/hm_glory_agarbatti.jpg";

function parseMrp(mrp?: string) {
  if (!mrp) return 0;
  return parseFloat(mrp.replace(/[^0-9.]/g, "")) || 0;
}

/**
 * The single product card used across the storefront (home grid, related
 * products, wishlist). Sharp box frame, gold rule on hover, image zoom and a
 * desktop slide-up quick-add bar.
 */
export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { add, toggleWishlist, isInWishlist, appliedCoupon } = useStore();
  const wishlisted = isInWishlist(product.slug);
  const image = product.image || product.images?.[0]?.url;

  const isCouponAppliedForProduct = Boolean(
    product.couponCode && appliedCoupon?.code.toUpperCase() === product.couponCode.toUpperCase()
  );

  let singleDiscount = 0;
  if (isCouponAppliedForProduct && appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      singleDiscount = Math.round((product.price * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.discountAmount) {
      singleDiscount = Math.min(product.price, appliedCoupon.discountAmount);
    }
  }

  const effectivePrice = Math.max(0, product.price - singleDiscount);
  const mrpValue = parseMrp(product.mrp);
  const discountPercent =
    mrpValue > 0 && effectivePrice > 0 && mrpValue > effectivePrice
      ? Math.round(((mrpValue - effectivePrice) / mrpValue) * 100)
      : 0;
  const showMrp = Boolean(product.mrp && product.mrp !== `₹${product.price}`);
  const subtitle = product.subCategory || product.category;

  return (
    <article className="card-box group h-full">
      {/* Image */}
      <div
        className="relative aspect-square w-full shrink-0 overflow-hidden border-b border-brand-border bg-brand-surface-warm/40"
        onPointerMove={(e) => {
          // Close-up zoom follows the cursor, so the box under the mouse fills the frame
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--zx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
          e.currentTarget.style.setProperty("--zy", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty("--zx");
          e.currentTarget.style.removeProperty("--zy");
        }}
      >
        <Link href={`/product/${product.slug}`} className="relative block h-full w-full" aria-label={`View ${product.name}`}>
          {image ? (
            <ProductImage
              src={image}
              alt={product.name}
              sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 25vw"
              fallbackSrc={FALLBACK_IMAGE}
              className="h-full w-full object-cover [transform-origin:var(--zx,50%)_var(--zy,45%)] [transition:transform_700ms_cubic-bezier(.22,1,.36,1),transform-origin_300ms_ease-out] group-hover:scale-[1.07] [@media(hover:hover)]:group-hover:scale-[1.5]"
            />
          ) : (
            <div className="flex h-full w-full select-none flex-col items-center justify-center bg-brand-surface-warm p-4 text-center">
              <SacredDiyaSvg className="h-11 w-11 text-brand-primary/80 transition-transform duration-500 group-hover:scale-110" />
              <p className="mt-2.5 text-xs font-bold uppercase tracking-wider text-brand-primary">HM Brand</p>
              <p className="mt-0.5 text-[11px] text-brand-slate">{subtitle || "Pooja essentials"}</p>
            </div>
          )}
        </Link>

        {/* Badges, stacked top-left */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 flex max-w-[calc(100%-3rem)] flex-col items-start gap-1">
          {product.badge && (
            <span className="max-w-full truncate bg-brand-primary px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white sm:text-[11px]">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-brand-accent px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-ink sm:text-[11px]">
              {discountPercent}% off
            </span>
          )}
        </div>

        {/* Wishlist: square icon button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          animate={wishlisted ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.slug);
          }}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="icon-box absolute right-2 top-2 z-10 h-8 w-8 bg-white/95 sm:h-9 sm:w-9"
        >
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill={wishlisted ? "currentColor" : "none"} />
        </motion.button>

        {/* Desktop quick-add bar slides up from the image edge */}
        {product.inStock && (
          <div className="absolute inset-x-0 bottom-0 z-10 translate-y-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 max-lg:hidden">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                add(product);
              }}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 bg-brand-ink text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-brand-primary"
            >
              <Plus size={14} strokeWidth={2.5} />
              Quick add
            </button>
          </div>
        )}

        {!product.inStock && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-brand-ink/85 py-2 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-white">
            Sold out
          </div>
        )}
      </div>

      {/* Details: every row has a fixed height so all cards in a grid line up evenly */}
      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-4">
        <p className="h-4 truncate text-[10px] font-bold uppercase leading-4 tracking-[0.14em] text-brand-accent sm:text-[11px]">
          {subtitle || " "}
        </p>

        <Link href={`/product/${product.slug}`} className="mt-1">
          <h3 className="line-clamp-2 break-words font-sans sm:h-[2.6em] text-[14px] font-semibold leading-[1.3] text-brand-heading transition-colors group-hover:text-brand-primary sm:text-[15px]">
            {product.name}
          </h3>
        </Link>

        <div className={`mt-1 flex h-4 items-center gap-1 text-xs ${hasProductRating(product) || (product.bundleQuantity ?? 0) > 1 ? "" : "max-sm:hidden"}`}>
          {hasProductRating(product) ? (
            <>
              <Star size={12} fill="currentColor" className="text-brand-accent" />
              <span className="font-bold text-brand-heading">{product.rating.toFixed(1)}</span>
              <span className="text-brand-slate">({product.reviewCount})</span>
            </>
          ) : Boolean(product.bundleQuantity && product.bundleQuantity > 1) ? (
            <span className="truncate text-[11px] font-semibold text-brand-primary">
              {product.bundleQuantity}-box bundle · ₹{Math.round(effectivePrice / (product.bundleQuantity || 1))}/box
            </span>
          ) : null}
        </div>

        <ProductKeyFeatures features={product.keyFeatures} variant="grid" />

        {/* Price + action */}
        <div className="mt-auto flex min-w-0 items-center justify-between gap-2 pt-2.5 sm:pt-3">
          <div className="min-w-0">
            {effectivePrice > 0 ? (
              <div className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="font-price text-[17px] font-bold leading-none text-brand-ink sm:text-lg">
                  ₹{effectivePrice}
                </span>
                {showMrp && (
                  <span className="font-price text-[11px] font-medium text-brand-slate/80 line-through sm:text-xs">
                    {product.mrp}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-primary">
                {product.subCategory?.toLowerCase().includes("exclusive") ? "Exclusive" : "Price on request"}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!product.inStock) return;
              add(product);
              router.push("/cart");
            }}
            disabled={!product.inStock}
            aria-label={product.inStock ? `Add ${product.name} to cart` : `${product.name} is sold out`}
            className="btn-primary !gap-1.5 !px-3 !py-2 shrink-0 text-[11px] uppercase sm:!px-3.5 sm:text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag size={14} />
            <span className="hidden min-[380px]:inline">{product.inStock ? "Add" : "Sold out"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
