export type PartnerCategory = "retail" | "temple" | "featured";

export interface PartnerEntry {
  id: string;
  name: string;
  logo: string;
  category: PartnerCategory;
  tag: string;
  note: string;
}

export const PARTNER_CATEGORY_META: Record<
  PartnerCategory,
  { label: string; heading: string; description: string }
> = {
  retail: {
    label: "Supermarkets & Stores",
    heading: "Shelves Where Families Pick Us Up",
    description:
      "Neighbourhood kiranas, busy city supermarkets, and trusted family stores across Coimbatore and Tamil Nadu that keep HM Brand stocked for weekly pooja shopping.",
  },
  temple: {
    label: "Temples & Trusts",
    heading: "Devotional Trusts & Sanctuaries",
    description:
      "Sacred spaces and long-standing trusts around Coimbatore where gentle, natural agarbatti and sambrani burn through morning archanai and evening deeparadhana.",
  },
  featured: {
    label: "Associations, Media & Expos",
    heading: "Industry Bodies, Radio & Exhibition Floors",
    description:
      "Manufacturing guilds that keep traditional incense standards honest, regional radio voices, and local exhibition floors where we meet customers face to face.",
  },
};

export const PARTNERS: PartnerEntry[] = [
  // ── 13 RETAIL & SUPERMARKET PARTNERS ──
  {
    id: "premier",
    name: "Premier",
    logo: "/images/partners/premier.png",
    category: "retail",
    tag: "Retail Stockist",
    note: "Carries our natural agarbattis and pooja essentials in the everyday home-needs aisle.",
  },
  {
    id: "jiomart",
    name: "JioMart",
    logo: "/images/partners/jiomart.png",
    category: "retail",
    tag: "Grocery & Online",
    note: "Brings our incense packs straight to families ordering weekly groceries from home.",
  },
  {
    id: "sree-swami-hypermarket",
    name: "Sree Swami Hypermarket",
    logo: "/images/partners/sree-swami-hypermarket.png",
    category: "retail",
    tag: "Hypermarket • Coimbatore",
    note: "A busy family stop where our 10-in-1 aroma packs and cup sambrani move alongside morning provisions.",
  },
  {
    id: "kovai-pazhamudir-nilayam",
    name: "Kovai Pazhamudir Nilayam",
    logo: "/images/partners/kovai-pazhamudir-nilayam.png",
    category: "retail",
    tag: "Since 1965 • Coimbatore",
    note: "Just as households stop here for fresh fruits and pooja flowers, many pick up our agarbattis right at the counter.",
  },
  {
    id: "amutha-stores",
    name: "Amutha Stores",
    logo: "/images/partners/amutha-stores.png",
    category: "retail",
    tag: "Family Store • Coimbatore",
    note: "An old-school neighbourhood store where regular customers ask for our jasmine and rose packs by name.",
  },
  {
    id: "fresh-aanjaneya-pazhamudir-nilayam",
    name: "Fresh Aanjaneya Pazhamudir Nilayam",
    logo: "/images/partners/fresh-aanjaneya-pazhamudir-nilayam.png",
    category: "retail",
    tag: "Fresh & Pooja Mart",
    note: "Stocks our flower-rolled sticks and sambrani cups for quick Friday and festival errands.",
  },
  {
    id: "ideal-supermart",
    name: "iDeal Supermart",
    logo: "/images/partners/ideal-supermart.png",
    category: "retail",
    tag: "Supermarket Partner",
    note: "Keeps our full retail range accessible for weekend household shopping.",
  },
  {
    id: "sri-velmurugan-store",
    name: "Sri Velmurugan Store",
    logo: "/images/partners/sri-velmurugan-store.png",
    category: "retail",
    tag: "Provision Store",
    note: "A warm local counter where families pick up camphor, dhoop cones, and daily agarbatti.",
  },
  {
    id: "easy-supermarket",
    name: "Easy Supermarket",
    logo: "/images/partners/easy-supermarket.png",
    category: "retail",
    tag: "Self-Service Mart",
    note: "Makes picking up fresh pooja packs effortless alongside kitchen staples.",
  },
  {
    id: "annur-ss-mart",
    name: "Annur SS Mart",
    logo: "/images/partners/annur-ss-mart.png",
    category: "retail",
    tag: "Retail Partner • Annur",
    note: "Serves homes around Annur and northern Coimbatore with genuine HM Brand incense packs.",
  },
  {
    id: "kovais-supermart",
    name: "Kovai's Supermart",
    logo: "/images/partners/kovais-supermart.png",
    category: "retail",
    tag: "Supermart • Coimbatore",
    note: "Carries our signature red and gold boxes for everyday morning and evening prayers.",
  },
  {
    id: "supreme-supermarket",
    name: "Supreme Supermarket",
    logo: "/images/partners/supreme-supermarket.png",
    category: "retail",
    tag: "Retail Stockist",
    note: "One of our regular retail shelves for both single fragrance sticks and value family packs.",
  },
  {
    id: "ganesh-department-stores",
    name: "Ganesh Department Stores",
    logo: "/images/partners/ganesh-department-stores.png",
    category: "retail",
    tag: "Department Store",
    note: "Stocks our natural incense and camphor range in the household pooja corner.",
  },

  // ── 3 TEMPLE & SPIRITUAL PARTNERS ──
  {
    id: "sanganur-sree-ayyappa-seva-samithi",
    name: "Sanganur Sree Ayyappa Seva Samithi, Coimbatore",
    logo: "/images/partners/sanganur-sree-ayyappa-seva-samithi.png",
    category: "temple",
    tag: "Devotional Trust • Sanganur",
    note: "We feel blessed to supply gentle, eye-friendly incense and sambrani for bhajans and mandala poojas.",
  },
  {
    id: "sri-naga-sai-trust",
    name: "Sri Naga Sai Trust, Coimbatore",
    logo: "/images/partners/sri-naga-sai-trust.png",
    category: "temple",
    tag: "Saibaba Kovil (Estd. 1939)",
    note: "Trusted inside one of Coimbatore's oldest and most cherished Sai sanctuaries on Mettupalayam Road.",
  },
  {
    id: "iskcon-coimbatore",
    name: "ISKCON Coimbatore",
    logo: "/images/partners/iskcon-coimbatore.png",
    category: "temple",
    tag: "Temple Sanctuary • Coimbatore",
    note: "Where pure aromatic sticks and loban accompany daily kirtans and serene evening aartis.",
  },

  // ── 9 FEATURED ASSOCIATIONS, MEDIA & EXPOS ──
  {
    id: "aiama",
    name: "AIAMA",
    logo: "/images/partners/aiama.png",
    category: "featured",
    tag: "All India Agarbathi Manufacturers Association",
    note: "Standing alongside India's national incense fraternity since 1949 in backing craftspeople and honest materials.",
  },
  {
    id: "tisma",
    name: "TISMA",
    logo: "/images/partners/tisma.png",
    category: "featured",
    tag: "The Instant Sambirani Manufacturers Association",
    note: "Committed to clean-burning, resin-rich cup sambrani standards across Tamil Nadu workshops.",
  },
  {
    id: "psg-products",
    name: "Products of PSG Products",
    logo: "/images/partners/psg-products.png",
    category: "featured",
    tag: "Enterprise Showcase",
    note: "Featured among homegrown Coimbatore makers carrying regional craft forward with pride.",
  },
  {
    id: "smiley-events",
    name: "Smiley Events",
    logo: "/images/partners/smiley-events.png",
    category: "featured",
    tag: "City Exhibitions",
    note: "Where families stopped by our live counter to smell unlit and lit sticks before taking a box home.",
  },
  {
    id: "tamilnadu-pooja-products-sangamam",
    name: "Tamilnadu Pooja Products Sangamam",
    logo: "/images/partners/tamilnadu-pooja-products-sangamam.png",
    category: "featured",
    tag: "Pooja Makers Sangamam",
    note: "Connecting honest regional pooja workshops and sharing traditional recipes across districts.",
  },
  {
    id: "suryan-fm-935",
    name: "93.5 Suryan FM Radio",
    logo: "/images/partners/suryan-fm-935.png",
    category: "featured",
    tag: "Media Feature",
    note: "Showcased on Coimbatore's favourite morning radio waves for local entrepreneurship and clean incense.",
  },
  {
    id: "buoyant-events",
    name: "Buoyant Events",
    logo: "/images/partners/buoyant-events.png",
    category: "featured",
    tag: "Trade & Cultural Fairs",
    note: "Hosted our fragrance stalls where neighbours could talk directly with the people who roll their incense.",
  },
  {
    id: "stallzone",
    name: "Stallzone",
    logo: "/images/partners/stallzone.png",
    category: "featured",
    tag: "Expo Marketplace",
    note: "Connecting local workshops with thousands of weekend visitors at Coimbatore pop-up melas.",
  },
  {
    id: "codissia",
    name: "CODISSIA",
    logo: "/images/partners/codissia.png",
    category: "featured",
    tag: "Coimbatore Small Industries Association",
    note: "Rooted in Coimbatore's industrious maker community at CODISSIA Trade Fair Complex exhibitions.",
  },
];

export const RETAIL_PARTNERS = PARTNERS.filter((p) => p.category === "retail");
export const TEMPLE_PARTNERS = PARTNERS.filter((p) => p.category === "temple");
export const FEATURED_PARTNERS = PARTNERS.filter((p) => p.category === "featured");
