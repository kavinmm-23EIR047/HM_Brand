"use client";

import { ArrowRight } from "lucide-react";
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

function WhatsAppLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const HELP_QUESTIONS = [
  "Which fragrance for daily pooja?",
  "Bulk order for a temple",
  "Where is my order?",
];

const whatsappLink = (text: string) =>
  `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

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
            <Reveal className="relative overflow-hidden bg-brand-primary px-4 py-5 text-white sm:px-8 sm:py-7">
              <span aria-hidden="true" className="kolam-dots pointer-events-none absolute inset-0 opacity-40" />
              <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-accent/25 blur-3xl" />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-brand-accent" />

              <div className="relative flex flex-wrap items-center gap-x-4 gap-y-4 sm:gap-x-6 lg:flex-nowrap">
                {/* WhatsApp logo */}
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white ring-4 ring-white/15 sm:h-20 sm:w-20">
                  <WhatsAppLogo className="h-7 w-7 sm:h-10 sm:w-10" />
                </span>

                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent-soft sm:text-[11px]">
                    Need help choosing?
                  </span>
                  <h2 className="mt-0.5 font-brand text-base font-bold uppercase leading-tight tracking-wide sm:text-2xl">
                    Talk to our Coimbatore team
                  </h2>
                  <p className="mt-1 text-xs text-white/80 sm:text-sm">Mon–Sat · 9am–7pm · Real people, honest suggestions.</p>

                  <div className="mt-3 hidden flex-wrap gap-2 sm:flex">
                    {HELP_QUESTIONS.map((q) => (
                      <a
                        key={q}
                        href={whatsappLink(q)}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-brand-accent hover:bg-brand-accent hover:text-brand-ink"
                      >
                        {q}
                      </a>
                    ))}
                  </div>
                </div>

                <a
                  href={whatsappLink("Vanakkam HM Brand, I need help with an enquiry.")}
                  target="_blank"
                  rel="noreferrer"
                  className="group/btn inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 border border-brand-accent bg-brand-accent px-5 text-xs font-bold uppercase tracking-[0.06em] text-brand-ink transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#fff] sm:w-auto lg:min-h-12 lg:px-6"
                >
                  <WhatsAppLogo className="h-4 w-4" />
                  Chat on WhatsApp
                  <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-0.5" />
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
