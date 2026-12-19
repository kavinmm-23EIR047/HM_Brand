"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Hand, Leaf, MessageCircle, PackageCheck, Phone, Store, Wind } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Reveal, RevealGroup, RevealItem, SplitHeading } from "@/components/motion/reveal";
import { GALLERY_PHOTOS, PHOTO_DEALERSHIP } from "@/lib/workshop-gallery";
import { ActivityGallery } from "@/components/activity-gallery";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";

const STEPS = [
  { icon: Leaf, title: "Blend", text: "Loban, guggul and dried flowers are ground and mixed with jigat into a soft paste." },
  { icon: Hand, title: "Roll", text: "The paste is rolled onto real bamboo sticks, evenly, so every stick burns the same." },
  { icon: Wind, title: "Dry", text: "Sticks rest on open racks and dry slowly, so the fragrance stays inside." },
  { icon: PackageCheck, title: "Check & pack", text: "Each batch is checked and counted, then sealed so it reaches you fresh." },
];

const DEALER_POINTS = ["Agarbatti, camphor, sambrani & dhoop", "Wholesale prices", "Shops & temples welcome"];

export default function CraftsmanshipClientPage() {
  return (
    <div className="flex min-h-screen w-full max-w-full flex-col justify-between overflow-x-clip bg-brand-surface font-sans text-brand-ink">
      <Navigation />

      <main className="w-full max-w-full overflow-x-clip">
        {/* 1. HERO + PROCESS */}
        <section className="border-b border-brand-border py-10 sm:py-16 lg:py-20">
          <div className="page-container">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <span className="eyebrow">Our workshop · Peelamedu, Coimbatore</span>
                <SplitHeading
                  as="h1"
                  text="Slow, by hand, the old way."
                  className="mt-3 font-brand text-3xl font-bold uppercase leading-[1.1] tracking-wide text-brand-heading sm:text-5xl"
                />
                <Reveal delay={0.2}>
                  <p className="mt-5 text-base leading-relaxed text-brand-slate sm:text-lg">
                    There&rsquo;s no secret machine. Just good ingredients, patient hands and four simple steps.
                    This is our floor on a normal working day: rolling at the back, fresh sticks drying out front.
                  </p>
                </Reveal>
              </div>
              <Reveal direction="left" delay={0.1} className="pb-3 pr-3 lg:col-span-6">
                <div className="photo-frame group relative aspect-[4/3] overflow-hidden">
                  <Image
                    src="/images/workshop/factory-floor.webp"
                    alt="HM workshop floor with agarbatti sticks drying in rows and workers at rolling stations"
                    fill
                    priority
                    quality={90}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                  />
                  <span className="frame-tag">Our workshop floor</span>
                </div>
              </Reveal>
            </div>

            {/* Steps */}
            <div className="relative mt-10 sm:mt-14">
              <RevealGroup stagger={0.12} className="grid grid-cols-2 auto-rows-fr gap-2.5 sm:gap-4">
                {STEPS.map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <RevealItem key={step.title} className="h-full min-w-0">
                      <div className="card-box group h-full p-3 sm:p-5">
                        <div className="flex items-center justify-between">
                          <span className="flex h-10 w-10 items-center justify-center bg-brand-primary text-white transition-transform duration-500 group-hover:-rotate-6 sm:h-14 sm:w-14">
                            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
                          </span>
                          <span className="font-brand text-2xl font-bold text-brand-border sm:text-4xl transition-colors duration-300 group-hover:text-brand-accent">
                            0{i + 1}
                          </span>
                        </div>
                        <h2 className="mt-3 font-brand text-sm font-bold uppercase tracking-wide text-brand-heading sm:mt-5 sm:text-lg">{step.title}</h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-brand-slate sm:mt-2 sm:text-sm">{step.text}</p>
                      </div>
                    </RevealItem>
                  );
                })}
              </RevealGroup>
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
                Expos, melas, evening pop-ups and even the supermarket shelf. Wherever you are, we try to be there too. Tap any photo to see it bigger.
              </p>
            </div>

            <ActivityGallery photos={GALLERY_PHOTOS} />
          </div>
        </section>

        {/* 3. DEALERSHIP */}
        <section className="py-14 sm:py-20">
          <div className="page-container">
            <Reveal className="relative overflow-hidden bg-brand-primary text-white">
              {/* soft gold kolam dots + glow for depth */}
              <span aria-hidden="true" className="kolam-dots pointer-events-none absolute inset-0 opacity-40" />
              <span aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-accent/25 blur-3xl" />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-brand-accent" />

              <div className="relative grid items-center gap-6 p-5 sm:p-8 md:grid-cols-12 md:gap-8 lg:gap-12 lg:p-10">
                <div className="md:col-span-7">
                  <div className="flex items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-2 border border-brand-accent/60 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent-soft sm:px-3 sm:text-[11px]">
                        <Store size={13} /> Shops, temples &amp; dealers
                      </span>
                      <h2 className="mt-3 font-brand text-xl font-bold uppercase leading-tight tracking-wide sm:text-3xl lg:text-4xl">
                        We&rsquo;re open for dealership.
                      </h2>
                    </div>
                    {/* Phones: small photo beside the heading keeps the card short */}
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden border-2 border-brand-accent md:hidden">
                      <Image
                        src={PHOTO_DEALERSHIP.src}
                        alt={PHOTO_DEALERSHIP.alt}
                        fill
                        quality={90}
                        sizes="96px"
                        className="object-cover object-[50%_20%]"
                      />
                    </div>
                  </div>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/85">
                    Want HM on your shelf or in your temple? Message us and we&rsquo;ll share the range and
                    wholesale prices.
                  </p>

                  <ul className="mt-4 hidden flex-wrap gap-2 sm:flex">
                    {DEALER_POINTS.map((point) => (
                      <li key={point} className="flex items-center gap-2 border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-brand-accent text-brand-ink">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex gap-2.5 sm:flex-wrap sm:gap-3">
                    <a
                      href={`https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Vanakkam HM Brand, I'd like to know about dealership and wholesale prices.")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-brand-accent bg-brand-accent px-3 sm:flex-none sm:px-5 text-xs font-bold uppercase tracking-[0.06em] text-brand-ink transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#fff]"
                    >
                      <MessageCircle size={15} /> WhatsApp us
                    </a>
                    <a
                      href={`tel:${CONTACT_PHONE_TEL}`}
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-white px-3 sm:flex-none sm:px-5 text-xs font-bold uppercase tracking-[0.06em] text-white transition duration-200 hover:bg-white hover:text-brand-primary"
                    >
                      <Phone size={14} />
                      <span className="whitespace-nowrap sm:hidden">Call us</span>
                      <span className="hidden whitespace-nowrap sm:inline">{CONTACT_PHONE_DISPLAY}</span>
                    </a>
                    <Link
                      href="/wholesale"
                      className="hidden min-h-11 items-center gap-1.5 px-2 text-xs font-bold uppercase tracking-[0.06em] text-brand-accent-soft underline-offset-4 hover:underline lg:inline-flex"
                    >
                      Wholesale enquiry form <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>

                <div className="hidden pb-3 pr-3 md:col-span-5 md:block">
                  <div className="photo-frame group relative aspect-[4/3] overflow-hidden !border-brand-accent">
                    <Image
                      src={PHOTO_DEALERSHIP.src}
                      alt={PHOTO_DEALERSHIP.alt}
                      fill
                      quality={90}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-[50%_20%] transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                    />
                    <span className="frame-tag !bg-brand-accent !text-brand-ink">At a trade fair</span>
                  </div>
                </div>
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
