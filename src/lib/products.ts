export interface ProductImageItem {
  id?: string;
  url: string;
  storageKey?: string;
  altText?: string;
  isPrimary?: boolean;
  displayOrder?: number;
}

export type ProductFeatureKind = "quantity" | "duration" | "dimensions" | "fragrance" | "material" | "detail";

export interface ProductKeyFeature {
  kind: ProductFeatureKind;
  value: string;
}

export interface ParsedProductDescription {
  tagline?: string;
  paragraphs: string[];
  burningTime?: string;
  dimensions?: string;
  countSpec?: string;
  ingredients?: string;
  whatsInside: string[];
  whyChoose: string[];
  pricingNote?: string;
}

export interface Product {
  id?: string;
  slug: string;
  name: string;
  category: string;
  categoryLabels?: string[];
  subCategory?: string;
  subcategoryId?: string | null;
  note: string;
  tagline?: string;
  description: string;
  descriptionParagraphs?: string[];
  mrp: string;
  price: number;
  unitPrice?: number | null;
  bundleQuantity?: number | null;
  quantity: string;
  burnTime?: string;
  dimensions?: string;
  ingredients?: string;
  whatsInside?: string[];
  whyChoose?: string[];
  pricingNote?: string;
  fragranceNotes?: string[];
  benefits: string[];
  howToUse: string[];
  keyFeatures?: ProductKeyFeature[];
  image?: string;
  images?: ProductImageItem[];
  badge?: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  featured?: boolean;
  couponCode?: string;
}

function summarizeAtWordBoundary(text: string, maxLength = 115): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const firstSentenceMatch = clean.match(/^(.+?[.!?])(\s|$)/);
  if (firstSentenceMatch && firstSentenceMatch[1].length <= maxLength) {
    return firstSentenceMatch[1];
  }
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced) + "…";
}

export function parseProductDescription(rawDescription?: string | null): ParsedProductDescription {
  if (!rawDescription || !rawDescription.trim()) {
    return { paragraphs: [], whatsInside: [], whyChoose: [] };
  }

  const lines = rawDescription.split(/\r?\n/);
  const proseBlocks: string[][] = [[]];
  const whatsInside: string[] = [];
  const whyChoose: string[] = [];

  let mode: "prose" | "whatsInside" | "whyChoose" = "prose";
  let burningTime: string | undefined;
  let size: string | undefined;
  let length: string | undefined;
  let thickness: string | undefined;
  let countSpec: string | undefined;
  let ingredients: string | undefined;
  let pricingNote: string | undefined;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (proseBlocks[proseBlocks.length - 1].length > 0) {
        proseBlocks.push([]);
      }
      continue;
    }

    if (/^What'?s Inside:?\s*$/i.test(trimmed)) {
      mode = "whatsInside";
      continue;
    }
    if (/^Why Choose:?\s*$/i.test(trimmed)) {
      mode = "whyChoose";
      continue;
    }

    const matchKeyVal = (regex: RegExp) => trimmed.match(regex)?.[1]?.trim();

    const bt = matchKeyVal(/^Burning Time:\s*(.+)$/i);
    if (bt) { burningTime = bt; mode = "prose"; continue; }

    const sz = matchKeyVal(/^Size:\s*(.+)$/i);
    if (sz) { size = sz; mode = "prose"; continue; }

    const len = matchKeyVal(/^Length:\s*(.+)$/i);
    if (len) { length = len; mode = "prose"; continue; }

    const thk = matchKeyVal(/^Thickness:\s*(.+)$/i);
    if (thk) { thickness = thk; mode = "prose"; continue; }

    const cnt = matchKeyVal(/^Count:\s*(.+)$/i);
    if (cnt) { countSpec = cnt; mode = "prose"; continue; }

    const ing = matchKeyVal(/^Ingredients:\s*(.+)$/i);
    if (ing) { ingredients = ing; mode = "prose"; continue; }

    const pr = matchKeyVal(/^Pricing:\s*(.+)$/i);
    if (pr) { pricingNote = pr; mode = "prose"; continue; }

    const bulletMatch = trimmed.match(/^(?:-|•)\s+(.+)$/);
    if (bulletMatch && mode === "whatsInside") {
      whatsInside.push(bulletMatch[1].trim());
      continue;
    }
    if (bulletMatch && mode === "whyChoose") {
      whyChoose.push(bulletMatch[1].trim());
      continue;
    }

    mode = "prose";
    proseBlocks[proseBlocks.length - 1].push(trimmed);
  }

  const rawParagraphs = proseBlocks
    .map((block) => block.join(" ").trim())
    .filter(Boolean);

  let tagline: string | undefined;
  let paragraphs = rawParagraphs;

  if (
    rawParagraphs.length >= 2 &&
    rawParagraphs[0].length <= 100 &&
    rawParagraphs[1].length > rawParagraphs[0].length
  ) {
    tagline = rawParagraphs[0];
    paragraphs = rawParagraphs.slice(1);
  }

  const dimensions = size
    || (length && thickness ? `${length} · ${thickness} Thick` : length || thickness || undefined);

  return {
    tagline,
    paragraphs,
    burningTime,
    dimensions,
    countSpec,
    ingredients,
    whatsInside,
    whyChoose,
    pricingNote,
  };
}

