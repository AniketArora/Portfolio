import HistoryTransition from "./components/HistoryTransition";
import SiteTools from "./components/SiteTools";
import { projects } from "../lib/projects";
import "../css/tools.css";
import { brandBlue } from "../lib/brand";
import { themeColors, themeScript } from "../lib/theme";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import ConsentAnalytics from "./components/ConsentAnalytics";
import CookieBanner from "./components/CookieBanner";
import { siteGraph } from "../lib/structured-data";
import { homeDescription, homeTitle, siteName, siteUrl, twitterHandle } from "../lib/site";
import "../css/normalize.css";
import "../css/screen.css";
import "../css/consent.css";

const structuredData = siteGraph();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: `%s | ${siteName}`
  },
  description: homeDescription,
  alternates: { canonical: "/" },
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
  colorScheme: "light dark"
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Not in viewport: Next re-renders those tags on every navigation
            and would drop the theme toggle's colour. lib/theme.ts syncs these. */}
        {(["light", "dark"] as const).map((theme) => (
          <meta
            key={theme}
            name="theme-color"
            media={`(prefers-color-scheme: ${theme})`}
            content={themeColors[theme]}
          />
        ))}
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData)
          }}
        />
        <SiteTools projects={projects.map(({slug, title, labels, fields, group, aliases = []}) => ({
          href: "/projects/" + slug, title, fields,
          keywords: [
            labels, ...fields, ...aliases, group,
            group === "Enterprise case studies" ? "IBM Consulting" : "",
            fields.includes("Data") || fields.includes("Machine Learning") ? "data science" : "",
          ].join(" ")
        }))}>
          {children}
        </SiteTools>
        <HistoryTransition />
        <CookieBanner />
        <ConsentAnalytics />
      </body>
    </html>
  );
}
