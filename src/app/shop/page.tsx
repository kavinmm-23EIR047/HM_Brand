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
    : "Shop Natural Agarbatti, Camphor, Sambrani & Dhoop | HM Agarbattis";

  return buildPageMetadata({
    title,
    description:
      "Buy pure botanical agarbattis, 12-in-1 Budget Packs, Super Series incense, Bhimseni camphor, loban cup sambrani, and dhoop cones direct from HM Brand Coimbatore.",
    canonical: "/shop",
    image: "/images/banners/offer-12-in-1-desktop.webp",
    keywords: [
      "buy natural agarbatti online",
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
