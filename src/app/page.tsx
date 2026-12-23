import { buildPageMetadata, CORE_SEO_KEYWORDS } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "HM Brand Agarbattis | Trusted Coimbatore Manufacturer",
  description:
    "HM Brand is a trusted Coimbatore agarbatti manufacturer. Shop natural incense, 12-in-1 packs, Bhimseni camphor, cup sambrani and dhoop made in Peelamedu.",
  canonical: "/",
  keywords: [
    ...CORE_SEO_KEYWORDS,
    "natural agarbatti online India",
    "12 in 1 agarbatti offer pack",
    "pure Bhimseni camphor",
    "cup sambrani Tamil Nadu",
    "soot-free morning pooja incense",
    "hand-rolled bamboo incense sticks",
    "trusted agarbatti brand in Coimbatore",
    "agarbatti manufacturer near Peelamedu",
  ],
});

export { default } from "@/app/_pages/home/HomePage";
