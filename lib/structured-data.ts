import {
  country,
  employer,
  homeDescription,
  jobTitle,
  locality,
  sameAs,
  siteName,
  siteUrl
} from "./site";

export type ProjectJson = {
  slug: string;
  title: string;
  summary: string;
  labels: string;
  githubUrl: string | null;
  liveUrl: string | null;
};

function isRepositoryUrl(url: string) {
  const parts = new URL(url).pathname.split("/").filter(Boolean);
  return parts.length >= 2;
}

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: siteName,
        url: siteUrl,
        image: `${siteUrl}/assets/images/Face_Blob_50.png`,
        jobTitle,
        worksFor: {
          "@type": "Organization",
          name: employer
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: locality,
          addressCountry: country
        },
        sameAs
      },
      {
        "@type": "WebSite",
        name: siteName,
        url: siteUrl,
        inLanguage: "en",
        description: homeDescription
      }
    ]
  };
}

export function projectGraph(project: ProjectJson) {
  const pageUrl = `${siteUrl}/projects/${project.slug}`;
  const repository = project.githubUrl && isRepositoryUrl(project.githubUrl);
  const node: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": repository ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    description: project.summary,
    url: pageUrl,
    keywords: project.labels,
    author: {
      "@type": "Person",
      name: siteName,
      url: siteUrl
    }
  };

  if (repository && project.githubUrl) {
    node.codeRepository = project.githubUrl;
  }

  if (project.liveUrl) {
    node.sameAs = project.liveUrl;
  }

  return node;
}
