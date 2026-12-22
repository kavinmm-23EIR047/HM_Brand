import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HM Agarbattis — Natural Handcrafted Incense & Pooja Essentials",
    short_name: "HM Brand",
    description:
      "Handcrafted natural botanical agarbattis, pure Bhimseni camphor, cup sambrani and dhoop sticks from Peelamedu, Coimbatore.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6EC",
    theme_color: "#9E1830",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
