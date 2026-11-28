import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Barlow_Condensed } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import ConsentAnalytics from "./components/ConsentAnalytics";
import { SiteChrome } from "../components/site/chrome";
import { siteGraph } from "../lib/structured-data";
import { homeDescription, homeTitle, ogImage, siteName, siteUrl, twitterHandle } from "../lib/site";
import "./globals.css";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: "700",
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-barlow"
});

const structuredData = siteGraph();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: `%s | ${siteName}`
  },
  description: homeDescription,
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [{ rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#1d3f4e" }]
  },
  other: {
    "msapplication-TileColor": "#1d3f4e"
  },
  alternates: {
    canonical: "/"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1
    }
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
    type: "website",
    siteName,
    locale: "en_US",
    images: [{ url: ogImage, width: 1200, height: 630, alt: homeTitle }]
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    site: twitterHandle,
    creator: twitterHandle,
    images: [ogImage]
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1d3f4e"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${barlow.variable}`}
      suppressHydrationWarning
    >
      <body className="has-cookie">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(window.matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.classList.add('dark')}catch(e){}"
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SiteChrome>{children}</SiteChrome>
        <ConsentAnalytics />
      </body>
    </html>
  );
}
