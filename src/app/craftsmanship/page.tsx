import CraftsmanshipClientPage from "./CraftsmanshipClientPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Inside Our Workshop & Ingredients | How HM Brand Hand-Rolls Incense",
  description:
    "Step inside HM Brand's Peelamedu, Coimbatore workshop: botanical flower powders, raw tree loban resins, natural jigat binder, slow drying & hand-counted packs.",
  canonical: "/craftsmanship",
  image: "/images/about/factory-rolling.webp",
  keywords: [
    "how HM Agarbattis are made",
    "hand-rolled bamboo incense process",
    "Peelamedu incense factory tour",
    "natural jigat powder masala incense",
    "pure resin sambrani making",
    "Coimbatore traditional agarbatti craft",
  ],
});

export default function CraftsmanshipPage() {
  return <CraftsmanshipClientPage />;
}
