"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Reveal, RevealGroup, RevealItem, SplitHeading } from "@/components/motion/reveal";
import { PartnersSlider } from "@/components/partners-showcase";

/**
 * Every photo on this page is used exactly once; near-duplicate shots are left out.
 * All photos come from the client's "ALL stall photos" Drive folder (factory + stalls),
 * cleaned up for clarity (local contrast, denoise, sharpen) and served at quality 90.
 */
const dir = "/images/about";
const Q = 90;

type Shot = { src: string; alt: string; title: string; line: string };

/* 1. Inside our factory */
const FACTORY_LEAD: Shot = {
  src: `${dir}/factory-drying.webp`,
  alt: "Worker laying freshly rolled agarbatti sticks out in long rows to dry on the factory floor",
  title: "Every stick dries in the open",
  line: "Fresh sticks are laid out in long rows, bundle by bundle, and left to dry slowly. Nobody rushes this part.",
};

const FACTORY_FLOW: Shot[] = [
  {
    src: `${dir}/factory-raw-material.webp`,
    alt: "Sacks of raw material stacked inside the HM manufacturing unit",
    title: "It starts with the sack",
    line: "Raw materials, kept right beside the work.",
  },
  {
    src: `${dir}/factory-rolling.webp`,
    alt: "Agarbatti drying rows in front with workers at rolling stations behind",
    title: "Rolled by our team",
    line: "Many hands, one careful rhythm.",
  },
  {
    src: `${dir}/factory-crates.webp`,
    alt: "Rows of stacked crates on the factory floor with workers in the background",
    title: "Stacked and waiting",
    line: "Next stop: packing, then your home.",
  },
  {
    src: `${dir}/factory-shed.webp`,
    alt: "Wide view of the HM manufacturing shed with stock stacked along the walls",
    title: "Our unit",
    line: "Big, busy and always smelling good.",
  },
];

/* 3. From our stall to your pooja room */
const PROCESS: Shot[] = [
  {
    src: `${dir}/stall-setup.webp`,
    alt: "Brightly decorated HM Brand stall at an exhibition with the team and visitors",
    title: "We come to you",
    line: "Lights on, garlands up. We set up at expos and fairs near you, so you can meet the people behind every packet.",
  },
  {
    src: `${dir}/smell-first.webp`,
    alt: "HM Brand team member handing an agarbatti stick to a visitor to smell",
    title: "Smell before you buy",
    line: "Pick up a stick and take a sniff. Not quite right? We'll happily hand you another.",
  },
  {
    src: `${dir}/help-choose.webp`,
    alt: "HM Brand team member explaining an agarbatti pack to two visitors at the stall",
    title: "Let's find your fragrance",
    line: "Soft floral for mornings, rich loban for Friday pooja? Tell us how you pray and we'll match the pack.",
  },
  {
    src: `${dir}/take-home.webp`,
    alt: "HM Brand team handing a bag of products to smiling customers beside the Agam mascot",
    title: "Take it home, come back anytime",
    line: "Reorder at our next stall, on WhatsApp, or right here online. We're always just a message away.",
  },
];

const FOUNDER_REEL = "https://www.instagram.com/dravid_khannaa/reel/DZj2JcgJ_NM/";

const zoom =
  "object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]";

