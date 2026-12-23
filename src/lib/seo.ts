import type { Metadata } from "next";
import {
  CONTACT_ADDRESS,
  CONTACT_PHONE_TEL,
} from "./contact-info";
import { hasProductRating, type Product } from "./products";

export const SITE_URL = "https://www.hmagarbattis.com";
export const SITE_NAME = "HM Agarbattis";
export const BRAND_FULL_NAME = "HM Brand — Jayam Associates";
export const DEFAULT_OG_IMAGE = "/images/banners/offer-12-in-1-desktop.webp";

/**
 * High-intent terms that describe the business without repeating the same
 * phrase on every page. Search engines use the visible copy and structured
 * data most heavily; these keywords keep the metadata aligned with that copy.
 */
export const CORE_SEO_KEYWORDS = [
  "HM Brand Coimbatore",
  "HM Agarbattis Coimbatore",
  "agarbatti manufacturer in Coimbatore",
  "incense stick manufacturer Coimbatore",
  "natural agarbatti manufacturer Tamil Nadu",
  "agarbatti wholesale supplier Coimbatore",
  "handmade agarbatti Coimbatore",
  "agarbatti factory Peelamedu",
  "pooja products manufacturer Coimbatore",
  "natural incense brand India",
];

export const COIMBATORE_SERVICE_AREAS = [
  "Peelamedu",
  "Sowri Palayam",
  "Singanallur",
  "Gandhipuram",
  "RS Puram",
  "Saibaba Colony",
  "Ramanathapuram",
  "Saravanampatti",
  "Kalapatti",
  "Ganapathy",
  "Ukkadam",
  "Sundarapuram",
  "Kuniyamuthur",
  "Podanur",
  "Sulur",
  "Annur",
  "Pollachi",
  "Tiruppur",
  "Coimbatore",
  "Tamil Nadu",
  "India",
];

export interface PageSeoInput {
  title: string;
  description: string;
  canonical: string;
  keywords: string[];
  image?: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  canonical,
  keywords,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
}: PageSeoInput): Metadata {
  const fullUrl = canonical === "/" ? SITE_URL : `${SITE_URL}${canonical}`;

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_NAME,
      url: fullUrl,
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

/**
 * Site-wide Organization, LocalBusiness & WebSite SearchAction JSON-LD graph.
 */
export function getSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        legalName: BRAND_FULL_NAME,
        url: SITE_URL,
        description:
          "HM Brand is a Coimbatore-based agarbatti manufacturer making natural incense sticks, dhoop, cup sambrani and Bhimseni camphor for homes, retailers and wholesale partners.",
        knowsAbout: [
          "Agarbatti manufacturing",
          "Natural incense sticks",
          "Cup sambrani",
          "Bhimseni camphor",
          "Pooja essentials",
        ],
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/images/hm-brand-logo.png`,
          width: 1024,
          height: 1024,
        },
        email: "jayamassociatescoimbatore@gmail.com",
        telephone: CONTACT_PHONE_TEL,
        sameAs: ["https://instagram.com/hmagarbatti5"],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: CONTACT_PHONE_TEL,
            contactType: "customer service",
            areaServed: "IN",
            availableLanguage: ["English", "Tamil"],
          },
          {
            "@type": "ContactPoint",
            telephone: "+918682805730",
            contactType: "sales",
            areaServed: "IN",
            availableLanguage: ["English", "Tamil"],
          },
        ],
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#localbusiness`,
        name: BRAND_FULL_NAME,
        url: SITE_URL,
        image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        telephone: CONTACT_PHONE_TEL,
        priceRange: "₹12 – ₹500",
        serviceType: [
          "Agarbatti manufacturer",
          "Incense stick manufacturer",
          "Pooja products wholesaler",
          "Natural incense retailer",
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Peelamedu Main Rd, Sowri Palayam",
          addressLocality: "Coimbatore",
          addressRegion: "Tamil Nadu",
          postalCode: "641028",
          addressCountry: "IN",
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            opens: "09:00",
            closes: "20:00",
          },
        ],
        areaServed: COIMBATORE_SERVICE_AREAS,
        description: `HM Brand manufactures handcrafted natural botanical agarbattis, pure Bhimseni camphor, cup sambrani and dhoop sticks at ${CONTACT_ADDRESS}.`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildProductJsonLd(product: Product) {
  const productUrl = `${SITE_URL}/product/${encodeURIComponent(product.slug)}`;
  const rawUrls: string[] = [];
  if (product.images && product.images.length > 0) {
    for (const item of product.images) {
      if (item && typeof item.url === "string" && item.url.trim()) rawUrls.push(item.url.trim());
    }
  }
  if (rawUrls.length === 0 && typeof product.image === "string" && product.image.trim()) {
    rawUrls.push(product.image.trim());
  }

  const images = rawUrls.map((img) =>
    img.startsWith("http") ? img : `${SITE_URL}${img.startsWith("/") ? img : `/${img}`}`
  );

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.note || `${product.name} handcrafted natural pooja essential from HM Agarbattis Coimbatore.`,
    image: images.length > 0 ? images : [`${SITE_URL}${DEFAULT_OG_IMAGE}`],
    sku: product.slug,
    category: product.category,
    brand: {
      "@type": "Brand",
      name: "HM Brand",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: Number(product.price || 0).toFixed(2),
      availability:
        product.inStock === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: BRAND_FULL_NAME,
      },
    },
  };

  if (hasProductRating(product)) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount || 1,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

export function buildWholesaleFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is the minimum order quantity for HM Brand wholesale?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "HM Brand supports flexible mixed-carton starter trial orders beginning at ₹5,000 across natural agarbattis, Bhimseni camphor, cup sambrani and dhoop sticks.",
        },
      },
      {
        "@type": "Question",
        name: "Do you provide GST invoices and dispatch across Tamil Nadu and South India?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Every trade and dealership order from our Peelamedu, Coimbatore workshop includes GST tax billing and fast dispatch via parcel lorry transport or courier.",
        },
      },
      {
        "@type": "Question",
        name: "Which HM Brand packs are most popular for supermarkets and temple stores?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our 12-in-1 Budget Pack bundles, Super Series 100g incense packs, Loban Cup Sambrani boxes and Pure Bhimseni Camphor tablets see strong repeat retail demand.",
        },
      },
    ],
  };
}
