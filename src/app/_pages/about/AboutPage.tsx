"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, MessageCircle, X } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { RitualArt, type Kind } from "@/components/illustrations/RitualArt";
import { Reveal, RevealGroup, RevealItem, SplitHeading } from "@/components/motion/reveal";
import { GALLERY_PHOTOS, PHOTO_HELPING, PHOTO_KHADI, PHOTO_STICKS, PHOTO_TEAM } from "@/lib/workshop-gallery";
import { ActivityGallery } from "@/components/activity-gallery";
import { AboutPartnersSection } from "@/components/partners-showcase";
import { CONTACT_WHATSAPP_NUMBER } from "@/lib/contact-info";

const MAKES: { name: string; line: string; href: string; art: Kind }[] = [
  { name: "Agarbatti", line: "Rolled on real bamboo, in the fragrances you grew up with.", href: "/shop?category=agarbatti", art: "incense" },
  { name: "Camphor", line: "Pure Bhimseni camphor that burns clean for aarti.", href: "/shop?category=camphor", art: "camphor" },
  { name: "Sambrani", line: "Cup sambrani and powder for that thick, soft temple smoke.", href: "/shop?category=sambrani-powder", art: "sambrani-powder" },
  { name: "Dhoop Sticks", line: "Bambooless dhoop for a slow, deep fragrance.", href: "/shop?category=dhoop-stick", art: "dhoop-stick" },
];

const IN_THE_PACKET = ["Loban and guggul tree resins", "Dried flower and herb powders", "Natural jigat bark binder", "Real bamboo sticks"];
const NEVER_IN_IT = ["Charcoal dust to make it burn faster", "Sharp synthetic perfume", "Chemical solvents", "Anything we wouldn't light at home"];

