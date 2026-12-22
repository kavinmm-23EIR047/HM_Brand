import WholesalePage from "@/app/_pages/wholesale/WholesalePage";
import { buildBreadcrumbJsonLd, buildPageMetadata, buildWholesaleFaqJsonLd } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Wholesale Agarbatti & Dealership Enquiry | HM Brand Coimbatore",
  description:
    "Partner directly with HM Brand Coimbatore for wholesale pricing, supermarket supply, area dealership, temple bulk cartons & custom wedding return-gift packs.",
  canonical: "/wholesale",
  keywords: [
    "wholesale agarbatti supplier Coimbatore",
    "agarbatti dealership Tamil Nadu",
    "factory direct incense wholesale",
    "bulk cup sambrani wholesale supplier",
    "kirana supermarket pooja distributor",
    "wedding return gift incense bulk",
  ],
});

export default function Page() {
  const faqJsonLd = buildWholesaleFaqJsonLd();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Wholesale & Dealership", url: "/wholesale" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <WholesalePage />
    </>
  );
}
