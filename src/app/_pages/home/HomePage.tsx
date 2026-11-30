"use client";

import { ArrowRight, Clock, MessageCircle, ShieldCheck } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { MascotArt } from "@/components/mascot-art";
import { Reveal } from "@/components/motion/reveal";
import { CategoryStrip } from "./components/category-strip";
import { HeroBannerSlider } from "./components/hero-banner-slider";
import { TrustStrip } from "./components/trust-strip";
import { BentoPromos } from "./components/bento-promos";
import { DeliveryReachBanner } from "./components/delivery-reach-banner";
import { Testimonials } from "./components/testimonials";
import { OurStorySection } from "./components/our-story-section";
import { WorkshopShowcase } from "./components/workshop-showcase";
import { BestsellerShowcase } from "./components/bestseller-showcase";
import { CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-surface-alt text-brand-ink flex flex-col justify-between w-full max-w-full overflow-x-clip font-sans">
      {/* 1. ANNOUNCEMENT BAR & NAVBAR */}
      <Navigation />

      <main className="w-full max-w-full overflow-x-clip">
        {/* 2. HERO CAROUSEL — above the fold, so it renders without a scroll reveal */}
        <HeroBannerSlider />

        {/* 3. VISUAL CATEGORY NAVIGATION */}
        <Reveal amount={0.1}>
          <CategoryStrip />
        </Reveal>

        {/* 4. BESTSELLERS PRODUCT SHOWCASE */}
        <Reveal amount={0.08}>
          <BestsellerShowcase />
        </Reveal>

        {/* 5. BENTO PROMO GRID */}
        <Reveal amount={0.1}>
          <BentoPromos />
        </Reveal>

        {/* 6. DELIVERY REACH BANNER */}
        <Reveal amount={0.1}>
          <DeliveryReachBanner />
        </Reveal>

        {/* 7. THE HM PURITY PROMISE */}
        <TrustStrip />

        {/* 8. CUSTOMER REVIEWS */}
        <Reveal amount={0.1}>
          <Testimonials />
        </Reveal>

        {/* 9. BRAND STORY & CRAFTSMANSHIP */}
        <OurStorySection />

        {/* 10. WORKSHOP SHOWCASE */}
        <Reveal amount={0.1}>
          <WorkshopShowcase />
        </Reveal>

        {/* 11. WHATSAPP CONCIERGE CTA */}
        <section className="bg-brand-surface-alt py-6 sm:py-10">
          <div className="page-container">
            <Reveal className="group relative overflow-hidden rounded-2xl border border-brand-border bg-white p-4 sm:p-6 lg:px-8 lg:py-6 shadow-2xs hover-lift">
              {/* Aval-style Kolam Dot & Soft Gold Wash */}
              <span
                aria-hidden="true"
                className="kolam-dots pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-30 [mask-image:linear-gradient(270deg,black,transparent)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-accent-soft/70 blur-2xl"
              />

              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 lg:gap-8">
                {/* Left: mascot + copy */}
                <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 flex-1">
                  <MascotArt mood="vanakkam" size={72} className="shrink-0 hidden min-[380px]:flex sm:hidden" />
                  <MascotArt mood="vanakkam" size={96} className="shrink-0 hidden sm:flex" />
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#CBE0B5] bg-[#EAF5EC] text-[#14532D] min-[380px]:hidden">
                    <MessageCircle className="h-5 w-5" strokeWidth={2} />
                  </div>

                  <div className="min-w-0">
                    <span className="font-brand text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#14532D] block">
                      Talk to a real person
                    </span>
                    <h2 className="mt-0.5 font-brand text-base sm:text-xl font-bold uppercase tracking-wide text-brand-heading leading-tight">
                      Not sure which fragrance suits your pooja?
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-brand-slate leading-snug max-w-xl">
                      Message us on WhatsApp. Someone from our Coimbatore team will reply with honest suggestions for your home, your temple or a gift.
                    </p>
                  </div>
                </div>

                {/* Middle: hours & origin */}
                <div className="hidden md:flex flex-col gap-2 border-l border-brand-border pl-6 shrink-0 text-xs font-medium text-brand-slate">
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-[#14532D] shrink-0" />
                    <span>Mon&ndash;Sat &middot; 9am&ndash;7pm</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={15} className="text-brand-primary shrink-0" />
                    <span>Answered by our own team</span>
                  </div>
                </div>

                {/* Right: action */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-brand-border/70">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-gray md:hidden">
                    <Clock size={12} className="text-[#14532D] shrink-0" />
                    <span>Mon&ndash;Sat &middot; 9am&ndash;7pm</span>
                  </span>
                  <a
                    href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Vanakkam HM Brand, I need help with an enquiry.")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-whatsapp btn-aval inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] text-white font-sans font-semibold text-xs uppercase tracking-wider px-5 py-2.5 shadow-2xs active:scale-[0.98] whitespace-nowrap cursor-pointer ml-auto"
                  >
                    <MessageCircle size={14} className="shrink-0" />
                    <span>Chat on WhatsApp</span>
                    <ArrowRight size={13} className="shrink-0 arrow" />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* 12. FOOTER */}
      <Footer />
    </div>
  );
}
