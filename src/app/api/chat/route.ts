import { NextRequest, NextResponse } from "next/server";
import { mapDbProductToProduct, parseProductDescription, type Product } from "@/lib/products";
import { SHIPPING_CONFIG, isOver250KmFromCoimbatore } from "@/lib/shipping";
import { INDIA_STATE_DISTRICTS } from "@/lib/india-districts";
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_DISPLAY,
  CONTACT_WHATSAPP_NUMBER,
  CONTACT_ADDRESS,
  CONTACT_MAPS_URL,
} from "@/lib/contact-info";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface ChatMessageInput {
  role: "user" | "assistant" | "system";
  content: string;
}

interface StoreCategory {
  name: string;
  tamilName: string;
  slug: string;
  icon: string;
  link: string;
}

const BACKEND_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace(/\/$/, "");
const CATALOG_TTL_MS = 60_000;
const DEFAULT_AI_MODEL = "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning";

function getCatalogProductImage(product: any): string | undefined {
  const candidates = [
    product?.image,
    product?.imageUrl,
    product?.images?.find((image: any) => image?.isPrimary)?.url,
    ...(Array.isArray(product?.images) ? product.images.map((image: any) => image?.url) : []),
  ];
  return candidates.find((url) => typeof url === 'string' && url && !/(?:brand_logo(?:_gold_transparent|_icon_transparent)|hm-brand-logo)/i.test(url));
}

// ── Live store data. Everything the assistant says about products comes from here. ──
let cachedCatalog: Product[] = [];
let lastCatalogFetch = 0;
let cachedCategories: StoreCategory[] = [];
let lastCategoryFetch = 0;

