import { LandingPage } from "@/components/home";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title:
    "zynqart - Free Online Store for Nigerian Sellers | No More 'DM for Price'",
  description:
    "Create your free online store in minutes. Stop replying to DMs manually, get a professional storefront with Nigerian payment integration (Paystack, Flutterwave). Perfect for WhatsApp vendors, Instagram sellers & studentpreneurs.",
  keywords: [
    "how to sell on WhatsApp Nigeria",
    "free online store Nigeria",
    "create online store Nigeria",
    "DM for price alternative",
    "stop dm for price",
    "online store for small business Nigeria",
    "sell online without website knowledge",
    "WhatsApp business store",
    "Instagram shop Nigeria",
    "online store builder Nigeria",
    "ecommerce website Nigeria",
    "free website for small business",
    "student business Nigeria",
    "side hustle store",
    "small business website Nigeria",
    "vendor website Nigeria",
    "Nigerian payment gateway integration",
    "Paystack store",
    "Flutterwave online store",
    "inventory management Nigeria",
    "self service invoice Nigeria",
    "sell products online Lagos",
    "online shop Abuja",
    "naira payment store",
  ],
  authors: [{ name: "zynqart", url: "https://zynqart.store" }],
  creator: "zynqart",
  publisher: "zynqart",
  openGraph: {
    title: "zynqart - Free Online Store for Nigerian Sellers | No More 'DM for Price'",
    description:
      "Create your free online store in minutes. Stop replying to DMs manually, get a professional storefront with Nigerian payment integration (Paystack, Flutterwave). Perfect for WhatsApp vendors, Instagram sellers & studentpreneurs.",
    images: [
      {
        url: "/images/screenshots/image.png",
        width: 1919,
        height: 1046,
        alt: "zynqart - Online Store Builder for Nigerian Sellers",
      },
    ],
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    siteName: "zynqart",
    type: "website",
    locale: "en_NG",
  },
  twitter: {
    card: "summary_large_image",
    title: "zynqart - Free Online Store for Nigerian Sellers | No More 'DM for Price'",
    description:
      "Create your free online store in minutes. Stop replying to DMs manually, get a professional storefront with Nigerian payment integration (Paystack, Flutterwave). Perfect for WhatsApp vendors, Instagram sellers & studentpreneurs.",
    images: [
      {
        url: "/images/screenshots/image.png",
        width: 1919,
        height: 1046,
      },
    ],
    creator: "@zynqart",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://zynqart.store",
  },
  category: "E-commerce",
  classification: "Business/E-commerce",
  other: {
    "geo.region": "NG",
    "geo.country": "Nigeria",
    "target-audience": "Nigerian small business owners, social media vendors",
  },
};

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/#organization",
        "name": "zynqart",
        "url": (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/",
        "logo": "https://zynqart.store/images/screenshots/image.png",
        "sameAs": [
          "https://twitter.com/zynqart"
        ]
      },
      {
        "@type": "SoftwareApplication",
        "name": "zynqart",
        "operatingSystem": "All",
        "applicationCategory": "BusinessApplication",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "NGN"
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}