export default function AboutPage() {
  const whatsapp = `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Vanakkam HM Brand, I read your story and have a question."
  )}`;

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col justify-between overflow-x-clip bg-brand-surface font-sans text-brand-ink">
      <Navigation />

      <main className="w-full max-w-full overflow-x-clip">
        {/* 1. HERO */}
        <section className="border-b border-brand-border py-10 sm:py-16 lg:py-20">
          <div className="page-container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="eyebrow">Our story</span>
              <SplitHeading
                as="h1"
                text="Incense you can sit next to."
                className="mt-3 font-brand text-3xl font-bold uppercase leading-[1.1] tracking-wide text-brand-heading sm:text-5xl"
              />
              <Reveal delay={0.2}>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-brand-slate sm:text-lg">
                  We&rsquo;re a small team in Peelamedu, Coimbatore. We make agarbatti, camphor, sambrani and dhoop
                  for the pooja room: the kind of smoke your amma and your kids can sit beside without coughing.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/shop" className="btn-primary min-h-12 gap-2 px-6 text-xs uppercase">
                    Shop our range <ArrowRight size={15} className="btn-arrow" />
                  </Link>
                  <Link href="/craftsmanship" className="btn-box min-h-12 px-6 text-xs">
                    How we make it
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Photo mosaic: three real activity photos, one framed in gold */}
            <Reveal
              direction="left"
              className="grid h-[380px] grid-cols-5 grid-rows-2 gap-3 pb-3 pr-3 min-[480px]:h-[460px] sm:gap-4 lg:h-[520px]"
            >
              <div className="photo-frame group relative col-span-3 row-span-2 overflow-hidden">
                <Image src={PHOTO_TEAM.src} alt={PHOTO_TEAM.alt} fill priority sizes="(max-width: 1024px) 60vw, 30vw" className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
                <span className="frame-tag">Our team</span>
              </div>
              <div className="group relative col-span-2 overflow-hidden border border-brand-ink bg-brand-ink">
                <Image src={PHOTO_STICKS.src} alt={PHOTO_STICKS.alt} fill sizes="(max-width: 1024px) 40vw, 20vw" className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
                <span className="frame-tag">Lit to smell</span>
              </div>
              <div className="group relative col-span-2 overflow-hidden border border-brand-ink bg-brand-ink">
                <Image src={PHOTO_KHADI.src} alt={PHOTO_KHADI.alt} fill sizes="(max-width: 1024px) 40vw, 20vw" className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
                <span className="frame-tag">Khadi India expo</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 2. A NOTE FROM US */}
        <section className="py-14 sm:py-20">
          <div className="page-container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-7">
              <span className="eyebrow">Why we started</span>
              <blockquote className="mt-5 border-l-4 border-brand-primary pl-5 font-brand text-xl font-bold leading-snug text-brand-heading sm:pl-7 sm:text-3xl">
                &ldquo;If you&rsquo;ve ever opened a window because the agarbatti was too much, you already know why we
                exist.&rdquo;
              </blockquote>
              <div className="mt-8 space-y-4 text-base leading-relaxed text-brand-slate">
                <p>
                  Most of us grew up with agarbatti burning every morning. Somewhere along the way, a lot of it started
                  to smell sharp, leave black marks on the wall and give people headaches.
                </p>
                <p>
                  So we went back to what our grandparents used: loban, guggul, flower powders and real bamboo. No
                  charcoal dust to make it burn faster. No strong perfume to cover it up.
                </p>
                <p>It takes a little longer to make it this way. We think your pooja is worth it.</p>
              </div>
              <p className="mt-8 font-script text-2xl text-brand-primary">&mdash; Everyone at HM Brand, Peelamedu</p>
            </Reveal>

            {/* Photo: a real moment at our stall */}
            <Reveal direction="left" delay={0.15} className="pb-3 pr-3 lg:col-span-5">
              <div className="photo-frame group relative aspect-[4/5] overflow-hidden sm:aspect-[4/3] lg:aspect-[4/5]">
                <Image
                  src={PHOTO_HELPING.src}
                  alt={PHOTO_HELPING.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
                />
                <span className="frame-tag">{PHOTO_HELPING.caption}</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 3. WHAT WE MAKE */}
        <section className="border-y border-brand-border bg-brand-surface-warm py-14 sm:py-20">
          <div className="page-container">
            <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
              <div>
                <span className="eyebrow">What we make</span>
                <SplitHeading
                  text="Four things, made well"
                  className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
                />
              </div>
            </div>

            <RevealGroup stagger={0.08} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {MAKES.map((item) => (
                <RevealItem key={item.name} className="h-full">
                  <Link
                    href={item.href}
                    className="tile-sweep group flex h-full flex-col border border-brand-border bg-white p-3 transition-colors hover:border-brand-primary sm:p-5"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-brand-primary">
                      <RitualArt
                        kind={item.art}
                        className="h-full w-full p-2 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <h3 className="font-brand text-sm font-bold uppercase tracking-wide text-brand-heading transition-colors group-hover:text-white sm:text-lg">
                        {item.name}
                      </h3>
                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-brand-primary transition-all duration-300 group-hover:rotate-45 group-hover:text-brand-accent"
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-brand-slate transition-colors group-hover:text-white/80 sm:text-sm">
                      {item.line}
                    </p>
                  </Link>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* 4. IN / OUT */}
        <section className="py-14 sm:py-20">
          <div className="page-container">
            <div className="mb-8 max-w-xl sm:mb-10">
              <span className="eyebrow">Honest ingredients</span>
              <SplitHeading
                text="What goes in. What never does."
                className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
              />
            </div>

            <RevealGroup stagger={0.15} className="grid gap-px border border-brand-border bg-brand-border md:grid-cols-2">
              <RevealItem className="bg-white p-6 sm:p-10">
                <h3 className="flex items-center gap-3 font-brand text-lg font-bold uppercase tracking-wide text-brand-forest">
                  <span className="flex h-8 w-8 items-center justify-center bg-brand-forest text-white">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  In every packet
                </h3>
                <ul className="mt-6 divide-y divide-brand-border">
                  {IN_THE_PACKET.map((t) => (
                    <li key={t} className="py-3 text-sm text-brand-ink sm:text-base">{t}</li>
                  ))}
                </ul>
              </RevealItem>
              <RevealItem className="bg-white p-6 sm:p-10">
                <h3 className="flex items-center gap-3 font-brand text-lg font-bold uppercase tracking-wide text-brand-primary">
                  <span className="flex h-8 w-8 items-center justify-center bg-brand-primary text-white">
                    <X size={16} strokeWidth={3} />
                  </span>
                  Never in it
                </h3>
                <ul className="mt-6 divide-y divide-brand-border">
                  {NEVER_IN_IT.map((t) => (
                    <li key={t} className="py-3 text-sm text-brand-slate line-through decoration-brand-primary/40 sm:text-base">
                      {t}
                    </li>
                  ))}
                </ul>
              </RevealItem>
            </RevealGroup>
          </div>
        </section>

        {/* 4B. TRUSTED PARTNERS & FEATURED IN */}
        <AboutPartnersSection />

        {/* 5. MEET US */}
        <section className="border-t border-brand-border bg-brand-surface-warm py-14 sm:py-20">
          <div className="page-container">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
              <div>
                <span className="eyebrow">Come say hello</span>
                <SplitHeading
                  text="Our activity: fairs, melas and exhibitions"
                  className="mt-2 max-w-2xl font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
                />
              </div>
              <Link href="/craftsmanship" className="btn-box min-h-11 px-5 text-xs">
                How we make it <ArrowRight size={14} className="btn-arrow" />
              </Link>
            </div>

            <ActivityGallery photos={GALLERY_PHOTOS} />
          </div>
        </section>

        {/* 6. CTA */}
        <section className="bg-brand-primary py-12 text-white sm:py-16">
          <div className="page-container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-brand text-2xl font-bold uppercase tracking-wide sm:text-3xl">Light one and see.</h2>
              <p className="mt-2 text-sm text-white/80">Questions first? We&rsquo;re happy to chat.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/shop" className="btn-box min-h-12 !border-white px-6 text-xs">
                Shop now <ArrowRight size={14} className="btn-arrow" />
              </Link>
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp min-h-12 gap-2 px-6 text-xs uppercase"
                style={{ ["--btn-shadow" as string]: "var(--brand-accent)" }}
              >
                <MessageCircle size={15} /> WhatsApp us
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
