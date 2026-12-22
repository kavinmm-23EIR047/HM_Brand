"use client";

import React from "react";
import { HelpCircle, PhoneCall } from "lucide-react";
import { useStore } from "@/components/store";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "@/lib/contact-info";
import { optimizeCloudinaryUrl } from "@/lib/products";

/** Compact support and trust strip shown directly below the main navigation. */
export function TickerBand() {
  const { dbBanners } = useStore();
  const fixedOffer = (dbBanners ?? [])
    .filter((banner: any) => banner.position === "PROMO_STRIP" && banner.isActive !== false)
    .filter((banner: any) => typeof (banner.desktopImage || banner.image) === "string" && (banner.desktopImage || banner.image).trim())
    .sort((a: any, b: any) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))[0];

  if (fixedOffer) {
    const desktopImage = optimizeCloudinaryUrl(fixedOffer.desktopImage || fixedOffer.image, 1600);
    const mobileImage = fixedOffer.mobileImage ? optimizeCloudinaryUrl(fixedOffer.mobileImage, 900) : undefined;
    const href = typeof fixedOffer.ctaLink === "string" && fixedOffer.ctaLink.startsWith("/") ? fixedOffer.ctaLink : "/shop";

    return (
      <section aria-label="Current offer" className="w-full overflow-hidden border-y border-brand-border bg-brand-surface-warm">
        <a href={href} className="block w-full" aria-label={fixedOffer.title || "View current offer"}>
          <picture className="block w-full">
            {mobileImage && <source media="(max-width: 767px)" srcSet={mobileImage} />}
            <img
              src={desktopImage}
              alt={fixedOffer.title || "HM Brand offer"}
              className="block h-auto w-full object-contain"
              loading="eager"
            />
          </picture>
        </a>
      </section>
    );
  }

  return (
    <div className="border-y border-brand-border bg-brand-surface-warm/80">
      <div className="page-container flex min-h-10 items-center justify-center gap-x-4 gap-y-1 py-2 text-[10px] font-semibold text-brand-primary sm:min-h-11 sm:justify-between sm:py-2.5 sm:text-xs">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
            <HelpCircle size={14} strokeWidth={2} />
          </span>
          <span className="truncate uppercase tracking-[0.08em] sm:tracking-[0.12em]">
            <span className="hidden min-[380px]:inline">Need help choosing? </span>
            <span className="min-[380px]:hidden">Need help? </span>
            Our team is here.
          </span>
        </div>

        <span className="hidden whitespace-nowrap text-brand-slate sm:inline">
          Pure ingredients <span className="mx-1.5 text-brand-accent">•</span> Hand-rolled in Coimbatore <span className="mx-1.5 text-brand-accent">•</span> Fast dispatch
        </span>

        <a
          href={`tel:${CONTACT_PHONE_TEL}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-primary px-3 py-1.5 font-bold text-white shadow-xs transition hover:bg-brand-primary-hover"
        >
          <PhoneCall size={13} strokeWidth={2} />
          <span className="hidden min-[380px]:inline">Call us</span>
          <span>{CONTACT_PHONE_DISPLAY}</span>
        </a>
      </div>
    </div>
  );
}
