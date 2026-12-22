import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin",
          "/cart",
          "/checkout",
          "/account",
          "/login",
          "/register",
          "/signup",
          "/wishlist",
        ],
      },
    ],
    sitemap: "https://www.hmagarbattis.com/sitemap.xml",
    host: "https://www.hmagarbattis.com",
  };
}
