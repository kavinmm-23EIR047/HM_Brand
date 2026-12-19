"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Reveal } from "@/components/motion/reveal";
import { HeroBannerSlider } from "./components/hero-banner-slider";
import { TickerBand } from "./components/ticker-band";
import { CategoryGrid } from "./components/category-grid";
import { BestsellerShowcase } from "./components/bestseller-showcase";
import { BentoPromos } from "./components/bento-promos";
import { DeliveryReachBanner } from "./components/delivery-reach-banner";
import { TrustStrip } from "./components/trust-strip";
import { Testimonials } from "./components/testimonials";
import { PartnersSlider } from "@/components/partners-showcase";
import { CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";

/**
 * Home page: a short, shop-first flow.
 * Hero → ticker → categories → bestsellers → map → partners → offers → promise → reviews → help.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full max-w-full flex-col justify-between overflow-x-clip bg-brand-surface font-sans text-brand-ink">
      <Navigation />

      <main className="w-full max-w-full overflow-x-clip">
        <HeroBannerSlider />
        <TickerBand />

        <CategoryGrid />

        <Reveal amount={0.05}>
          <BestsellerShowcase />
        </Reveal>

        <Reveal amount={0.1}>
          <DeliveryReachBanner />
        </Reveal>

        <PartnersSlider />

        <BentoPromos />

        <TrustStrip />

        <Reveal amount={0.1}>
          <Testimonials />
        </Reveal>

        {/* WhatsApp help band */}
        <section className="section-spacing">
          <div className="page-container">
            <Reveal className="group relative overflow-hidden bg-brand-ink px-5 py-7 text-white sm:px-10 sm:py-10">
              <span
                aria-hidden="true"
                className="kolam-dots pointer-events-none absolute inset-y-0 right-0 w-2/3 opacity-20 [mask-image:linear-gradient(270deg,black,transparent)]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-brand-accent transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100"
              />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <span className="eyebrow !text-brand-accent">Need help choosing?</span>
                  <h2 className="mt-2 font-brand text-xl font-bold uppercase leading-tight tracking-wide sm:text-3xl">
                    Talk to our Coimbatore team
                  </h2>
                  <p className="mt-2 text-sm text-white/70">Mon–Sat · 9am–7pm · Real people, honest suggestions.</p>
                </div>
                <a
                  href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Vanakkam HM Brand, I need help with an enquiry.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-whatsapp min-h-12 shrink-0 gap-2 px-6 text-xs uppercase"
                  style={{ ["--btn-shadow" as string]: "var(--brand-accent)" }}
                >
                  <MessageCircle size={16} />
                  Chat on WhatsApp
                  <ArrowRight size={14} className="btn-arrow" />
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