type ProductKind =
  | "electric-diffuser"
  | "homam-kit"
  | "havan-cup"
  | "camphor"
  | "dhoop"
  | "agarbatti";

export interface ProductKindConfig {
  packLabel: string;
  durationLabel: string;
  fallbackDuration: string;
  fallbackSpecLabel: string;
  fallbackSpecValue: string;
  fragranceNotes: string[];
  benefits: string[];
  howToUse: string[];
}

const PRODUCT_KIND_CONFIG: Record<ProductKind, ProductKindConfig> = {
  "electric-diffuser": {
    packLabel: "Product Type",
    durationLabel: "Operation",
    fallbackDuration: "Electric camphor burner",
    fallbackSpecLabel: "Ideal For",
    fallbackSpecValue: "Camphor & Resins",
    fragranceNotes: ["Pure Camphor", "Loban & Resins", "Sambrani"],
    benefits: [
      "Smoke-controlled flameless aroma diffusion",
      "Even gentle heating preserves pure camphor scent",
      "Convenient daily pooja and home fragrance diffuser",
    ],
    howToUse: [
      "Place pure camphor or sambrani resin in the top bowl.",
      "Plug in and switch on to gently diffuse the soothing aroma.",
    ],
  },
  "homam-kit": {
    packLabel: "Pack Size",
    durationLabel: "Kit Format",
    fallbackDuration: "Complete ritual kit",
    fallbackSpecLabel: "Contents",
    fallbackSpecValue: "6 Homam Essentials",
    fragranceNotes: ["20-Herb Homam", "Cow Dung", "Natural Tree Resins"],
    benefits: [
      "All 6 traditional homam essentials packed together",
      "Ready-to-use mud pot, herbs, slokam card & manual",
      "Convenient preparation for home rituals and ceremonies",
    ],
    howToUse: [
      "Follow the included instruction manual and slokam card.",
      "Arrange the dried cow dung, coconut shells, and 20-herb powder in the mud pot.",
    ],
  },
  "havan-cup": {
    packLabel: "Pack Size",
    durationLabel: "Burning Time",
    fallbackDuration: "25 - 30 minutes",
    fallbackSpecLabel: "Formulation",
    fallbackSpecValue: "Pure Loban & Forest Resins",
    fragranceNotes: ["Pure Loban", "Warm Tree Resins", "Temple Wood"],
    benefits: [
      "Natural tree loban with calm, soothing white smoke",
      "Ready-to-light traditional herbal cup format",
      "Dispels stale air and brings peace to morning prayer",
    ],
    howToUse: [
      "Place the sambrani cup on the included metal burning plate or a heat-safe holder.",
      "Light the top rim until it glows evenly, then allow the fragrant white smoke to diffuse.",
    ],
  },
  camphor: {
    packLabel: "Pack Size",
    durationLabel: "Burning Time",
    fallbackDuration: "Residue-free clean burning",
    fallbackSpecLabel: "Formulation",
    fallbackSpecValue: "100% Pure Camphor",
    fragranceNotes: ["Pure Camphor", "Cool Camphoric", "Pure Resins"],
    benefits: [
      "100% pure residue-free burning camphor",
      "Purifies indoor atmosphere and vastu energy",
      "Ideal for daily aarti, puja, and diffusers",
    ],
    howToUse: [
      "Place on a camphor burner, aarti plate, or electric diffuser.",
      "Light with a flame or switch on your diffuser for clean purifying aroma.",
    ],
  },
  dhoop: {
    packLabel: "Pack Size",
    durationLabel: "Burning Time",
    fallbackDuration: "Approximately 35 mins per stick",
    fallbackSpecLabel: "Formulation",
    fallbackSpecValue: "100% Bamboo-Less Dhoop",
    fragranceNotes: ["Natural Tree Resins", "Rare Woods", "Herbal Extracts"],
    benefits: [
      "100% natural bamboo-less formulation",
      "Dense, long-lasting natural aroma",
      "Purifies negative energies and calms the mind",
    ],
    howToUse: [
      "Place bamboo-less dhoop stick on a heat-resistant stand or holder.",
      "Light tip until flame appears, then gently blow out to release fragrant smoke.",
    ],
  },
  agarbatti: {
    packLabel: "Pack Size",
    durationLabel: "Burning Time",
    fallbackDuration: "50 minutes",
    fallbackSpecLabel: "Formulation",
    fallbackSpecValue: "Pure Botanical Flora",
    fragranceNotes: ["Natural Resins", "Essential Oils", "Botanicals"],
    benefits: [
      "100% natural organic ingredients",
      "Pure natural tree resins & safe temple botanicals",
      "Uplifts daily rituals and home ambiance",
    ],
    howToUse: [
      "Place stick in agarbatti holder.",
      "Light tip until flame appears, then gently blow out.",
    ],
  },
};

