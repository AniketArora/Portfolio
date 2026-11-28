import type { Metadata } from "next";

export const siteUrl = "https://aniketarora.be";
export const siteName = "Aniket Arora";
export const jobTitle = "Senior Data Scientist";
export const employer = "IBM Consulting";
export const locality = "Brussels";
export const country = "Belgium";
export const twitterHandle = "@AniketArora_1";

export const homeTitle = "Aniket Arora · Senior Data Scientist, AI agents and forecasting";
export const homeDescription =
  "Senior Data Scientist at IBM Consulting in Brussels. I build and test AI agents and forecasting models.";
export const ogImage = "/og-image.webp";

export const sameAs = [
  "https://www.linkedin.com/in/aniket-arora/",
  "https://github.com/AniketArora",
  "https://x.com/AniketArora_1"
];

export const contentDate = "2026-11-28";
export const resumeLastModified = "2026-08-23T23:29:59+02:00";

type PageCopy = {
  slug: string;
  title: string;
  summary: string;
};

export function projectMetadata(project: PageCopy): Metadata {
  const path = `/projects/${project.slug}`;

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: path
    },
    openGraph: {
      title: project.title,
      description: project.summary,
      url: path,
      type: "article",
      siteName,
      locale: "en_US",
      images: [{ url: ogImage, width: 1200, height: 630, alt: homeTitle }]
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
      site: twitterHandle,
      creator: twitterHandle,
      images: [ogImage]
    }
  };
}
