import WholesalePage from "@/app/_pages/wholesale/WholesalePage";
import { buildBreadcrumbJsonLd, buildPageMetadata, buildWholesaleFaqJsonLd } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Coimbatore Agarbatti Wholesale Supplier | HM Brand",
  description:
    "Partner with HM Brand, a Coimbatore agarbatti manufacturer, for wholesale pricing, supermarket supply, dealership, temple cartons and return-gift packs.",
  canonical: "/wholesale",
  keywords: [
    "wholesale agarbatti supplier Coimbatore",
    "agarbatti manufacturer wholesale Coimbatore",
    "incense stick wholesale supplier Tamil Nadu",
    "agarbatti dealership near Coimbatore",
    "pooja products distributor Coimbatore",
    "agarbatti factory direct wholesale",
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