/** Resolve spec tiles and default ritual notes uniformly from product metadata. */
export function getProductSpecConfig(product: {
  slug?: string;
  name?: string;
  category?: string;
}): ProductKindConfig {
  const categoryLower = (product.category || "").toLowerCase();
  const slugAndName = `${product.slug || ""} ${product.name || ""}`.toLowerCase();

  if (slugAndName.includes("dani") || slugAndName.includes("machine")) {
    return PRODUCT_KIND_CONFIG["electric-diffuser"];
  }
  if (slugAndName.includes("homam") || categoryLower.includes("pooja")) {
    return PRODUCT_KIND_CONFIG["homam-kit"];
  }
  if (
    categoryLower.includes("havan") ||
    categoryLower.includes("sambrani") ||
    slugAndName.includes("sambrani") ||
    slugAndName.includes("sambarani")
  ) {
    return PRODUCT_KIND_CONFIG["havan-cup"];
  }
  if (categoryLower.includes("camphor")) {
    return PRODUCT_KIND_CONFIG.camphor;
  }
  if (categoryLower.includes("dhoop")) {
    return PRODUCT_KIND_CONFIG.dhoop;
  }
  return PRODUCT_KIND_CONFIG.agarbatti;
}

/** Return true only when real backend rating and review count exist. */
export function hasProductRating(product: {
  rating?: number | null;
  reviewCount?: number | null;
}): boolean {
  return (
    typeof product.rating === "number" &&
    Number.isFinite(product.rating) &&
    product.rating > 0 &&
    typeof product.reviewCount === "number" &&
    Number.isFinite(product.reviewCount) &&
    product.reviewCount > 0
  );
}

const MEDIA_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace(/\/api\/v\d+\/?$/i, "");

/**
 * Adds Cloudinary automatic format/quality/size transforms (f_auto,q_auto:good,w_...,c_limit)
 * to save free-tier bandwidth with zero noticeable loss in sharpness.
 */
export function optimizeCloudinaryUrl(rawUrl: string, maxWidth = 900): string {
  if (!rawUrl || !rawUrl.includes("res.cloudinary.com") || !rawUrl.includes("/image/upload/")) {
    return rawUrl;
  }
  const [prefix, rest] = rawUrl.split("/image/upload/");
  if (!rest || /^([a-z]+_[^/]+,?)+\//i.test(rest) && (rest.includes("f_auto") || rest.includes("q_auto"))) {
    return rawUrl;
  }
  return `${prefix}/image/upload/f_auto,q_auto:good,w_${maxWidth},c_limit/${rest}`;
}

export function normalizeProductImageUrl(rawUrl?: string | null, maxWidth = 900): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/uploads/")) return `${MEDIA_ORIGIN}${trimmed}`;
  return optimizeCloudinaryUrl(trimmed, maxWidth);
}

type ProductHumanizedOverride = {
  tagline?: string;
  descriptionParagraphs?: string[];
  quantity?: string;
  burnTime?: string;
  dimensions?: string;
  ingredients?: string;
  whatsInside?: string[];
  whyChoose?: string[];
  fragranceNotes?: string[];
  extraKeyFeatures?: ProductKeyFeature[];
  keyFeatures?: ProductKeyFeature[];
};

const coneOverride = (countLabel: string): ProductHumanizedOverride => ({
  keyFeatures: [
    { kind: "quantity", value: countLabel },
    { kind: "detail", value: "Aromatic Cones" },
    { kind: "dimensions", value: "Height: 1.8 inches" },
    { kind: "duration", value: "Burning time: 30+ minutes" },
  ],
});

const bakhoorOverride = (resinNote: string): ProductHumanizedOverride => ({
  extraKeyFeatures: [
    { kind: "detail", value: "Gold Tamper-Evident Seal" },
    { kind: "material", value: resinNote },
  ],
});

const superSeriesOverride = (fragranceNote: string): ProductHumanizedOverride => ({
  extraKeyFeatures: [{ kind: "fragrance", value: fragranceNote }],
});

const camphorBurnOverride: ProductHumanizedOverride = {
  extraKeyFeatures: [{ kind: "duration", value: "Burning time: 3+ minutes" }],
};

