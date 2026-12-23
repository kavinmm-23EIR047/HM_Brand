import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
const FALLBACK_CATEGORY_SLUGS = [
  "agarbatti",
  "camphor",
  "dhoop-stick-bambooless-stick",
  "incense-cone",
  "chandan-cups",
  "sambhrani-powder",
  "pooja-essentials",
  "gift-sets",
  "family-pack",
];

type BackendProduct = { slug?: string; updatedAt?: string };
type BackendCategory = { slug?: string; isActive?: boolean; deletedAt?: string | null };

async function getPublicProducts(): Promise<BackendProduct[]> {
  const products: BackendProduct[] = [];
  let page = 1;

  try {
    while (page <= 100) {
      const response = await fetch(`${API_URL}/products?page=${page}&limit=500`, {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) break;

      const payload = await response.json();
      if (!payload.success || !Array.isArray(payload.data)) break;

      products.push(...payload.data);
      if (!payload.meta?.hasNextPage) break;
      page += 1;
    }
  } catch {
    // Keep public core URLs available when product backend is offline.
  }

  return products;
}

async function getPublicCategorySlugs(): Promise<string[]> {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];

    const payload = await response.json();
    if (!payload.success || !Array.isArray(payload.data)) return [];

    return payload.data
      .filter((category: BackendCategory) => category.isActive !== false && !category.deletedAt)
      .map((category: BackendCategory) => category.slug?.trim())
      .filter((slug: string | undefined): slug is string => Boolean(slug));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const corePages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/wholesale`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/craftsmanship`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/partners`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
  ];

  const categoryPages: MetadataRoute.Sitemap = Array.from(
    new Set([...FALLBACK_CATEGORY_SLUGS, ...(await getPublicCategorySlugs())])
  ).map((slug) => ({
    url: `${SITE_URL}/shop?category=${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productPages = (await getPublicProducts())
    .filter((product) => typeof product.slug === "string" && product.slug.trim())
    .map((product) => ({
      url: `${SITE_URL}/product/${encodeURIComponent(product.slug!)}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  return [...corePages, ...categoryPages, ...productPages];
}
