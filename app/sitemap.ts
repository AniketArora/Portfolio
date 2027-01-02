import { experiment } from "../lib/lab";
import type { MetadataRoute } from "next";
import { projects } from "../lib/projects";
import { contentDate, resumeLastModified, siteUrl } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: contentDate,
      priority: 1
    },
    {
      url: `${siteUrl}/resume.pdf`,
      lastModified: resumeLastModified,
      priority: 0.8
    },
    { url: `${siteUrl}/projects`, lastModified: contentDate, priority: 0.9 },
    { url: `${siteUrl}/lab`, lastModified: contentDate },
    { url: `${siteUrl}${experiment.path}`, lastModified: contentDate },
    ...projects.map((project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
      lastModified: contentDate,
      priority: 0.7
    }))
  ];
}
