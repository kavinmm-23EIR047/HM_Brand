"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { SplitHeading } from "./motion/reveal";

export function InnerPage({
  eyebrow,
  title,
  subtitle,
  showHero = true,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  showHero?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-brand-surface-alt text-brand-ink font-sans antialiased selection:bg-brand-accent selection:text-brand-ink">
      <div>
        <Navigation />

        {/* Clean page banner: breadcrumb, eyebrow, animated title */}
        {showHero && (
          <section className="relative border-b border-brand-border bg-brand-surface py-8 sm:py-12">
            <span aria-hidden="true" className="kolam-dots pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-40 [mask-image:linear-gradient(270deg,black,transparent)]" />
            <div className="page-container relative space-y-3 [&>*]:max-w-3xl">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-brand-slate">
                <Link href="/" className="inline-flex items-center gap-1 transition hover:text-brand-primary">
                  <Home size={13} />
                  <span>Home</span>
                </Link>
                <ChevronRight size={13} className="text-brand-accent" />
                <span className="truncate text-brand-primary">{title}</span>
              </nav>

              <span className="eyebrow">{eyebrow}</span>

              <SplitHeading
                as="h1"
                text={title}
                className="font-brand text-2xl font-bold uppercase leading-tight tracking-wide text-brand-heading sm:text-4xl"
              />

              {subtitle && (
                <p className="max-w-2xl text-sm leading-relaxed text-brand-slate sm:text-base">{subtitle}</p>
              )}
            </div>
          </section>
        )}

        {/* Main Content Body */}
        <main className="pb-4 md:pb-0">{children}</main>
      </div>

      <Footer />
    </div>
  );
}
