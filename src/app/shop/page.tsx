import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFilters = Object.keys(params).length > 0;
  const rawCategory = typeof params.category === "string" ? params.category.trim() : "";

  const title = rawCategory
    ? `${rawCategory.replace(/-/g, " ")} Collection | HM Agarbattis Online Store`
    : "Buy Agarbatti Online from a Coimbatore Manufacturer | HM Brand";

  return buildPageMetadata({
    title,
    description:
      "Buy factory-direct natural agarbattis, 12-in-1 packs, Bhimseni camphor, loban cup sambrani and dhoop from HM Brand, a Coimbatore manufacturer in Peelamedu.",
    canonical: "/shop",
    image: "/images/banners/offer-12-in-1-desktop.webp",
    keywords: [
      "buy natural agarbatti online",
      "buy agarbatti from Coimbatore manufacturer",
      "Coimbatore agarbatti manufacturer online",
      "natural incense sticks made in Coimbatore",
      "HM Brand budget pack 12 pcs",
      "Super Series agarbatti 100g",
      "pure Bhimseni camphor tablets",
      "loban cup sambrani",
      "bambooless dhoop sticks",
      "kesar loban incense",
      "Coimbatore pooja items online",
    ],
    noIndex: hasFilters,
  });
}

export { default } from "@/app/_pages/shop/ShopPage";