async function fetchBackendList(path: string): Promise<any[] | null> {
  try {
    const response = await fetch(`${BACKEND_API_URL}${path}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    const result = await response.json();
    return result?.success && Array.isArray(result.data) ? result.data : null;
  } catch {
    return null;
  }
}

/** Keep only what the admin typed in the database, without the website's display copy. */
function toCatalogProduct(row: any): Product {
  const parsed = parseProductDescription(row.description);
  return {
    ...mapDbProductToProduct(row),
    note: parsed.tagline || parsed.paragraphs[0] || row.shortDescription || "",
    tagline: parsed.tagline,
    descriptionParagraphs: parsed.paragraphs,
    quantity: parsed.countSpec || row.shortDescription || "",
    burnTime: parsed.burningTime,
    dimensions: parsed.dimensions,
    ingredients: parsed.ingredients,
    whatsInside: parsed.whatsInside,
    whyChoose: parsed.whyChoose,
    fragranceNotes: undefined,
    benefits: [],
    howToUse: [],
  };
}

// Always read from the backend: a product list sent by the browser could carry fake prices.
async function getLiveCatalog(): Promise<Product[]> {
  if (cachedCatalog.length > 0 && Date.now() - lastCatalogFetch < CATALOG_TTL_MS) return cachedCatalog;
  const rows = await fetchBackendList("/products?limit=500");
  if (rows) {
    cachedCatalog = rows.map(toCatalogProduct);
    lastCatalogFetch = Date.now();
  }
  return cachedCatalog;
}

function categoryIcon(name: string): string {
  if (/camphor|havan|sambrani/i.test(name)) return "camphor";
  if (/dhoop|cone|bakhoor/i.test(name)) return "leaf";
  if (/pack|gift/i.test(name)) return "pack";
  if (/pooja/i.test(name)) return "pooja";
  return "flower";
}

/** Top-level categories that have at least one product. */
async function getLiveCategories(catalog: Product[]): Promise<StoreCategory[]> {
  if (cachedCategories.length === 0 || Date.now() - lastCategoryFetch >= CATALOG_TTL_MS) {
    const rows = await fetchBackendList("/categories");
    if (rows) {
      cachedCategories = rows
        .filter((row) => row?.name && !row.parentId)
        .map((row) => ({
          name: row.name,
          tamilName: row.name,
          slug: row.slug,
          icon: categoryIcon(row.name),
          link: `/shop?category=${encodeURIComponent(row.name)}`,
        }));
      lastCategoryFetch = Date.now();
    }
  }
  const used = new Set(catalog.flatMap((p) => [p.category, ...(p.categoryLabels || [])]));
  return cachedCategories.filter((category) => used.has(category.name));
}

const mrpOf = (p: Product) => Number(String(p.mrp || "").replace(/[^0-9.]/g, "")) || 0;
const isSellable = (p: Product) => p.inStock !== false && Number(p.price) > 0;
const savingOf = (p: Product) => (isSellable(p) && mrpOf(p) > Number(p.price) ? mrpOf(p) - Number(p.price) : 0);

/** Products with a real discount or coupon in the database, biggest saving first. */
function getOfferProducts(catalog: Product[]): Product[] {
  return catalog
    .filter((p) => isSellable(p) && (savingOf(p) > 0 || p.couponCode))
    .sort((a, b) => savingOf(b) / (mrpOf(b) || 1) - savingOf(a) / (mrpOf(a) || 1))
    .slice(0, 6);
}

// Spoken Tamil amounts, longest phrases first so "நூற்றைம்பது" wins over "நூறு".
const TAMIL_AMOUNTS: Array<[RegExp, number]> = [
  [/ஆயிரம்/, 1000],
  [/ஐந்நூறு|ஐநூறு/, 500],
  [/நானூறு/, 400],
  [/முன்னூறு/, 300],
  [/இருநூறு|இரநூறு/, 200],
  [/நூற்றைம்பது|நூற்றி\s*ஐம்பது/, 150],
  [/நூறு/, 100],
  [/தொண்ணூறு/, 90],
  [/எண்பது/, 80],
  [/எழுபத்(?:தி|து)?\s*ஐந்து/, 75],
  [/எழுபது/, 70],
  [/அறுபது/, 60],
  [/ஐம்பது/, 50],
  [/நாற்பது/, 40],
  [/முப்பது/, 30],
  [/இருபது/, 20],
  [/பதினைந்து/, 15],
  [/பன்னிரண்டு/, 12],
  [/பத்து/, 10],
];

function parsePriceFilter(query: string): { minPrice: number | null; maxPrice: number | null; minInclusive: boolean } {
  const clean = query.toLowerCase();
  const amountMatch = clean.match(/(?:₹\s*|\b(?:rs\.?|inr|rupees?)\s*)(\d+(?:\.\d+)?)|\b(\d+(?:\.\d+)?)\s*(?:₹|ரூ|\b(?:rs\.?|inr|rupees?)\b)/i);
  const rangeAmountMatch = clean.match(/\b(\d+(?:\.\d+)?)(?!\d)/);
  let amount = Number(amountMatch?.[1] || amountMatch?.[2] || rangeAmountMatch?.[1]);
  let spokenAmount = false;

  if (!Number.isFinite(amount)) {
    const word = TAMIL_AMOUNTS.find(([re]) => re.test(clean));
    if (!word) return { minPrice: null, maxPrice: null, minInclusive: true };
    amount = word[1];
    spokenAmount = true;
  }

  const wantsMinimum =
    /\b(above|over|more than|greater than|higher than|at least|minimum|starting at|from)\b/i.test(clean) ||
    /(?:க்கு\s*மேல்|மேலாக|அதிகமாக|குறைந்தபட்சம்)/.test(clean);
  const wantsMaximum =
    /\b(under|below|less than|up to|within|upto|maximum|max|budget|not more than)\b/i.test(clean) ||
    /(?:க்கு\s*கீழ்|வரை|அதிகபட்சம்)/.test(clean);

  const minInclusive =
    /\b(at least|minimum|starting at|from)\b/i.test(clean) || /குறைந்தபட்சம்/.test(clean);
  if (wantsMinimum && !wantsMaximum) return { minPrice: amount, maxPrice: null, minInclusive };
  // "பத்து ரூபாய்க்கு" / "10 rupees" with no direction = a budget, i.e. a maximum
  const saysMoney = /ரூ|rupee|\brs\b|₹|budget|பட்ஜெட்/i.test(clean);
  if (wantsMaximum || amountMatch || (spokenAmount && saysMoney)) return { minPrice: null, maxPrice: amount, minInclusive: true };
  return { minPrice: null, maxPrice: null, minInclusive: true };
}

function carryForwardPriceDirection(query: string, history: ChatMessageInput[]): string {
  const correction = /\b(i mean|i say|i meant|actually|sorry|no[, ]|not that)\b/i.test(query);
  const hasDirection =
    /\b(above|over|more than|greater than|higher than|at least|minimum|starting at|from|under|below|less than|up to|within|upto|maximum|max|budget|not more than)\b/i.test(query) ||
    /(?:க்கு\s*மேல்|மேலாக|அதிகமாக|குறைந்தபட்சம்|க்கு\s*கீழ்|வரை|அதிகபட்சம்)/.test(query);
  if (!correction || hasDirection || !/\d/.test(query)) return query;

  const previousPriceRequest = [...history].reverse().find((item) => {
    if (item.role !== 'user' || typeof item.content !== 'string') return false;
    const filter = parsePriceFilter(item.content);
    return filter.minPrice !== null || filter.maxPrice !== null;
  });
  if (!previousPriceRequest) return query;

  const previousFilter = parsePriceFilter(previousPriceRequest.content);
  if (previousFilter.minPrice !== null) return `${query} above`;
  if (previousFilter.maxPrice !== null) return `${query} under`;
  return query;
}

const hasTamil = (s: string) => /[\u0B80-\u0BFF]/.test(s);

// Tamil words -> the English spelling used in the database. A dictionary, not product data.
const TAMIL_WORDS: Array<[RegExp, string]> = [
  [/ரோஸ்|ரோஜா/, "rose"],
  [/ஜாஸ்மின்|மல்லிகை|மல்லி/, "jasmine"],
  [/லாவெண்டர்|லேவண்டர்/, "lavender"],
  [/குளோரி|க்ளோரி/, "glory"],
  [/கேவ்டா|கேவுடா|தாழம்பூ/, "kewda"],
  [/கஸ்தூரி/, "kasturi"],
  [/சந்தன|சாண்டல்/, "sandalwood"],
  [/பஞ்ச\s*ருத்ரா/, "pancharudhra"],
  [/ரியல்\s*ஸ்டோன்/, "real stone"],
  [/மெஹக்|இட்டாலியன்/, "italian mehak"],
  [/சாம்பிராணி|சாம்பிரானி/, "sambrani"],
  [/லோபன்/, "loban"],
  [/கற்பூர/, "camphor"],
  [/ஏலக்காய்/, "cardamom"],
  [/ஹோம/, "homam"],
  [/தூப்|தூபம்/, "dhoop"],
  [/அகர்பத்தி|அகர்பதி|ஊதுவத்தி/, "agarbatti"],
  [/ஃபேமிலி\s*பேக்/, "family pack"],
  [/பத்து\s*இன்\s*ஒன்/, "10-in-1"],
  [/கிட்/, "kit"],
];

/** One spelling for words that customers and the catalog write in many ways. */
function normalizeText(value: string): string {
  let text = value.toLowerCase();
  for (const [re, word] of TAMIL_WORDS) if (re.test(text)) text += ` ${word}`;
  return text
    .replace(/sam[bp]h?[ai]?ra+n[iy]/g, "sambrani")
    .replace(/kar+p+(?:oor|or|ur)(?:am)?/g, "karpoor")
    .replace(/agar?r?b?p?ath?t?h?i(?:s|es)?\b/g, "agarbatti")
    .replace(/incense sticks?/g, "agarbatti")
    .replace(/lavendar/g, "lavender")
    .replace(/sandal\s*wood|\bsandal\b/g, "sandalwood")
    .replace(/\b(?:homa|havan)\s+kit/g, "homam kit")
    .replace(/(\d+)\s*-?\s*in\s*-?\s*(?:1|one)\b/g, "$1in1");
}

const SEARCH_STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "for", "of", "in", "on", "to", "me", "my",
  "show", "tell", "about", "what", "whats", "how", "why", "many", "much",
  "price", "cost", "offer", "offers", "discount", "details", "detail", "info",
  "explain", "use", "uses", "inside", "duration", "time", "unique", "uniqueness",
  "this", "that", "please", "can", "you", "your", "hm", "brand", "product",
  "products", "item", "items", "buy", "want", "need", "have", "has", "do",
  "does", "available", "give", "list", "all", "any", "some", "good", "best", "which",
  "under", "below", "above", "over", "than", "less", "more", "within", "rupees", "rupee", "rs", "it", "something", "anything", "option",
  "full", "know", "like", "from", "there", "add", "cart", "stick", "sticks", "per", "stock", "with", "and", "or",
]);

function extractSearchTokens(query: string): string[] {
  return normalizeText(query)
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .map((t) => t.trim().replace(/^(\w{3,})s$/, "$1"))
    .filter((t) => t.length >= 2 && !SEARCH_STOP_WORDS.has(t));
}

function rankProducts(query: string, catalog: Product[]): Product[] {
  const tokens = [...new Set(extractSearchTokens(query))];
  if (tokens.length === 0) return [];
  return catalog
    .map((product) => {
      const name = normalizeText(`${product.name} ${product.slug.replace(/-/g, " ")}`);
      const category = normalizeText([product.category, product.subCategory, ...(product.categoryLabels || [])].join(" "));
      const details = normalizeText(product.description || "");
      let score = 0;
      let hits = 0;
      for (const token of tokens) {
        const points = name.includes(token) ? 25 : category.includes(token) ? 15 : details.includes(token) ? 5 : 0;
        score += points;
        if (points) hits += 1;
      }
      if (hits === tokens.length && tokens.length > 1) score += 30;
      return { product, score };
    })
    .filter((entry) => entry.score >= 15)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product);
}

/** Misspelt names: use the shop's own typo-tolerant search. */
async function searchBackend(query: string, catalog: Product[]): Promise<Product[]> {
  const tokens = extractSearchTokens(query).filter((t) => t.length > 3);
  if (tokens.length === 0) return [];
  try {
    const url = `${BACKEND_API_URL}/products/search?type=full&limit=4&q=${encodeURIComponent(tokens.join(" "))}`;
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    const data = await response.json();
    const slugs: string[] = Array.isArray(data?.hits) ? data.hits.map((hit: any) => hit.slug) : [];
    return slugs.map((slug) => catalog.find((p) => p.slug === slug)).filter((p): p is Product => Boolean(p));
  } catch {
    return [];
  }
}

function findProductByName(query: string, catalog: Product[]): Product | null {
  const clean = normalizeText(query);
  const named = catalog.filter((p) => isSellable(p) && p.name.length > 2 && clean.includes(normalizeText(p.name)));
  const longest = Math.max(0, ...named.map((p) => p.name.length));
  const variants = named.filter((p) => p.name.length === longest);
  if (variants.length === 0) {
    const ranked = rankProducts(query, catalog.filter(isSellable));
    return ranked.length === 1 ? ranked[0] : null;
  }
  // The same fragrance can exist as a standard box and a budget pack
  return (
    variants.find((p) => new RegExp(`\\b${Number(p.price)}\\b`).test(clean)) ||
    variants.find((p) => /budget/.test(clean) && /budget/i.test(p.slug)) ||
    [...variants].sort((a, b) => Number(a.price) - Number(b.price))[0]
  );
}

/** "show camphor", "agarbatti under 100": a plain product list. Everything else is a question for the AI. */
function findListRequest(query: string, catalog: Product[]) {
  const { minPrice, maxPrice, minInclusive } = parsePriceFilter(query);
  const hasPrice = minPrice !== null || maxPrice !== null;
  if (!hasPrice && !/^\s*(?:show|list|browse)\b|காட்டு/i.test(query)) return null;

  const sellable = catalog.filter(isSellable);
  const words = query.replace(/₹?\s*\d+(?:\.\d+)?(?!\s*-?\s*in\b)/gi, " ");
  const ranked = rankProducts(words, sellable);
  // Named something we do not recognise ("gifts under 200"): the AI handles that better
  if (ranked.length === 0 && extractSearchTokens(words).length > 0) return null;
  const relevant = ranked.length > 0 ? ranked : sellable;
  const matches = relevant.filter((p) => {
    const price = Number(p.price);
    if (minPrice !== null && (minInclusive ? price < minPrice : price <= minPrice)) return false;
    return maxPrice === null || price <= maxPrice;
  });
  const byPrice = [...relevant].sort((a, b) => Number(a.price) - Number(b.price));
  return { minPrice, maxPrice, matches: matches.slice(0, 6), cheapest: byPrice.slice(0, 3) };
}

function toCard(product: Product) {
  return {
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    image: getCatalogProductImage(product),
    images: product.images,
    category: product.category || "",
    note: savingOf(product) > 0 ? `MRP ₹${mrpOf(product)}, save ₹${savingOf(product)}` : product.note || product.category || "",
  };
}

function speakList(items: Product[], tamil: boolean) {
  const parts = items.map((p) => `${p.name} ₹${Number(p.price)}`);
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} ${tamil ? "மற்றும்" : "and"} ${parts[parts.length - 1]}`;
}

/** Plain answer from the database row, used when the AI service is down. */
function describeProduct(product: Product, tamil: boolean): string {
  const price = Number(product.price);
  const saving = savingOf(product);
  const priceLine = price > 0
    ? `${product.name}: ₹${price}${saving > 0 ? ` (MRP ₹${mrpOf(product)}, ${tamil ? "சேமிப்பு" : "you save"} ₹${saving})` : ""}`
    : product.name;
  const intro = product.descriptionParagraphs?.[0] || product.tagline || "";
  const inside = (product.whatsInside || []).map((item) => item.split(/\s+[-–—]\s+/)[0]);
  return [
    priceLine + (product.inStock === false ? (tamil ? " (தற்போது இருப்பில் இல்லை)" : " (out of stock)") : ""),
    intro,
    inside.length ? `${tamil ? "இதில் உள்ளவை" : "What's inside"}: ${inside.join(", ")}.` : "",
    product.burnTime ? `${tamil ? "எரியும் நேரம்" : "Burning time"}: ${product.burnTime}` : "",
  ].filter(Boolean).join("\n\n");
}

// ── AI ──
function parseAi(raw: string): { text: string; speech: string; products: string[] } | null {
  try {
    const j = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    if (typeof j?.text !== "string" || !j.text.trim()) return null;
    const clean = (value: string) => value.replace(/[*#_`]/g, "").trim();
    const text = clean(j.text);
    return {
      text,
      speech: typeof j.speech === "string" && j.speech.trim() ? clean(j.speech) : text,
      products: Array.isArray(j.products) ? j.products.filter((v: unknown): v is string => typeof v === "string").slice(0, 4) : [],
    };
  } catch {
    return null;
  }
}

/** Reject an answer that quotes a rupee amount that is not in the store data or the customer's message. */
function hasOnlyKnownPrices(answer: string, catalog: Product[], context: string): boolean {
  const amounts = [...answer.matchAll(/₹\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:rupees|ரூபாய்)/gi)]
    .map((m) => Number((m[1] || m[2]).replace(/,/g, "")));
  const known = new Set(catalog.flatMap((p) => [Number(p.price), mrpOf(p), savingOf(p)]));
  const contextAmounts = new Set((context.match(/\d+(?:\.\d+)?/g) || []).map(Number));
  return amounts.every((n) => known.has(n) || contextAmounts.has(n));
}

const modelPausedUntil = new Map<string, number>();

/** Try the configured model, then the default one. A model that fails is skipped for 10 minutes. */
async function callAi(messages: Array<{ role: string; content: string }>): Promise<string | null> {
  const key = process.env.NVIDIA_API_KEY || process.env.NVIDIA_NIM_API_KEY;
  if (!key) return null;
  const configured = process.env.NVIDIA_MODEL?.trim() || DEFAULT_AI_MODEL;
  for (const model of new Set([configured, DEFAULT_AI_MODEL])) {
    if ((modelPausedUntil.get(model) || 0) > Date.now()) continue;
    const isLast = model === DEFAULT_AI_MODEL;
    try {
      const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.2,
          max_tokens: 900,
          response_format: { type: "json_object" },
          ...(model.includes("nemotron") ? { chat_template_kwargs: { enable_thinking: false } } : {}),
        }),
        signal: AbortSignal.timeout(isLast ? 14000 : 7000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const content = (await res.json())?.choices?.[0]?.message?.content;
      if (typeof content === "string" && content.trim()) return content;
      throw new Error("empty answer");
    } catch (err) {
      console.warn(`[Chat API] ${model} failed:`, err instanceof Error ? err.message : err);
      if (!isLast) modelPausedUntil.set(model, Date.now() + 10 * 60_000);
    }
  }
  return null;
}

/** Delivery charge questions use the checkout's own rule, never the AI. */
function answerDeliveryCharge(query: string, tamil: boolean): string | null {
  if (!SHIPPING_CONFIG.enabled) return null;
  if (!/deliver|shipping|courier|டெலிவரி|கூரியர்/i.test(query)) return null;
  if (!/charge|cost|fees?\b|how much|free|price|₹|rupee|எவ்வளவு|கட்டண|சார்ஜ்|இலவச/i.test(query)) return null;
  const { standardFee, extendedFee } = SHIPPING_CONFIG;
  const clean = query.toLowerCase();
  const pincode = clean.match(/\b[1-9]\d{5}\b/)?.[0];
  let place = pincode || "";
  let fee = pincode ? (isOver250KmFromCoimbatore({ pincode }) ? extendedFee : standardFee) : 0;
  for (const [state, districts] of Object.entries(INDIA_STATE_DISTRICTS)) {
    const district = !place && districts.find((d) => new RegExp(`\\b${d.toLowerCase().replace(/[^a-z ]/g, ".")}\\b`).test(clean));
    if (district) {
      place = district;
      fee = isOver250KmFromCoimbatore({ city: district, state }) ? extendedFee : standardFee;
    }
  }
  if (place) return tamil ? `${place}-க்கு டெலிவரி கட்டணம் ₹${fee}.` : `Delivery to ${place} is ₹${fee}.`;
  return tamil
    ? `கோயம்புத்தூரிலிருந்து 250 கி.மீ.க்குள் டெலிவரி கட்டணம் ₹${standardFee}. அதற்கு மேல் ₹${extendedFee}.`
    : `Delivery is ₹${standardFee} within 250 km of Coimbatore and ₹${extendedFee} beyond that. The exact charge shows at checkout once you choose your district.`;
}

function buildSystemPrompt(catalog: Product[], relevant: Product[], categories: StoreCategory[], tamil: boolean, voice: boolean): string {
  const priceText = (p: Product) => (Number(p.price) > 0 ? `₹${Number(p.price)}` : "price not listed");
  const list = catalog
    .map((p) => `${p.slug} | ${p.name} | ${[...new Set([...(p.categoryLabels || []), p.subCategory].filter(Boolean))].join(", ")} | ${priceText(p)}${savingOf(p) ? ` (MRP ₹${mrpOf(p)})` : ""}${p.inStock === false ? " | out of stock" : ""}`)
    .join("\n");
  const details = relevant
    .map((p) => `### ${p.name} (${p.slug}), ${priceText(p)}${savingOf(p) ? `, MRP ₹${mrpOf(p)}, saves ₹${savingOf(p)}` : ""}${p.couponCode ? `, coupon ${p.couponCode}` : ""}\n${(p.description || "").slice(0, 2500)}`)
    .join("\n\n");
  // Same fragrance sold in two packs: spell out both prices so neither is left out
  const names = [...new Set(relevant.map((p) => p.name))];
  const variants = names
    .map((name) => catalog.filter((p) => p.name === name && isSellable(p)))
    .filter((group) => group.length > 1)
    .map((group) => `${group[0].name} comes in ${group.length} packs: ${group.map((p) => `${p.subCategory || p.category} ${priceText(p)}`).join(", ")}. Mention each price.`)
    .join("\n");
  const delivery = SHIPPING_CONFIG.enabled
    ? `Delivery is ₹${SHIPPING_CONFIG.standardFee} within about 250 km of Coimbatore and ₹${SHIPPING_CONFIG.extendedFee} beyond that. Do not say which one applies to a place; the exact charge is shown at checkout.`
    : "The exact total is shown at checkout.";

  return `You are the shop assistant for HM Brand, an incense and pooja products workshop in Coimbatore, Tamil Nadu.

STORE
Address: ${CONTACT_ADDRESS}. Phone: ${CONTACT_PHONE_DISPLAY}. WhatsApp: ${CONTACT_WHATSAPP_DISPLAY}.
${delivery} Payment: Cash on Delivery, or UPI, cards and netbanking online.
To order: add products to the cart, open the cart, then go to checkout.
Categories: ${categories.map((c) => c.name).join(", ")}.

ALL PRODUCTS (slug | name | categories | price)
${list}

${details ? `FULL DETAILS OF THE PRODUCTS THE CUSTOMER MAY MEAN\n${details}\n\n${variants}` : ""}

RULES
- Use only the facts above. If something is not there, say you are not sure and suggest WhatsApp. Never guess prices, contents, offers, delivery dates, or health effects.
- Answer exactly what was asked, starting with the answer. Do not repeat the question.
- If asked to explain a product: say what it is, list what is inside if known, and give the price, in 2 to 4 sentences.
- Some fragrances come as a standard box and a budget pack with the same name. If the customer does not say which, give both prices.
- If the customer corrects you, apologise in a few words and answer the real question.
- You cannot add to the cart yourself. The customer can say "add" and the product name.
- Write prices as ₹ and digits. No markdown, bullets, or emojis.
- ${tamil ? "Reply in short, simple spoken Tamil, in Tamil script. Keep product, fragrance and item names in English letters, exactly as written above. Example: இந்த kit-ல் Slokam Card, Coconut Shells இருக்கு. விலை ₹299." : "Reply in simple, friendly English."}
- ${voice ? "This is a phone call: at most 2 short sentences and 3 products, then one short question." : "This is a text chat: keep it short and easy to read."}

Return ONLY JSON: {"text": "answer", "speech": "same answer for reading aloud", "products": ["slug"]}
"products" lists the slugs you talked about, most relevant first, at most ${voice ? 3 : 4}. Use [] if none.`;
}

// Detect Cart and Checkout navigation queries (including Tamil STT variations)
function checkCartOrCheckoutIntent(query: string) {
  const clean = query.toLowerCase();

  // Speech-to-text often transcribes "Add to cart" as "ஆட்டோ கார்ட்", "ஆட்டோகார்ட்", "ஆட்டோக்காரன்", etc.
  const isAddToCart =
    /\b(add\s*to\s*cart|add\s*cart)\b/i.test(clean) ||
    /ஆட்டோ\s*கார்ட்|ஆட்டோகார்ட்|ஆட்டோ\s*கார்டு|ஆட்டோக்காரன்|கார்ட்டில்\s*சேர்|கார்ட்ல\s*போடு|கார்ட்டில்\s*சேர்க்க/i.test(clean);

  const isCheckout =
    /\b(checkout|check\s*out|order\s*page|buy\s*now)\b/i.test(clean) ||
    /செக்\s*அவுட்|செக்அவுட்|செக்\s*அவுட்டு|கார்ப்\s*பேச்சு|கார்ட்\s*பேச்சு|ஆர்டர்\s*பேச்சு|ஆர்டர்\s*பேஜ்|எப்படி\s*ஆர்டர்\s*பண்றது|செக்\s*அவுட்\s*பேச்சுக்கு/i.test(clean);

  const isCart =
    /\b(cart\s*page|view\s*cart|open\s*cart|my\s*cart)\b/i.test(clean) ||
    /கார்ட்\s*பக்கம்|கார்ட்\s*பேஜ்|கார்ட்டை\s*திற|கார்ட்டை\s*பார்|என்\s*கார்ட்/i.test(clean);

  if (isAddToCart || isCheckout || isCart) {
    return { isAddToCart, isCheckout, isCart };
  }
  return null;
}

// Detect request for office address, location, phone, call, whatsapp, direct contact
function checkContactIntent(query: string): boolean {
  const clean = query.toLowerCase();
  return (
    /\b(office|address|location|where\s*is\s*(?:the\s*)?(?:office|workshop|store|shop)|contact|phone|call|whatsapp|mobile|number|reach\s*you|customer\s*care|support)\b/i.test(clean) ||
    /ஆபீஸ்|அலுவலகம்|அட்ரஸ்|முகவரி|எங்க\s*இருக்கு|எங்கே\s*இருக்கு|பட்டறை\s*எங்கே|கால்\s*பண்ண|போன்|தொலைபேசி|தொடர்பு|வாட்ஸ்அப்|வாட்ஸ்\s*அப்|கஸ்டமர்\s*கேர்|நம்பர்|எண்(?=\s|$)|டீடைல்ஸ்\s*தான்|டீடெயில்ஸ்\s*தான்|எங்க\s*இருக்குது/i.test(clean)
  );
}

// Detect request for product categories
function checkCategoryIntent(query: string): boolean {
  const clean = query.toLowerCase();
  return (
    /\b(categor(?:y|ies)|what\s*(?:kinds?|types?|categories)\s*(?:do\s*you\s*have|are\s*there)|what\s*do\s*you\s*sell|all\s*categories|list\s*categories)\b/i.test(clean) ||
    /கேட்டகிரி|கேட்டகரி|வகைகள்|பிரிவு|பிரிவுகள்|என்னென்ன\s*(?:பிரிவு|வகை|கேட்டகிரி|ப்ராடக்ட்|பொருள்)|ப்ராடக்ட்ஸ்.*கேட்டகிரி|கேட்டகிரி.*ப்ராடக்ட்|எல்லா\s*கேட்டகிரி|எல்லா\s*வகைகளும்|என்ன\s*ப்ராடக்ட்ஸ்\s*இருக்கு|கேட்டகிரிஸ்|கேட்டகரிஸ்/i.test(clean)
  );
}

// Detect request for special offers, discounts, budget packs, deals
function checkOffersIntent(query: string): boolean {
  const clean = query.toLowerCase();
  return (
    /\b(offer|offers|discount|discounts|deal|deals|sale|sales|combo|combos|budget\s*pack|super\s*budget|savings?|best\s*price|cheap|lowest\s*price|value\s*pack)\b/i.test(clean) ||
    /ஆஃபர்|ஆபர்|தள்ளுபடி|டிஸ்கவுண்ட்|சலுகை|சலுகைகள்|பட்ஜெட்\s*பேக்|பட்ஜெட்|கொம்போ|சேமிப்பு|குறைந்த\s*விலை|மலிவு\s*விலை|ஆஃபர்கள்|ஆபர்கள்|தள்ளுபடிகள்|ஆபர்ஸ்|ஆபர்ல|ஆஃபர்ல/i.test(clean)
  );
}

function checkAddByNameIntent(query: string): boolean {
  return /\badd\b|\bput\b.*\bcart\b|சேர்|போடு|கார்ட்/i.test(query);
}

// "yes" / "ஆமா" / "சரி" after the agent offered to add a product
function checkYesIntent(query: string): boolean {
  return /^\s*(?:yes|yeah|yep|ok(?:ay)?|sure|please|add\s+it|go\s+ahead)\b|^\s*(?:ஆமா|ஆமாம்|ஆம்|சரி|ஓகே|சேர்|போடு)/i.test(query);
}

// Detect request for company / brand details
function checkBrandDetailsIntent(query: string): boolean {
  const clean = query.toLowerCase();
  return (
    /\b(details\s+(?:of|about)\s+(?:this\s+|the\s+|your\s+)?(?:company|brand|workshop|business|store|factory|firm)|company\s+(?:details|information|info|profile)|brand\s+(?:details|information|info|story)|workshop\s+(?:details|story)|about\s+(?:this\s+|the\s+|your\s+)?(?:company|brand|workshop|hm|business|store)|tell\s+me\s+about\s+(?:this\s+|the\s+|your\s+)?(?:company|brand|workshop|hm)|who\s+are\s+you|what\s+is\s+(?:this\s+|the\s+|your\s+)?(?:company|brand|hm)|who\s+owns|about\s+us|our\s+story|craftsmanship\s+story)\b/i.test(clean) ||
    (/(?=.*detail)(?=.*company)/i.test(clean)) ||
    (/(?=.*about)(?=.*company)/i.test(clean)) ||
    (/(?=.*who)(?=.*company)/i.test(clean)) ||
    (/(?=.*not\s+products?)(?=.*(?:company|brand|detail|about))/i.test(clean)) ||
    /பிராண்டோட\s*டீடெயில்ஸ்|பிராண்ட்\s*டீடைல்ஸ்|பிராண்ட்\s*விவரம்|உங்களை\s*பற்றி|கம்பெனி\s*விவரம்|கம்பெனி\s*டீடைல்ஸ்|இந்த\s*கம்பெனி|நிறுவனம்\s*பற்றி|ஹெச்\s*எம்\s*பிராண்ட்|பட்டறை\s*பற்றி|யார்\s*நீங்கள்|பிராண்டோட|தொழிற்சாலை\s*பற்றி/i.test(clean)
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, query, hint, voice = false } = body;
    const trimmed = (typeof message === "string" ? message : typeof query === "string" ? query : "").trim().slice(0, 600);
    const history: ChatMessageInput[] = (Array.isArray(body.history) ? body.history : [])
      .filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-8)
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1200) }));
    // The widget may already have put the current message in the history
    if (history.at(-1)?.role === "user" && history.at(-1)?.content.trim() === trimmed) history.pop();

    const isTamilRequest = body.mode === "ta" || hasTamil(trimmed);
    const lang = isTamilRequest ? "ta-IN" : "en-IN";
    // The hint is the widget's English guess for Tamil speech; for English text it only adds noise
    const localQuery = isTamilRequest && typeof hint === "string" ? `${trimmed} ${hint.slice(0, 100)}` : trimmed;

    const products = await getLiveCatalog();
    const categories = await getLiveCategories(products);
    const cartOptions = [
      { label: isTamilRequest ? "கார்ட்டை திற" : "Open cart", value: "cart" },
      { label: isTamilRequest ? "செக் அவுட்" : "Checkout", value: "go_to_checkout" },
    ];
    const categoryOptions = categories.slice(0, 4).map((c) => ({ label: c.name, value: `show ${c.name}` }));
    const respond = (reply: string, source: string, cards: Product[] = [], extra: Record<string, unknown> = {}) =>
      NextResponse.json({
        success: true,
        reply,
        speech: reply,
        lang,
        matchedProducts: cards.filter(isSellable).map(toCard),
        suggestedOptions: cards.length ? cartOptions : [],
        source,
        ...extra,
      });

    if (!trimmed) {
      return respond(isTamilRequest ? "எந்த பொருள் பற்றி தெரிய வேண்டும்?" : "Which product would you like to know about?", "empty", [], { suggestedOptions: categoryOptions });
    }

    // 1. "Add Rose", or "yes" after the assistant offered one product
    const lastAssistant = [...history].reverse().find((m) => m.role === "assistant");
    const offeredToAdd = Boolean(lastAssistant && /\badd\b|சேர்/i.test(lastAssistant.content));
    if (checkAddByNameIntent(trimmed) || (offeredToAdd && checkYesIntent(trimmed))) {
      const product = findProductByName(localQuery, products) || (lastAssistant ? findProductByName(lastAssistant.content, products) : null);
      if (product) {
        const reply = isTamilRequest
          ? `${product.name} (₹${Number(product.price)}) கார்ட்டில் சேர்த்துவிட்டேன். வேறு ஏதாவது வேண்டுமா?`
          : `Done, I've added ${product.name} (₹${Number(product.price)}) to your cart. Anything else?`;
        return respond(reply, "add-by-name", [product], { action: "add_to_cart", addProduct: toCard(product) });
      }
    }

    // 2. Cart, checkout and contact buttons
    const cartOrCheckout = checkCartOrCheckoutIntent(trimmed);
    if (cartOrCheckout) {
      if (isTamilRequest) {
        const reply = cartOrCheckout.isCheckout
          ? "செக் அவுட் பக்கத்திற்கு செல்ல கீழே உள்ள 'செக் அவுட் செல்லவும்' பட்டனை கிளிக் செய்யுங்கள். அங்கு உங்கள் முகவரியை கொடுத்து Cash on Delivery அல்லது ஆன்லைன் மூலம் ஆர்டர் செய்யலாம்."
          : "பொருட்களை கார்ட்டில் சேர்க்க ஒவ்வொரு தயாரிப்பின் கீழும் உள்ள 'Add' பட்டனை தட்டுங்கள். கார்ட்டில் உள்ள பொருட்களை பார்க்க அல்லது ஆர்டர் செய்ய கீழே உள்ள பட்டன்களை பயன்படுத்தவும்:";
        const speech = cartOrCheckout.isCheckout
          ? "செக் அவுட் செல்ல கீழே உள்ள பட்டனை தட்டுங்கள்."
          : "கார்ட்டை பார்க்க அல்லது செக் அவுட் செல்ல கீழே உள்ள பட்டன்களை தட்டுங்கள்.";

        return NextResponse.json({
          success: true,
          reply,
          speech,
          lang: "ta-IN",
          action: cartOrCheckout.isCheckout ? "checkout" : "open_cart",
          matchedProducts: [],
          suggestedOptions: [
            { label: "💳 செக் அவுட் செல்லவும் (Checkout)", value: "go_to_checkout" },
            { label: "🛒 கார்ட்டை திற (Open Cart)", value: "cart" },
            { label: "🛍️ தயாரிப்புகளை பார் (Shop)", value: "all_products" },
          ],
          source: "intent-cart-checkout",
        });
      } else {
        const reply = cartOrCheckout.isCheckout
          ? "To proceed with checkout, click the 'Proceed to Checkout' button below. You can enter your delivery address and pay via COD or UPI/Cards."
          : "Click 'Add' on any product card to put it in your cart. To view your cart items or place your order, use the buttons below:";
        const speech = cartOrCheckout.isCheckout
          ? "Click the button below to proceed to checkout."
          : "Tap the buttons below to open your cart or proceed to checkout.";

        return NextResponse.json({
          success: true,
          reply,
          speech,
          lang: "en-IN",
          action: cartOrCheckout.isCheckout ? "checkout" : "open_cart",
          matchedProducts: [],
          suggestedOptions: [
            { label: "💳 Proceed to Checkout", value: "go_to_checkout" },
            { label: "🛒 Open Cart", value: "cart" },
            { label: "🛍️ Browse All Products", value: "all_products" },
          ],
          source: "intent-cart-checkout",
        });
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 1.5. Instant Intent Check: Office Location & Direct Contact
    // ─────────────────────────────────────────────────────────────
    if (checkContactIntent(trimmed)) {
      const contactActions = [
        {
          type: "whatsapp",
          label: "வாட்ஸ்அப்-ல் பேசுங்கள்",
          detail: CONTACT_WHATSAPP_DISPLAY,
          href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("வணக்கம் HM Brand, எனக்கு உங்கள் தயாரிப்புகள் பற்றி கூடுதல் தகவல் தேவை.")}`,
        },
        {
          type: "call",
          label: "எங்களை அழைக்கவும்",
          detail: CONTACT_PHONE_DISPLAY,
          href: `tel:${CONTACT_PHONE_TEL}`,
        },
        {
          type: "location",
          label: "வழித்தடம் பெறுங்கள்",
          detail: "Google Maps",
          href: CONTACT_MAPS_URL,
        },
      ];

      const contactActionsEn = [
        {
          type: "whatsapp",
          label: "Chat on WhatsApp",
          detail: CONTACT_WHATSAPP_DISPLAY,
          href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello HM Brand, I would like to inquire about your products.")}`,
        },
        {
          type: "call",
          label: "Call our team",
          detail: CONTACT_PHONE_DISPLAY,
          href: `tel:${CONTACT_PHONE_TEL}`,
        },
        {
          type: "location",
          label: "Get directions",
          detail: "Open Google Maps",
          href: CONTACT_MAPS_URL,
        },
      ];

      if (isTamilRequest) {
        const reply = `எங்கள் அலுவலகம் மற்றும் பட்டறை முகவரி:\n${CONTACT_ADDRESS}\n\nதொடர்பு கொள்ள அல்லது வழித்தடம் பெற கீழே தேர்வு செய்யுங்கள்.`;
        const speech = `எங்கள் அலுவலகம் கோயம்புத்தூர் பீளமேட்டில் அமைந்துள்ளது. கீழே உள்ள பட்டன்களை தட்டி நேரடியாக அழைக்கலாம் அல்லது வாட்ஸ்அப் செய்யலாம்.`;

        return NextResponse.json({
          success: true,
          reply,
          speech,
          lang: "ta-IN",
          contactActions,
          matchedProducts: [],
          source: "intent-contact-tamil",
        });
      } else {
        const reply = `Our office and workshop:\n${CONTACT_ADDRESS}\n\nChoose an option below to contact us or get directions.`;
        const speech = `Our workshop is located on Peelamedu Main Road, Coimbatore. Tap the call or WhatsApp button below to reach our team.`;

        return NextResponse.json({
          success: true,
          reply,
          speech,
          lang: "en-IN",
          contactActions: contactActionsEn,
          matchedProducts: [],
          source: "intent-contact-english",
        });
      }
    }

    // 3. Categories
    if (checkCategoryIntent(trimmed) && categories.length > 0) {
      const reply = isTamilRequest ? "விரும்பிய தயாரிப்பு வகையைத் தேர்ந்தெடுக்கவும்." : "Choose a category to browse.";
      return respond(reply, "live-categories", [], { matchedCategories: categories });
    }

    // 4. About the company
    if (checkBrandDetailsIntent(trimmed)) {
      const brandActionsTa = [
        {
          type: "workshop",
          label: "பட்டறையைப் பாருங்கள்",
          href: "/craftsmanship",
        },
        {
          type: "call",
          label: "எங்களை அழைக்கவும்",
          detail: CONTACT_PHONE_DISPLAY,
          href: `tel:${CONTACT_PHONE_TEL}`,
        },
        {
          type: "whatsapp",
          label: "வாட்ஸ்அப்பில் பேசுங்கள்",
          detail: CONTACT_WHATSAPP_DISPLAY,
          href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("வணக்கம் HM Brand, உங்கள் நிறுவனம் பற்றி மேலும் விவரங்கள் தேவை.")}`,
        },
        {
          type: "contact_page",
          label: "முகவரி மற்றும் தொடர்பு",
          href: "/contact",
        },
      ];

      const brandActionsEn = [
        {
          type: "workshop",
          label: "Visit our workshop",
          href: "/craftsmanship",
        },
        {
          type: "call",
          label: "Call our team",
          detail: CONTACT_PHONE_DISPLAY,
          href: `tel:${CONTACT_PHONE_TEL}`,
        },
        {
          type: "whatsapp",
          label: "Chat on WhatsApp",
          detail: CONTACT_WHATSAPP_DISPLAY,
          href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello HM Brand, I would like to learn more about your company and workshop.")}`,
        },
        {
          type: "contact_page",
          label: "Address and contact",
          href: "/contact",
        },
      ];

      if (isTamilRequest) {
        const reply = "HM Brand கோயம்புத்தூர் பீளமேட்டில் உள்ள எங்கள் குடும்ப அகர்பத்தி தயாரிப்பு நிறுவனம்.";
        const speech = reply;

        return NextResponse.json({
          success: true,
          reply,
          speech,
          lang: "ta-IN",
          contactActions: brandActionsTa,
          matchedCategories: [],
          matchedProducts: [],
          source: "intent-brand-details-tamil",
        });
      } else {
        const reply = "HM Brand is our family run incense workshop in Peelamedu, Coimbatore.";
        const speech = reply;

        return NextResponse.json({
          success: true,
          reply,
          speech,
          lang: "en-IN",
          contactActions: brandActionsEn,
          matchedCategories: [],
          matchedProducts: [],
          source: "intent-brand-details-english",
        });
      }
    }

    if (products.length === 0) {
      return respond(
        isTamilRequest
          ? "தயாரிப்பு பட்டியலை இப்போது ஏற்ற முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்."
          : "I can’t load the product list right now. Please try again in a moment.",
        "catalog-unavailable",
      );
    }

    const deliveryAnswer = answerDeliveryCharge(trimmed, isTamilRequest);
    if (deliveryAnswer) return respond(deliveryAnswer, "delivery-charge");

    // 5. Plain lists: offers, "show camphor", "under ₹100"
    const followUp = isTamilRequest ? "எதை கார்ட்டில் சேர்க்கட்டும்?" : "Which one should I add to your cart?";
    const respondList = (intro: string, items: Product[], source: string) =>
      respond(intro, source, voice ? items.slice(0, 3) : items, {
        speech: voice ? `${intro.replace(/\.$/, ":")} ${speakList(items.slice(0, 3), isTamilRequest)}. ${followUp}` : intro,
      });

    const priced = carryForwardPriceDirection(localQuery, history);
    const list = findListRequest(priced, products);
    if (list && list.matches.length > 0) {
      const intro = list.maxPrice !== null
        ? (isTamilRequest ? `₹${list.maxPrice}-க்குள் உள்ள தயாரிப்புகள் இவை.` : `Here are products up to ₹${list.maxPrice}.`)
        : list.minPrice !== null
          ? (isTamilRequest ? `₹${list.minPrice}-க்கு மேல் உள்ள தயாரிப்புகள் இவை.` : `Here are products above ₹${list.minPrice}.`)
          : (isTamilRequest ? "இதோ தயாரிப்புகள்." : "Here you go.");
      return respondList(intro, list.matches, "live-list");
    }
    if (list && list.maxPrice !== null) {
      const cheapest = speakList(list.cheapest, isTamilRequest);
      return respond(
        isTamilRequest
          ? `₹${list.maxPrice}-க்குள் எங்களிடம் தயாரிப்பு இல்லை. குறைந்த விலை தேர்வுகள்: ${cheapest}.`
          : `We don’t have anything under ₹${list.maxPrice}. Our lowest-priced options are ${cheapest}.`,
        "live-list-empty",
        list.cheapest,
      );
    }

    const relevant = rankProducts(localQuery, products).slice(0, 4);
    if (checkOffersIntent(trimmed) && relevant.length === 0) {
      const offers = getOfferProducts(products);
      if (offers.length > 0) {
        return respondList(isTamilRequest ? "எங்கள் தற்போதைய சலுகைகள் இவை." : "Here are our current offers.", offers, "live-offers");
      }
    }

    // 6. Everything else is answered by the AI from the database details
    if (relevant.length === 0) relevant.push(...(await searchBackend(localQuery, products)));
    const lastUser = [...history].reverse().find((m) => m.role === "user");
    // "how long does it burn?" refers to what was just discussed
    const context = relevant.length > 0
      ? relevant
      : rankProducts(`${lastUser?.content || ""}`, products).slice(0, 3);

    const system = buildSystemPrompt(products, context, categories, isTamilRequest, Boolean(voice));
    const raw = await callAi([
      { role: "system", content: system },
      ...history.slice(-6),
      { role: "user", content: isTamilRequest ? `${trimmed}\n\n(Reply in 2 or 3 short, simple Tamil sentences in Tamil script. Copy every product name, fragrance and item name in English letters exactly as written in the store data; never translate them.)` : trimmed },
    ]);
    const answer = raw ? parseAi(raw) : null;
    if (answer && hasOnlyKnownPrices(`${answer.text} ${answer.speech}`, products, `${trimmed} ${SHIPPING_CONFIG.standardFee} ${SHIPPING_CONFIG.extendedFee}`)) {
      const chosen = answer.products
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p));
      // Never show web addresses such as "jasmine-budget-pack" in a sentence
      const withNames = (text: string) =>
        chosen.reduce((out, p) => (p.slug.includes("-") ? out.split(p.slug).join(p.name) : out), text);
      return respond(withNames(answer.text), "ai", chosen, { speech: withNames(answer.speech) });
    }
    if (answer) console.warn("[Chat API] AI answer dropped: it quoted a price that is not in the catalog.");

    // 7. AI unavailable: answer from the database row
    if (context.length > 0) return respond(describeProduct(context[0], isTamilRequest), "live-product", context);

    return respond(
      isTamilRequest
        ? "மன்னிக்கவும், சரியாகப் புரியவில்லை. எந்த பொருள் பற்றி தெரிய வேண்டும்?"
        : "Sorry, I couldn’t find that. Tell me a product name, or pick a category.",
      "fallback",
      [],
      { suggestedOptions: categoryOptions },
    );
  } catch (error) {
    console.error("[Chat API] Error:", error);
    return NextResponse.json({ success: false, error: "Failed to process chat query." }, { status: 500 });
  }
}
