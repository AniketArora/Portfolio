import { brandBlue } from "../lib/brand";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Roboto } from "next/font/google";
import ConsentAnalytics from "./components/ConsentAnalytics";
import CookieBanner from "./components/CookieBanner";
import { siteGraph } from "../lib/structured-data";
import { homeDescription, homeTitle, siteName, siteUrl, twitterHandle } from "../lib/site";
import "../css/normalize.css";
import "../css/screen.css";
import "../css/consent.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-roboto"
});

const structuredData = siteGraph();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: `%s | ${siteName}`
  },
  description: homeDescription,
  manifest: "/site.webmanifest?v=2",
  icons: {
    icon: [
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/assets/images/Favicon.svg?v=2", sizes: "any", type: "image/svg+xml" }
    ],
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }
    ],
    other: [
      { rel: "mask-icon", url: "/safari-pinned-tab.svg?v=2", color: brandBlue }
    ]
  },
  other: {
    "msapplication-TileColor": brandBlue
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
    type: "website",
    siteName,
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    site: twitterHandle,
    creator: twitterHandle
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brandBlue
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className={roboto.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData)
          }}
        />
        {children}
        <CookieBanner />
        <ConsentAnalytics />
      </body>
    </html>
  );
}