const PRODUCT_HUMANIZED_OVERRIDES: Record<string, ProductHumanizedOverride> = {
  "glory-cone": coneOverride("45 Nos Jar"),
  "javadu-cone": coneOverride("40 Nos Jar"),
  "chandhan-cone": coneOverride("40 Nos Jar"),
  "amora-cone": coneOverride("45 Nos Jar"),
  "diy-cup-sambrani": {
    quantity: "13 Cups · 3 Individual Fillings",
    burnTime: "40 minutes",
    keyFeatures: [
      { kind: "detail", value: "3 Individual Fillings" },
      { kind: "quantity", value: "13 Cups" },
      { kind: "duration", value: "Burning time: 40 minutes" },
      { kind: "material", value: "Pure Resin Blends" },
    ],
  },
  "muligai-sambarani": {
    keyFeatures: [
      { kind: "quantity", value: "100g Resealable Kraft Pouch" },
      { kind: "material", value: "Pure Resin" },
      { kind: "detail", value: "Fine Granular" },
      { kind: "fragrance", value: "Herbal Muligai Blend" },
    ],
  },
  "eagle-sambarani": {
    keyFeatures: [
      { kind: "quantity", value: "100g Resealable Kraft Pouch" },
      { kind: "material", value: "Pure Resin" },
      { kind: "detail", value: "Fine Granular" },
      { kind: "detail", value: "15–20g per use" },
    ],
  },
  "karpoor-sambarani": {
    keyFeatures: [
      { kind: "quantity", value: "100g Resealable Kraft Pouch" },
      { kind: "material", value: "Pure Resin" },
      { kind: "fragrance", value: "Camphor-Infused Blend" },
      { kind: "detail", value: "15–20g per use" },
    ],
  },
  "red-sambarani": {
    keyFeatures: [
      { kind: "quantity", value: "100g Resealable Kraft Pouch" },
      { kind: "material", value: "Pure Resin" },
      { kind: "detail", value: "Natural Resin Crystals" },
      { kind: "detail", value: "15–20g per use" },
    ],
  },
  "homa-powder": {
    keyFeatures: [
      { kind: "quantity", value: "100g Resealable Kraft Pouch" },
      { kind: "material", value: "Pure Resin" },
      { kind: "detail", value: "Fine Granular" },
      { kind: "detail", value: "Homam & Daily Pooja" },
    ],
  },
  "666-green-loban": {
    keyFeatures: [
      { kind: "quantity", value: "100g Resealable Kraft Pouch" },
      { kind: "material", value: "Pure Resin" },
      { kind: "detail", value: "Fine Granular" },
      { kind: "fragrance", value: "Green Loban Resin" },
    ],
  },
  "camphor": camphorBurnOverride,
  "camphor-0896": camphorBurnOverride,
  "camphor-2381": camphorBurnOverride,
  "pacha-karpoor-55": camphorBurnOverride,
  "mini-homam-kit": {
    extraKeyFeatures: [{ kind: "detail", value: "Mud Pot & 20-Herb Blend" }],
  },
  "karppor-dani-machine": {
    extraKeyFeatures: [
      { kind: "duration", value: "Smoke-Free Aroma Diffuser" },
      { kind: "detail", value: "Plug-In Daily Pooja Use" },
    ],
  },
  "italian-mehak": {
    extraKeyFeatures: [{ kind: "fragrance", value: "Italian Sweetness & Attar" }],
  },
  "indian-bakhoor": {
    extraKeyFeatures: [{ kind: "fragrance", value: "Royal Bakhoor Powder Blend" }],
  },
  "golden-mystique": bakhoorOverride("Pure Aromatic Resin"),
  "modern-oudh": bakhoorOverride("Rich Woody Oudh Resin"),
  "zaffron-bakhoor": bakhoorOverride("Royal Saffron Resin Blend"),
  "persian-bakhoor": bakhoorOverride("Traditional Persian Blend"),
  "rose": superSeriesOverride("Sweet Floral Rose"),
  "glory": superSeriesOverride("Warm Signature Aroma"),
  "lavender": superSeriesOverride("Soothing Floral Lavender"),
  "sandal-wood": superSeriesOverride("Classic Woody Chandan"),
  "loban": superSeriesOverride("Rich Resinous Loban"),
  "guggal": superSeriesOverride("Earthy Resinous Guggal"),
  "fancy-flora": {
    quantity: "65 Sticks",
    burnTime: "50 minutes",
    dimensions: "9 inches",
    keyFeatures: [
      { kind: "quantity", value: "65 Sticks" },
      { kind: "duration", value: "50 minutes" },
      { kind: "fragrance", value: "Temple Floral Bouquet" },
      { kind: "dimensions", value: "9 inches" },
    ],
  },
  "cup-sambarani": {
    tagline: "Pure Temple Loban in Ready-to-Light Herbal Havan Cups",
    descriptionParagraphs: [
      "Handcrafted in our Peelamedu workshop using natural tree loban, sacred guggul resin, and crushed botanical herbs. When lit, each cup releases dense, serene white smoke that clears stagnant air, dispels negativity, and recreates the sanctified calm of South Indian dawn temple aartis in your home.",
      "Crafted without synthetic chemical accelerants or black soot, our sambrani cups burn smoothly and gently, leaving a soul-soothing resin fragrance that stays for hours."
    ],
    quantity: "12 Havan Cups",
    burnTime: "25 - 30 mins per cup",
    ingredients: "Natural Tree Loban, Guggul Resin, Herbal Wood Paste, Sacred Ash Binder",
    whatsInside: [
      "12 Ready-to-light Pure Loban Havan Cups",
      "1 Metal burning plate for safe home placement"
    ],
    whyChoose: [
      "100% natural forest tree gums & sacred herbs",
      "Long-lasting serene aroma that lingers for hours",
      "Soothing white smoke safe for morning family prayer"
    ],
    fragranceNotes: ["Pure Loban", "Warm Resins", "Temple Wood"]
  },
  "cup-sambrani": {
    tagline: "Pure Temple Loban in Ready-to-Light Herbal Havan Cups",
    descriptionParagraphs: [
      "Handcrafted in our Peelamedu workshop using natural tree loban, sacred guggul resin, and crushed botanical herbs. When lit, each cup releases dense, serene white smoke that clears stagnant air, dispels negativity, and recreates the sanctified calm of South Indian dawn temple aartis in your home.",
      "Crafted without synthetic chemical accelerants or black soot, our sambrani cups burn smoothly and gently, leaving a soul-soothing resin fragrance that stays for hours."
    ],
    quantity: "12 Havan Cups",
    burnTime: "25 - 30 mins per cup",
    ingredients: "Natural Tree Loban, Guggul Resin, Herbal Wood Paste, Sacred Ash Binder",
    whatsInside: [
      "12 Ready-to-light Pure Loban Havan Cups",
      "1 Metal burning plate for safe home placement"
    ],
    whyChoose: [
      "100% natural forest tree gums & sacred herbs",
      "Long-lasting serene aroma that lingers for hours",
      "Soothing white smoke safe for morning family prayer"
    ],
    fragranceNotes: ["Pure Loban", "Warm Resins", "Temple Wood"]
  }
};

