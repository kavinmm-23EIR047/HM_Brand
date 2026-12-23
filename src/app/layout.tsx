import type { Metadata, Viewport } from "next";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { CartDrawer } from "@/components/cart-drawer";
import { SearchModal } from "@/components/search-modal";
import { NotificationToast } from "@/components/notification-toast";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { WebPushNotificationPrompt } from "@/components/web-push-manager";
import { ChatbotWidget } from "@/components/chatbot-widget";
import { LeftAgarbattis } from "@/components/left-agarbattis";
import { ScrollProgress } from "@/components/motion/reveal";
import {
  CORE_SEO_KEYWORDS,
  DEFAULT_OG_IMAGE,
  getSiteJsonLd,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#9E1830",
};

export const metadata: Metadata = {
  title: {
    default: "HM Brand Agarbattis | Coimbatore Manufacturer",
    template: "%s",
  },
  description:
    "HM Brand is a Coimbatore agarbatti manufacturer making natural incense sticks, Bhimseni camphor, cup sambrani and dhoop in Peelamedu for pooja, retail and wholesale.",
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  authors: [{ name: "HM Brand — Jayam Associates, Coimbatore" }],
  creator: "HM Brand",
  publisher: "HM Brand — Jayam Associates",
  category: "Shopping",
  verification: {
    google: "xWGBplocMn93fDfPZ3ovgswCw6KKtwuk4VrL7D5rm-E",
  },
  keywords: [
    ...CORE_SEO_KEYWORDS,
    "natural agarbatti sticks online",
    "pure Bhimseni camphor",
    "cup sambrani Tamil Nadu",
    "kesar loban dhoop",
    "12 in 1 agarbatti pack",
    "soot-free pooja incense",
    "daily pooja essentials India",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: "HM Brand Agarbattis | Coimbatore Manufacturer of Natural Incense",
    description:
      "Shop natural botanical agarbattis, pure Bhimseni camphor and cup sambrani made by HM Brand at our Peelamedu, Coimbatore manufacturing workshop.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "HM Brand 12-in-1 Natural Agarbatti Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HM Agarbattis | Handcrafted Incense & Daily Pooja Essentials",
    description:
      "Natural flower agarbattis, pure Bhimseni camphor & cup sambrani from Coimbatore.",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="w-full overflow-x-clip"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Cinzel:wght@400;500;600;700;800;900&family=Manrope:wght@400;500;600;700;800&family=Marcellus&family=Outfit:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(getSiteJsonLd()) }}
        />
      </head>
      <body
        className="bg-brand-surface text-brand-ink antialiased min-h-screen w-full max-w-full overflow-x-clip font-sans"
        suppressHydrationWarning
      >
        <StoreProvider>
          <ScrollProgress />
          {children}
          <CartDrawer />
          <SearchModal />
          <NotificationToast />
          <MobileBottomNav />
          <WebPushNotificationPrompt />
          <ChatbotWidget />
          <LeftAgarbattis />
        </StoreProvider>
      </body>
    </html>
  );
}
