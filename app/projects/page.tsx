import type { Metadata } from "next";
import Link from "next/link";
import ProjectIcon from "./ProjectIcon";
import { projectGroups, projects } from "../../lib/projects";
import { indexableRobots, siteName, twitterHandle } from "../../lib/site";

const title = "Projects";
const description =
  "Explore Aniket Arora’s work in machine learning, analytics and product design, from Formula 1 strategy to predictive maintenance.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  robots: indexableRobots,
  openGraph: { title, description, url: "/projects", siteName, type: "website" },
  twitter: { title, description, site: twitterHandle, card: "summary_large_image" }
};

export default function ProjectArchive() {
  return (
    <>
      <h1 className="c-projects__title">
        Projects<span>.</span>
      </h1>
      {projectGroups.map((group) => (
        <section className="c-projects__row" key={group}>
          <h2>{group}</h2>
          <div>
            {projects
              .filter((project) => project.group === group)
              .map((project) => (
                <Link
                  className="c-projects__entry"
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                >
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <ProjectIcon name="article" />
                </Link>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
