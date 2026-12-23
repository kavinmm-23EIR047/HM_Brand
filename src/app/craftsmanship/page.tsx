import CraftsmanshipClientPage from "./CraftsmanshipClientPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Agarbatti Manufacturing in Coimbatore | HM Brand Workshop",
  description:
    "See how HM Brand manufactures agarbattis in Coimbatore using flower powders, tree loban resins, natural jigat binder, slow drying and hand-counted packs.",
  canonical: "/craftsmanship",
  image: "/images/about/factory-rolling.webp",
  keywords: [
    "how HM Agarbattis are made",
    "agarbatti manufacturing process Coimbatore",
    "Coimbatore agarbatti factory",
    "incense stick manufacturing Tamil Nadu",
    "natural incense manufacturing unit",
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
