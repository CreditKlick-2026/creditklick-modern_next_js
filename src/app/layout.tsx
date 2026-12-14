// Root Layout - CreditKlick
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Outfit, Source_Serif_4, JetBrains_Mono, Geist } from "next/font/google";
import "./globals.css";

import { Toaster } from 'react-hot-toast'
import { Shell } from "@/components/layout/Shell";
import { ScrollTop } from "@/components/layout/ScrollTop";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { getOrganizationSchema, getWebsiteSchema } from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: 'swap',
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: 'swap',
});

// Marketing face: plain grotesk for headlines, buttons and body (see src/styles/editorial.css)
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: 'swap',
});

// Editorial kit: serif + mono accents (see src/styles/editorial.css)
const serifDisplay = Source_Serif_4({
  variable: "--font-serif-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: 'swap',
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: 'swap',
});

// Viewport configuration for mobile optimization
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#155dfc',
}

export const metadata: Metadata = {
  title: {
    default: "CreditKlick - Your Financial Partner",
    template: "%s | CreditKlick"
  },
  description: "CreditKlick - Check your credit score, compare loans, and get the best financial deals. India's fastest growing financial marketplace.",
  keywords: ["credit score", "free credit report", "personal loan", "home loan", "business loan", "credit card", "credit klick", "credit repair", "gold loan", "EMI calculator"],
  authors: [{ name: "CreditKlick" }],
  creator: "CreditKlick",
  publisher: "CreditKlick India",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://creditklick.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "CreditKlick - Your Financial Partner",
    description: "Check your credit score and get best financial products",
    url: "https://creditklick.com",
    siteName: "CreditKlick",
    images: [
      {
        url: "/assets/creditklic_next_gen.png",
        width: 1200,
        height: 630,
        alt: "CreditKlick - India's trusted credit score platform",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CreditKlick - Your Financial Partner",
    description: "Check your credit score and get best financial products",
    images: ["/assets/creditklic_next_gen.png"],
    creator: "@creditklick",
    site: "@creditklick",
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
  verification: {
    google: 'google50b7c1b7e64414ee',
    // yandex: 'your-yandex-verification-code',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
  category: 'finance',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Generate structured data schemas
  const organizationSchema = getOrganizationSchema()
  const websiteSchema = getWebsiteSchema()

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${outfit.variable} ${serifDisplay.variable} ${mono.variable} ${geist.variable}`}>
      <head>
        {/* Preconnect for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.creditklick.com" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" />

        {/* DNS Prefetch for external resources */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://api.creditklick.com" />
        <link rel="dns-prefetch" href="https://www.youtube.com" />

        {/* Structured Data - Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />

        {/* Structured Data - Website Schema with Search */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <ScrollTop />
        <Shell>
          {children}
        </Shell>
        <Toaster position="top-center" />
        <CookieConsent />
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>

        {/* Suppress Tawk.to Chat Widget */}
        <script
          id="tawk-suppress-script"
          dangerouslySetInnerHTML={{
            __html: `window.Tawk_API=window.Tawk_API||{};window.Tawk_API.hideWidget=function(){};window.Tawk_API.onLoad=function(){if(window.Tawk_API&&typeof window.Tawk_API.hideWidget==='function'){window.Tawk_API.hideWidget();}};`,
          }}
        />

        {/* Google Tag Manager - Non-blocking script loading */}
        <Script
          id="gtm-script"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5LMPZ9N');`,
          }}
        />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5LMPZ9N"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          ></iframe>
        </noscript>
      </body>
    </html>
  );
}