export function mapDbProductToProduct(p: any): Product {
  const rawImages: any[] = Array.isArray(p.images) ? p.images : [];
  const seenUrls = new Set<string>();
  const uniqueImages: ProductImageItem[] = [];

  for (let idx = 0; idx < rawImages.length; idx++) {
    const img = rawImages[idx];
    const trimmed = normalizeProductImageUrl(img?.url);
    if (trimmed && !seenUrls.has(trimmed)) {
      seenUrls.add(trimmed);
      uniqueImages.push({
        id: img.id,
        url: trimmed,
        storageKey: img.storageKey,
        altText: img.altText || p.name,
        isPrimary: Boolean(img.isPrimary || (uniqueImages.length === 0 && !rawImages.some((i: any) => i.isPrimary))),
        displayOrder: typeof img.displayOrder === 'number' ? img.displayOrder : idx,
      });
    }
  }

  const fallbackDirect = normalizeProductImageUrl(p.imageUrl);
  if (uniqueImages.length === 0 && fallbackDirect && !seenUrls.has(fallbackDirect)) {
    seenUrls.add(fallbackDirect);
    uniqueImages.push({
      url: fallbackDirect,
      altText: p.name,
      isPrimary: true,
      displayOrder: 0,
    });
  }

  const primaryImgObj = uniqueImages.find((img) => img.isPrimary) || uniqueImages[0];
  const primaryImg = primaryImgObj?.url || fallbackDirect || undefined;
  const images: ProductImageItem[] = uniqueImages;

  const categoryRelations = (p.categories || [])
    .map((link: any) => link.category)
    .filter(Boolean)
    .sort((a: any, b: any) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  const categoryLabels = categoryRelations.map((category: any) => category.name);
  const categoryName = categoryLabels[0] || p.categories?.[0]?.category?.name || p.category || "";
  
  // shortDescription doubles as "unit" label (e.g. "50 GMS · Camphor")
  const shortDesc = p.shortDescription || "";
  const parsed = parseProductDescription(p.description);
  const shortDescriptionParts = shortDesc
    .split(/[·|,;]/)
    .map((part: string) => part.trim())
    .filter(Boolean);
  const quantityPart =
    p.quantity != null
      ? String(p.quantity).trim()
      : shortDescriptionParts[0] || parsed.countSpec || "";

  const notePart = shortDesc.includes("·")
    ? shortDesc.split("·").slice(1).join("·").trim()
    : parsed.paragraphs[0] || "";

  const numMrp = typeof p.mrp === 'number' ? p.mrp : parseFloat(p.mrp || 0);
  const numPrice = typeof p.price === 'number' ? p.price : parseFloat(p.price || 0);
  const numUnitPrice = typeof p.unitPrice === 'number' ? p.unitPrice : null;
  const bundleQty = typeof p.bundleQuantity === 'number' ? p.bundleQuantity : null;

  const dbRating = typeof p.rating === "number"
    ? p.rating
    : typeof p.avgRating === "number"
    ? p.avgRating
    : Array.isArray(p.reviews) && p.reviews.length > 0
    ? p.reviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0) / p.reviews.length
    : 0;

  const dbReviewCount = typeof p.reviewCount === "number"
    ? p.reviewCount
    : typeof p.totalReviews === "number"
    ? p.totalReviews
    : Array.isArray(p.reviews)
    ? p.reviews.length
    : 0;

  const override = PRODUCT_HUMANIZED_OVERRIDES[p.slug];
  const summarySource = override?.tagline || parsed.tagline || override?.descriptionParagraphs?.[0] || parsed.paragraphs[0] || notePart;
  const specConfig = getProductSpecConfig({
    slug: p.slug,
    name: p.name,
    category: categoryName,
  });

  const keyFeatures: ProductKeyFeature[] = [];
  const addFeature = (kind: ProductFeatureKind, value: unknown) => {
    const cleanValue = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
    if (cleanValue && !keyFeatures.some((feature) => feature.value.toLowerCase() === cleanValue.toLowerCase())) {
      keyFeatures.push({ kind, value: cleanValue });
    }
  };
  const shortCount = shortDescriptionParts.find((part: string) => /\b\d+\s*(sticks?|cups?|pieces?|boxes|packs?)\b/i.test(part));
  const shortDuration = shortDescriptionParts.find((part: string) => /\b\d+\s*(mins?|minutes?|hours?|hrs?)\b/i.test(part));
  const shortDimensions = shortDescriptionParts.filter((part: string) => /\b\d+(?:\.\d+)?\s*(?:inches?|inch|in\b|mm|cm|gms?|grams?)\b/i.test(part));
  const fragranceValues = [
    ...(Array.isArray(p.fragranceNotes) ? p.fragranceNotes : []),
    p.fragrance,
    p.aroma,
    p.scent,
  ].filter((value) => typeof value === "string");

  addFeature("quantity", p.quantity || parsed.countSpec || shortCount);
  addFeature("duration", p.burnTime || p.burningTime || parsed.burningTime || shortDuration);
  fragranceValues.forEach((value: unknown) => addFeature("fragrance", value));
  const repeatedProductLabels = [p.name, p.subcategory?.name, ...categoryLabels]
    .filter((value) => typeof value === "string")
    .map((value: string) => value.trim().toLowerCase());
  shortDescriptionParts.forEach((part: string) => {
    if (
      part.length <= 48 &&
      !repeatedProductLabels.includes(part.toLowerCase()) &&
      part !== shortCount &&
      part !== shortDuration &&
      !shortDimensions.includes(part)
    ) {
      addFeature(/\b(bamboo|charcoal|natural|herbal|wood|resin)\b/i.test(part) ? "material" : "detail", part);
    }
  });
  if (Array.isArray(p.keyFeatures)) {
    p.keyFeatures.forEach((feature: unknown) => {
      addFeature("detail", typeof feature === "string" ? feature : (feature as any)?.value || (feature as any)?.label);
    });
  }
  addFeature("dimensions", p.dimensions || parsed.dimensions || shortDimensions.join(" · "));
  if (override?.keyFeatures?.length) {
    keyFeatures.length = 0;
    override.keyFeatures.forEach((feature) => addFeature(feature.kind, feature.value));
  } else if (override?.extraKeyFeatures?.length) {
    override.extraKeyFeatures.forEach((feature) => addFeature(feature.kind, feature.value));
  }

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: categoryName,
    categoryLabels,
    subCategory: p.subcategory?.name || p.subCategory || "",
    subcategoryId: p.subcategoryId || p.subcategory?.id || null,
    note: summarySource ? summarizeAtWordBoundary(summarySource, 115) : "",
    tagline: override?.tagline || parsed.tagline,
    description: p.description || p.name,
    descriptionParagraphs: override?.descriptionParagraphs || (parsed.paragraphs.length > 0
      ? parsed.paragraphs
      : p.description
      ? [p.description]
      : []),
    mrp: numMrp > 0 ? `₹${numMrp}` : "",
    price: !isNaN(numPrice) && numPrice > 0 ? numPrice : 0,
    unitPrice: numUnitPrice,
    bundleQuantity: bundleQty,
    quantity: override?.quantity || quantityPart,
    burnTime: override?.burnTime || parsed.burningTime || specConfig.fallbackDuration,
    dimensions: override?.dimensions || parsed.dimensions,
    ingredients: override?.ingredients || parsed.ingredients,
    whatsInside: override?.whatsInside || (parsed.whatsInside.length > 0 ? parsed.whatsInside : undefined),
    whyChoose: override?.whyChoose || (parsed.whyChoose.length > 0 ? parsed.whyChoose : undefined),
    pricingNote: parsed.pricingNote,
    fragranceNotes: override?.fragranceNotes || specConfig.fragranceNotes,
    benefits: specConfig.benefits,
    howToUse: specConfig.howToUse,
    keyFeatures,
    image: primaryImg,
    images,
    badge: p.couponCode
      ? `COUPON: ${p.couponCode}`
      : bundleQty && bundleQty > 1
      ? `${bundleQty}-Box Bundle`
      : p.isFeatured
      ? "Featured"
      : undefined,
    rating: dbRating,
    reviewCount: dbReviewCount,
    inStock: typeof p.stockQuantity === "number" ? p.stockQuantity > 0 : Boolean(p.inStock),
    featured: Boolean(p.isFeatured),
    couponCode: p.couponCode || undefined,
  };
}

