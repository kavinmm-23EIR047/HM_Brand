import React from "react";

const ITEMS = [
  "Hand-rolled in Coimbatore",
  "Natural ingredients",
  "Soft white smoke, no soot",
  "Pure Bhimseni camphor",
  "Cup sambrani & loban",
  "Made for daily pooja",
];

/** Thin crimson marquee band. Content is duplicated once so the loop is seamless. */
export function TickerBand() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {ITEMS.map((text) => (
        <li key={text} className="flex items-center whitespace-nowrap px-5 sm:px-8">
          <span className="mr-5 inline-block h-1.5 w-1.5 rotate-45 bg-brand-accent sm:mr-8" />
          <span className="font-brand text-[11px] font-bold uppercase tracking-[0.18em] text-white sm:text-xs">
            {text}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ticker overflow-hidden border-y border-brand-primary-darkest bg-brand-primary py-2.5 sm:py-3">
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
