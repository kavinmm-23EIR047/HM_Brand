import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const rawCategory = typeof params.category === "string" ? params.category.trim() : "";
  const rawSubcategory = typeof params.subcategory === "string" ? params.subcategory.trim() : "";
  const hasUnsupportedFilters = Object.entries(params).some(([key, value]) => {
    if (key === "category" || key === "subcategory") return false;
    return Array.isArray(value) ? value.some(Boolean) : Boolean(value);
  });
  const isCategoryLanding = Boolean(rawCategory) && !hasUnsupportedFilters;
  const categoryLabel = rawCategory
    ? rawCategory
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : "";
  const subcategoryLabel = rawSubcategory
    ? rawSubcategory
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : "";

  const title = rawCategory
    ? `${subcategoryLabel ? `${subcategoryLabel} ` : ""}${categoryLabel} | Coimbatore Agarbatti Manufacturer | HM Brand`
    : "Buy Agarbatti Online from a Coimbatore Manufacturer | HM Brand";
  const canonical = isCategoryLanding
    ? `/shop?category=${encodeURIComponent(rawCategory)}${rawSubcategory ? `&subcategory=${encodeURIComponent(rawSubcategory)}` : ""}`
    : "/shop";

  return buildPageMetadata({
    title,
    description:
      rawCategory
        ? `Shop ${subcategoryLabel ? `${subcategoryLabel} ` : ""}${categoryLabel.toLowerCase()} products made by HM Brand, a Coimbatore agarbatti manufacturer in Peelamedu. Natural incense, pooja essentials and factory-direct wholesale support.`
        : "Buy factory-direct natural agarbattis, 12-in-1 packs, Bhimseni camphor, loban cup sambrani and dhoop from HM Brand, a Coimbatore manufacturer in Peelamedu.",
    canonical,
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
      ...(rawCategory ? [`${categoryLabel.toLowerCase()} products Coimbatore`, `${categoryLabel.toLowerCase()} manufacturer Tamil Nadu`] : []),
      ...(rawSubcategory ? [`${subcategoryLabel.toLowerCase()} ${categoryLabel.toLowerCase()}`, `${subcategoryLabel.toLowerCase()} incense Coimbatore`] : []),
    ],
    noIndex: !isCategoryLanding && hasUnsupportedFilters,
  });
}

export { default } from "@/app/_pages/shop/ShopPage";
