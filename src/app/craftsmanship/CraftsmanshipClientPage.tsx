"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Reveal, SplitHeading } from "@/components/motion/reveal";
import { GALLERY_PHOTOS, PHOTO_DEALERSHIP } from "@/lib/workshop-gallery";
import { ActivityGallery } from "@/components/activity-gallery";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";

export default function CraftsmanshipClientPage() {
  return (
    <div className="flex min-h-screen w-full max-w-full flex-col justify-between overflow-x-clip bg-brand-surface font-sans text-brand-ink">
      <Navigation />

      <main className="w-full max-w-full overflow-x-clip">
        {/* 1. HERO */}
        <section className="border-b border-brand-border py-10 sm:py-16 lg:py-20">
          <div className="page-container">
            <div className="max-w-2xl">
              <span className="eyebrow">Our workshop · Peelamedu, Coimbatore</span>
              <SplitHeading
                as="h1"
                text="Slow, by hand, the old way."
                className="mt-3 font-brand text-3xl font-bold uppercase leading-[1.1] tracking-wide text-brand-heading sm:text-5xl"
              />
              <Reveal delay={0.2}>
                <p className="mt-5 text-base leading-relaxed text-brand-slate sm:text-lg">
                  There&rsquo;s no secret machine. Just good ingredients and patient hands.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 2. STALL DIARY */}
        <section className="bg-brand-surface-warm py-14 sm:py-20">
          <div className="page-container">
            <div className="mb-8 max-w-2xl sm:mb-10">
              <span className="eyebrow">Stall diary</span>
              <SplitHeading
                text="Out meeting the families we make it for"
                className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
              />
              <p className="mt-3 text-sm text-brand-slate sm:text-base">
                All {GALLERY_PHOTOS.length} photos are from fairs and exhibitions where we set up our stall. Tap any photo to see it bigger.
              </p>
            </div>

            <ActivityGallery photos={GALLERY_PHOTOS} />
          </div>
        </section>

        {/* 3. DEALERSHIP */}
        <section className="py-14 sm:py-20">
          <div className="page-container">
            <Reveal className="grid overflow-hidden border border-brand-ink lg:grid-cols-2">
              <div className="bg-brand-ink p-7 text-white sm:p-12">
                <span className="eyebrow !text-brand-accent">Shops, temples &amp; dealers</span>
                <h2 className="mt-3 font-brand text-2xl font-bold uppercase leading-tight tracking-wide sm:text-4xl">
                  We&rsquo;re open for dealership.
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                  Stock HM agarbatti, camphor, sambrani and dhoop in your store or temple. Call or message us and
                  we&rsquo;ll walk you through the range and wholesale prices.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Vanakkam HM Brand, I'd like to know about dealership and wholesale prices.")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-whatsapp min-h-12 gap-2 px-6 text-xs uppercase"
                    style={{ ["--btn-shadow" as string]: "var(--brand-accent)" }}
                  >
                    <MessageCircle size={15} /> WhatsApp us
                  </a>
                  <a href={`tel:${CONTACT_PHONE_TEL}`} className="btn-box min-h-12 !border-white px-6 text-xs">
                    <Phone size={14} /> {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>
              </div>
              <div className="relative min-h-[260px]">
                <Image
                  src={PHOTO_DEALERSHIP.src}
                  alt={PHOTO_DEALERSHIP.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <div className="mt-8 text-center">
              <Link href="/shop" className="link-line inline-flex items-center gap-2 text-sm uppercase tracking-[0.12em] text-brand-primary">
                Or just shop the range <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
