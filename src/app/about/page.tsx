import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About HM Brand | Peelamedu Coimbatore Incense Workshop & Story",
  description:
    "Discover how HM Agarbattis handcrafts gentle natural incense using loban, guggul resins, dried flower powders & real bamboo in Peelamedu, Coimbatore.",
  canonical: "/about",
  image: "/images/workshop/team-counter.webp",
  keywords: [
    "about HM Agarbattis",
    "HM Brand Peelamedu workshop",
    "Coimbatore incense manufacturers story",
    "natural loban guggul incense",
    "family safe pooja agarbatti",
    "traditional incense craft Tamil Nadu",
  ],
});

export { default } from "@/app/_pages/about/AboutPage";