// TEMP: Hardcoded ₹1 demo product for checkout/payment testing — remove after checking
export const DEMO_1RS_PRODUCT_ID = "demo-test-1rs";

export const DEMO_1RS_PRODUCT: Product = {
  id: DEMO_1RS_PRODUCT_ID,
  slug: DEMO_1RS_PRODUCT_ID,
  name: "Demo Test Product (₹1)",
  category: "Agarbatti",
  categoryLabels: ["Agarbatti"],
  note: "Temporary ₹1 test product for checkout and payment verification.",
  tagline: "Temporary ₹1 Test Product",
  description: "Temporary ₹1 hardcoded demo product for checking the cart, checkout, and payment flow. Remove after testing.",
  descriptionParagraphs: [
    "Temporary ₹1 hardcoded demo product for checking the cart, checkout, and payment flow.",
    "Delivery and convenience fees are waived when your cart contains only this test product.",
  ],
  mrp: "₹1",
  price: 1,
  unitPrice: 1,
  bundleQuantity: 1,
  quantity: "1 Test Unit",
  benefits: ["Verifies end-to-end checkout flow", "Total payable is exactly ₹1"],
  howToUse: ["Add to cart, proceed to checkout, and complete payment verification."],
  image: "/images/products/hm_glory_agarbatti.jpg",
  images: [
    {
      url: "/images/products/hm_glory_agarbatti.jpg",
      altText: "Demo Test Product (₹1)",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  badge: "TEST · ₹1",
  rating: 0,
  reviewCount: 0,
  inStock: true,
  featured: true,
};

export function isDemo1RsProduct(productOrId?: { id?: string | null; slug?: string | null } | string | null): boolean {
  if (!productOrId) return false;
  if (typeof productOrId === "string") return productOrId === DEMO_1RS_PRODUCT_ID;
  return productOrId.id === DEMO_1RS_PRODUCT_ID || productOrId.slug === DEMO_1RS_PRODUCT_ID;
}

// All data is dynamically fetched from backend DB
export const products: Product[] = [];

export const categories = [
  "Agarbatti",
  "Camphor",
  "Dhoop Stick / Bamboo-less Stick",
  "Incense Cones",
  "Havan Cups",
  "Sambrani Powder",
  "Pooja Essentials",
  "Gift Sets",
  "Family Pack"
];

export const subCategoriesMap: Record<string, string[]> = {
  "Agarbatti": [
    "Exclusive",
    "Budget Pack",
    "Super Series"
  ]
};

export interface CatalogCategory {
  name: string;
  children?: CatalogCategory[];
}

// Official HM Brand product taxonomy matching PostgreSQL & Website Document.
export const categoryTree: CatalogCategory[] = [
  {
    name: "Agarbatti",
    children: [
      { name: "Exclusive", children: [
        { name: "Pancharudhra" },
        { name: "Real Stone" },
        { name: "Cardamom" },
        { name: "Kesar Loban" },
        { name: "Karpoor Loban" },
        { name: "Kasturi" },
        { name: "Amora" },
        { name: "Javadu" },
        { name: "Champa" },
        { name: "Megadhooth" },
        { name: "Fancy Flora" },
      ] },
      { name: "Budget Pack", children: [
        { name: "Jasmine" },
        { name: "Kewda" },
        { name: "Champa" },
        { name: "Glory" },
        { name: "Sandalwood" },
        { name: "Pineapple" },
        { name: "Rose" },
        { name: "Ecstasy" },
        { name: "Fantasy" },
        { name: "Loban" },
        { name: "Lavender" },
      ] },
      { name: "Super Series", children: [
        { name: "Rose" },
        { name: "Glory" },
        { name: "Lavender" },
        { name: "Sandalwood" },
        { name: "Loban" },
        { name: "Guggal" },
      ] },
    ],
  },
  ...categories.slice(1).map((name) => ({ name })),
];

export const collectionsList = [
  {
    id: "morning-puja",
    title: "Morning Puja Collection",
    subtitle: "Auspicious Sunrise Ritual",
    description: "Start the day with the gentle glow of a diya, the pure sweetness of Bhimseni camphor, and floral agarbatti that awakens clarity and gratitude.",
    tagline: "Start every day with fresh, positive energy",
    accent: "Saffron",
    items: ["hm-super-series", "bhimseni-camphor", "fancy-flora"]
  },
  {
    id: "peaceful-evening",
    title: "Peaceful Evening Collection",
    subtitle: "Twilight Calm & Sandalwood",
    description: "Slow down after sunset. Light paal sambrani and botanical kasturi to release the day's fatigue and wrap your home in soothing stillness.",
    tagline: "Transition into twilight tranquility",
    accent: "Plum",
    items: ["cup-sambrani", "kasturi", "chandan-pure-dhoop"]
  },
  {
    id: "new-home",
    title: "Gruhapravesam & New Home",
    subtitle: "Housewarming Blessings",
    description: "Purify new corners, invite positive vastu energy, and welcome peace into your new home with pure Loban, Bhimseni camphor, and Pancha Rudhra.",
    tagline: "Blessings for auspicious new beginnings",
    accent: "Gold",
    items: ["pancha-rudhra", "kesar-loban", "bhimseni-camphor"]
  },
  {
    id: "festival-essentials",
    title: "Mahaparva Festival Essentials",
    subtitle: "Diwali, Navaratri & Pongal",
    description: "Everything required for festive family gatherings. Rich fragrant agarbattis, instant cup sambrani, and crystalline camphor.",
    tagline: "Celebrate special family moments together",
    accent: "Kumkum",
    items: ["hm-super-series", "cup-sambrani", "kesar-loban", "bhimseni-camphor"]
  },
  {
    id: "pooja-gifts",
    title: "Handcrafted Gifting Boxes",
    subtitle: "Thoughtful Gifts For Family & Friends",
    description: "Present the gift of pure fragrance to elders, relatives, and friends on weddings, housewarmings, and festive occasions.",
    tagline: "Gift auspicious moments that linger",
    accent: "Teal",
    items: ["pancha-rudhra", "mehak-italian", "chandan-pure-dhoop"]
  }
];

export const festivalsList = [
  {
    id: "diwali",
    name: "Diwali — Festival of Lights",
    dateText: "Kartika Amavasya",
    description: "Illuminate your pooja room with pure brass diyas, fragrant dhoop, and pure Bhimseni camphor to welcome Goddess Mahalakshmi.",
    recommendedCategory: "Camphor",
    featuredSlugs: ["bhimseni-camphor", "hm-super-series", "cup-sambrani"],
    ritualNote: "Light Bhimseni camphor during Lakshmi Puja for clean, soot-free radiance."
  },
  {
    id: "navaratri",
    name: "Navaratri & Vijayadashami",
    dateText: "Sharad Navaratri",
    description: "Nine nights of devotion, music, and prayer. Fill each festive evening with paal sambrani and sweet floral agarbatti.",
    recommendedCategory: "Sambhrani Powder",
    featuredSlugs: ["cup-sambrani", "fancy-flora", "kesar-loban"],
    ritualNote: "Perform evening dhoop aarti before the Golu display."
  },
  {
    id: "pongal",
    name: "Pongal & Makar Sankranti",
    dateText: "Tamil Thai Pongal",
    description: "Celebrate the bounty of the harvest and the life-giving Sun God with fresh cardamom incense and natural benzoin.",
    recommendedCategory: "Agarbatti",
    featuredSlugs: ["cardamom", "cup-sambrani", "hm-super-series"],
    ritualNote: "Offer incense to Surya Bhagavan at auspicious dawn."
  },
  {
    id: "ganesh-chaturthi",
    name: "Ganesh Chaturthi",
    dateText: "Bhadrapada Shukla Chaturthi",
    description: "Welcome Lord Ganesha with fragrant loban, sweet modak aromas, and special pancha rudhra formulations.",
    recommendedCategory: "Dhoop Stick / Bambooless Stick",
    featuredSlugs: ["kesar-loban", "pancha-rudhra", "bhimseni-camphor"],
    ritualNote: "Begin all new ventures with Lord Ganesha's blessings."
  },
  {
    id: "krishna-janmashtami",
    name: "Krishna Janmashtami",
    dateText: "Shravana Rohini",
    description: "Celebrate little Krishna's advent with sweet kasturi musk, creamy chandan, and floral mogra agarbattis.",
    recommendedCategory: "Exclusive",
    featuredSlugs: ["kasturi", "chandan-pure-dhoop", "fancy-flora"],
    ritualNote: "Midnight aarti with pure aromatic camphor and flowers."
  },
  {
    id: "daily-puja",
    name: "Nitya Puja (Daily Worship)",
    dateText: "Everyday Morning & Dusk",
    description: "A simple 5-minute quiet morning prayer before starting your busy day. Keep your mind calm and centered.",
    recommendedCategory: "Agarbatti",
    featuredSlugs: ["hm-super-series", "bhimseni-camphor", "chandan-pure-dhoop"],
    ritualNote: "A daily ritual that keeps the heart grounded and home peaceful."
  }
];
