import type { Metadata } from "next";
import Script from "next/script";
import "./globals.scss";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/website/ScrollToTop";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://battletheory.net";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BattleTheory | High-Performance Military Intelligence",
    template: "%s | BattleTheory",
  },
  description:
    "Tactical history, interactive battle maps, declassified archives, and modern military tech analysis by BattleTheory.",
  applicationName: "BattleTheory",
  alternates: {
    canonical: "./",
  },
  icons: {
    icon: [
      { url: "/fav-icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/fav-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: ["/fav-icon-48.png"],
    apple: [{ url: "/fav-icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  keywords: [
    "BattleTheory",
    "BattleTheory39",
    "Military History",
    "Tactical Intelligence",
    "Battle Maps",
    "World War History",
    "Defense News",
  ],
  authors: [{ name: "BattleTheory", url: SITE_URL }],
  creator: "BattleTheory",
  publisher: "BattleTheory",
  other: {
    "facebook-domain-verification": "ykfrwqiost92cxaqmqbqeevip1yvpv",
    "p:domain_verify": "a0d5f19f62cfdcc1f3791c3635fd7fe8",
  },
  openGraph: {
    title: "BattleTheory | High-Performance Military Intelligence",
    description:
      "Tactical history, battle maps, declassified archives, and modern military tech analysis.",
    url: SITE_URL,
    siteName: "BattleTheory",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "BattleTheory Tactical Intelligence Portal",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BattleTheory | Military Intelligence & History",
    description:
      "Tactical history, battle maps, and declassified defense analysis.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const brandJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "BattleTheory",
      alternateName: ["Battle Theory", "BattleTheory39"],
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/fav-icon-512.png`,
      },
      sameAs: [
        "https://www.youtube.com/@BattleTheory39",
        "https://www.facebook.com/BattleTheory39",
        "https://www.instagram.com/battletheory39",
        "https://www.linkedin.com/company/battletheory",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "BattleTheory",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/fav-icon-48.png" sizes="48x48" type="image/png" />
        <link rel="icon" href="/fav-icon-512.png" sizes="512x512" type="image/png" />
        <link rel="apple-touch-icon" href="/fav-icon-180.png" sizes="180x180" type="image/png" />
        <meta name="google-adsense-account" content="ca-pub-1624182310549814" />
        <meta
          name="facebook-domain-verification"
          content="ykfrwqiost92cxaqmqbqeevip1yvpv"
        />
        <meta
          name="p:domain_verify"
          content="a0d5f19f62cfdcc1f3791c3635fd7fe8"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(brandJsonLd) }}
        />
      </head>
      <body className="bg-[#0b0f19] text-gray-100 min-h-screen flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PXTH65GP"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {/* Google Tag Manager (GTM) */}
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-PXTH65GP');
            `,
          }}
        />

        {/* Google Analytics Tracking - BattleTheory */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-RPZ1F7N6Q4"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-RPZ1F7N6Q4');
          `}
        </Script>

        <Providers>
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <ScrollToTop />
        </Providers>
      </body>
    </html>
  );
}