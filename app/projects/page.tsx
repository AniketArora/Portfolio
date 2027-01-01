import type { Metadata } from "next";
import Archive from "./Archive";
import { projects } from "../../lib/projects";
import { indexableRobots, siteName, twitterHandle } from "../../lib/site";

const title = "Projects";
const description =
  "Explore Aniket Arora’s work in machine learning, analytics and product design, from Formula 1 strategy to predictive maintenance.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  robots: indexableRobots,
  openGraph: {
    title,
    description,
    url: "/projects",
    siteName,
    type: "website",
  },
  twitter: {
    title,
    description,
    site: twitterHandle,
    card: "summary_large_image",
  },
};

export default function ProjectArchive() {
  return (
    <>
      <h1 className="c-projects__title">
        Projects<span>.</span>
      </h1>
      <Archive
        items={projects.map(
          ({ slug, title, summary, labels, year, image, group, fields }) => ({
            slug,
            title,
            summary,
            labels,
            year,
            image,
            group,
            fields,
          }),
        )}
      />
    </>
  );
}
