import {
  Clock3,
  Flower2,
  Leaf,
  Package,
  Ruler,
  Sparkles,
} from "lucide-react";
import type { ProductKeyFeature } from "@/lib/products";

const FEATURE_ICONS = {
  quantity: Package,
  duration: Clock3,
  dimensions: Ruler,
  fragrance: Flower2,
  material: Leaf,
  detail: Sparkles,
} as const;

const GRID_SLOTS = 4;

/**
 * Fixed 2x2 feature grid for product cards. Always reserves four cells, so
 * every card in a row is the same height whether a product has 0 or 4 features.
 */
function KeyFeatureGrid({ features = [] }: { features?: ProductKeyFeature[] }) {
  const shown = features.slice(0, GRID_SLOTS);
  const empty = GRID_SLOTS - shown.length;

  return (
    <ul aria-label="Key product features" className="mt-2 grid grid-cols-2 grid-rows-2 gap-px border border-brand-border bg-brand-border sm:mt-3">
      {shown.map((feature, index) => {
        const Icon = FEATURE_ICONS[feature.kind];
        return (
          <li
            key={`${feature.kind}-${feature.value}-${index}`}
            title={feature.value}
            className="grid h-8 min-w-0 grid-cols-[12px_minmax(0,1fr)] content-center items-center gap-1 bg-brand-surface px-1.5 text-left text-[10px] font-medium leading-tight text-brand-slate transition-colors duration-300 group-hover:bg-brand-surface-warm sm:h-9 sm:grid-cols-[14px_minmax(0,1fr)] sm:gap-1.5 sm:px-2.5"
          >
            <Icon aria-hidden="true" className="h-3 w-3 shrink-0 text-brand-primary sm:h-3.5 sm:w-3.5" />
            <span className="min-w-0 truncate sm:line-clamp-2 sm:whitespace-normal sm:break-words sm:leading-[1.15] sm:[hyphens:auto]">{feature.value}</span>
          </li>
        );
      })}
      {Array.from({ length: empty }, (_, i) => (
        <li key={`empty-${i}`} aria-hidden="true" className="h-8 bg-brand-surface sm:h-9" />
      ))}
    </ul>
  );
}

export function ProductKeyFeatures({
  features,
  variant = "chips",
}: {
  features?: ProductKeyFeature[];
  variant?: "chips" | "grid";
}) {
  if (variant === "grid") return <KeyFeatureGrid features={features} />;
  if (!features?.length) return null;

  return (
    <ul aria-label="Key product features" className="mt-2 flex flex-wrap gap-1.5">
      {features.slice(0, 4).map((feature, index) => {
        const Icon = FEATURE_ICONS[feature.kind];

        return (
          <li
            key={`${feature.kind}-${feature.value}-${index}`}
            className="inline-flex max-w-full items-center gap-1.5 rounded-btn border border-brand-border/80 bg-brand-surface-warm/50 px-2.5 py-1 text-[10px] font-medium leading-tight text-brand-slate sm:text-[11px]"
            title={feature.value}
          >
            <Icon aria-hidden="true" className="h-3 w-3 shrink-0 text-brand-primary" />
            <span className="truncate">{feature.value}</span>
          </li>
        );
      })}
    </ul>
  );
}