function PhotoCaption({ shot, large = false }: { shot: Shot; large?: boolean }) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-3 pt-12 text-white sm:px-4 sm:pb-4">
      <h3 className={`font-brand font-bold uppercase tracking-wide ${large ? "text-base sm:text-xl" : "text-xs sm:text-sm"}`}>
        {shot.title}
      </h3>
      <p className={`mt-0.5 leading-snug text-white/85 ${large ? "text-xs sm:text-sm" : "hidden text-xs sm:block"}`}>
        {shot.line}
      </p>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen w-full max-w-full flex-col justify-between overflow-x-clip bg-brand-surface font-sans text-brand-ink">
      <Navigation />

      <main className="w-full max-w-full overflow-x-clip">
        {/* 1. INSIDE OUR FACTORY */}
        <section className="border-b border-brand-border py-10 sm:py-16 lg:py-20">
          <div className="page-container">
            <div className="mb-8 flex flex-col gap-5 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Inside our factory</span>
                <SplitHeading
                  as="h1"
                  text="Made in Coimbatore. Met in person."
                  className="mt-2 font-brand text-2xl font-bold uppercase leading-[1.15] tracking-wide text-brand-heading sm:text-4xl"
                />
                <Reveal delay={0.15}>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-slate sm:text-base">
                    Before a packet reaches your pooja room, it passes through a lot of caring hands. This is where
                    that happens: no fancy machines, just real people doing honest work every day.
                  </p>
                </Reveal>
              </div>
              <Reveal delay={0.2}>
                <Link href="/shop" className="btn-primary min-h-12 gap-2 px-6 text-xs uppercase">
                  Shop our range <ArrowRight size={15} className="btn-arrow" />
                </Link>
              </Reveal>
            </div>

            {/* Bento: one large photo + four tiles, short caption on each */}
            <div className="grid gap-3 sm:gap-4 lg:h-[600px] lg:grid-cols-4 lg:grid-rows-2">
              <Reveal className="lg:col-span-2 lg:row-span-2">
                <div className="group relative aspect-[4/3] h-full w-full overflow-hidden border border-brand-ink bg-brand-ink lg:aspect-auto">
                  <Image
                    src={FACTORY_LEAD.src}
                    alt={FACTORY_LEAD.alt}
                    fill
                    priority
                    quality={Q}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={zoom}
                  />
                  <PhotoCaption shot={FACTORY_LEAD} large />
                </div>
              </Reveal>

              <RevealGroup stagger={0.08} className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2 lg:row-span-2 lg:grid-rows-2">
                {FACTORY_FLOW.map((shot) => (
                  <RevealItem key={shot.src} className="h-full">
                    <div className="group relative aspect-[4/3] h-full w-full overflow-hidden border border-brand-ink bg-brand-ink lg:aspect-auto">
                      <Image src={shot.src} alt={shot.alt} fill quality={Q} sizes="(max-width: 1024px) 50vw, 25vw" className={zoom} />
                      <PhotoCaption shot={shot} />
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        </section>

        {/* 2. FOUNDER & CEO */}
        <section className="bg-brand-surface-warm py-14 sm:py-20">
          <div className="page-container grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal direction="right" className="mx-auto w-full max-w-[200px] pb-3 pr-3 sm:max-w-[260px] lg:col-span-4 lg:max-w-none">
              <div className="photo-frame group relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/images/founder/dravid-khannaa.webp"
                  alt="Dravid Khannaa M, Founder and CEO of HM Agarbattis"
                  fill
                  quality={Q}
                  sizes="(max-width: 1024px) 80vw, 33vw"
                  className={`${zoom} object-[50%_30%]`}
                />
                <span className="frame-tag">Founder &amp; CEO</span>
              </div>
            </Reveal>

            <Reveal delay={0.15} className="lg:col-span-8">
              <span className="eyebrow">A note from our founder</span>
              <blockquote className="mt-4 border-l-4 border-brand-primary pl-4 font-brand text-xl font-bold leading-snug text-brand-heading sm:pl-6 sm:text-3xl">
                &ldquo;Agarbatti should calm a room, not choke it.&rdquo;
              </blockquote>
              <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-brand-slate sm:text-base">
                <p>Vanakkam!</p>
                <p>
                  In most homes, lighting a lamp and a stick of agarbatti is how the day slows down. But too many
                  sticks today leave a headache instead of peace. So we make ours the honest way: real resins,
                  flower powders and real bamboo, and nothing we wouldn&rsquo;t light in our own home.
                </p>
                <p>
                  You&rsquo;ll often find me at our stall, handing someone a stick to smell. That little smile when
                  they like it is still my favourite part of the job.
                </p>
                <p>
                  We&rsquo;re building India&rsquo;s conscious spiritual FMCG brand, one honest packet at a time.
                  Thank you for being part of it.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-brand-border pt-5">
                <div>
                  <p className="font-script text-3xl text-brand-primary">Dravid Khannaa M</p>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-brand-slate">
                    Founder &amp; CEO,{" "}
                    <a
                      href="https://www.instagram.com/hmagarbatti5/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-primary underline-offset-2 hover:underline"
                    >
                      @hmagarbatti5
                    </a>
                  </p>
                </div>
                <a href={FOUNDER_REEL} target="_blank" rel="noreferrer" className="btn-box min-h-11 gap-2 px-5 text-xs">
                  <PlayCircle size={15} /> Watch his story
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 3. FROM OUR STALL TO YOUR POOJA ROOM */}
        <section className="border-t border-brand-border py-14 sm:py-20">
          <div className="page-container">
            <div className="mb-8 max-w-2xl sm:mb-12">
              <span className="eyebrow">How it works</span>
              <SplitHeading
                text="From our stall to your pooja room"
                className="mt-2 font-brand text-2xl font-bold uppercase tracking-wide text-brand-heading sm:text-4xl"
              />
              <p className="mt-3 text-xs leading-relaxed text-brand-slate sm:text-sm">
                We&rsquo;d much rather meet you than just sell to you. Here&rsquo;s what that looks like.
              </p>
            </div>

            <RevealGroup stagger={0.12} className="grid grid-cols-2 auto-rows-fr gap-2.5 sm:gap-4">
              {PROCESS.map((step, i) => (
                <RevealItem key={step.src} className="h-full min-w-0">
                  <article className="group flex h-full flex-col border border-brand-border bg-white transition-colors hover:border-brand-primary">
                    <div className="relative aspect-[4/3] overflow-hidden bg-brand-ink sm:aspect-[2/1] lg:aspect-[5/2]">
                      <Image
                        src={step.src}
                        alt={step.alt}
                        fill
                        quality={Q}
                        sizes="(max-width: 640px) 48vw, 50vw"
                        className={zoom}
                      />
                      <span className="absolute left-0 top-0 z-[2] flex h-7 w-7 items-center justify-center bg-brand-primary font-brand text-xs font-bold text-white sm:h-10 sm:w-10 sm:text-base">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-center p-2.5 sm:p-4">
                      <h3 className="font-brand text-sm font-bold uppercase tracking-wide text-brand-heading sm:text-base">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-brand-slate sm:text-sm">{step.line}</p>
                    </div>
                  </article>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* 4. PARTNERS (sliding) */}
        <PartnersSlider />
      </main>

      <Footer />
    </div>
  );
}
