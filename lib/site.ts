import type { Metadata } from "next";

export const indexableRobots: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1
  }
};

export const siteUrl = "https://aniketarora.be";
export const email = "arora.aniket@hotmail.com";
export const emailLink = "mailto:" + email;
export const siteName = "Aniket Arora";
export const jobTitle = "Senior Data Scientist";
export const employer = "IBM Consulting";
export const locality = "Brussels";
export const country = "Belgium";
export const twitterHandle = "@AniketArora_1";

export const homeTitle = "Aniket Arora, Senior Data Scientist in Brussels";
export const homeDescription =
  "Explore Aniket Arora’s data science work at IBM Consulting, interactive Formula 1 replay, AI fitness prototype and The Lab’s data science notebooks.";

export const sameAs = [
  "https://www.linkedin.com/in/aniket-arora/",
  "https://github.com/AniketArora",
  "https://x.com/AniketArora_1"
];

export const contentDate = "2027-01-02";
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
    robots: indexableRobots,
    openGraph: {
      title: project.title,
      description: project.summary,
      url: path,
      type: "article",
      siteName,
      locale: "en_US"
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
      site: twitterHandle,
      creator: twitterHandle
    }
  };
}
