import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ProjectIcon from "../ProjectIcon";
import { notFound } from "next/navigation";
import { getProject, projects } from "../../../lib/projects";
import { projectMetadata } from "../../../lib/site";
import { projectGraph } from "../../../lib/structured-data";
import { hasWorkflow, workflows } from "../../../lib/workflows";
import Architecture from "../Architecture";
import RacePreview from "../RacePreview";
import WorkoutPreview from "../WorkoutPreview";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) {
    return {};
  }
  return projectMetadata(project);
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) {
    notFound();
  }

  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const screenshot = project.image && (
    <Image
      src={project.image.src}
      alt={project.image.alt}
      width={1284}
      height={738}
      sizes="(max-width: 760px) 90vw, 600px"
      className="c-projects__image"
    />
  );

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectGraph(project)) }}
      />
      <header className="c-projects__hero" style={{
        "--project-title": "title-" + slug,
        "--project-art": "art-" + slug
      } as CSSProperties}>
        <div>
          {project.group === "Enterprise case studies" && (
            <small>Energy &amp; utilities · Anonymized client work</small>
          )}
          <h1 className="c-projects__title">
            {project.title}
            <span>.</span>
          </h1>
          <p>{project.summary}</p>
          {project.labels && (
            <div className="c-projects__tools">
              <h2>Tools</h2>
              <ul>
                {project.labels.split(",").map((tool) => (
                  <li key={tool}>{tool.trim()}</li>
                ))}
              </ul>
            </div>
          )}
          {project.liveUrl && (
            <div className="c-projects__links">
              <a href={project.liveUrl}>
                <ProjectIcon name="dashboard" /> Open Pit Wall
              </a>
              <Link href="/#content">
                <ProjectIcon name="replay" /> View race replay
              </Link>
            </div>
          )}
          {project.githubUrl && (
            <div className="c-projects__links">
              <a href={project.githubUrl}>
                <ProjectIcon name="code" /> View on GitHub
              </a>
            </div>
          )}
        </div>
        {slug === "pit-wall" ? (
          <RacePreview />
        ) : slug === "apollo-fitness" ? (
          <WorkoutPreview />
        ) : (
          screenshot
        )}
      </header>
      {project.sections.map((section) => (
        <section className="c-projects__row" key={section.title}>
          <h2>{section.title}</h2>
          <p>{section.body}</p>
        </section>
      ))}
      {hasWorkflow(slug) && <Architecture key={slug} steps={workflows[slug]} />}
      {slug === "pit-wall" && project.liveUrl && (
        <section className="c-projects__row">
          <h2>Inside Pit Wall</h2>
          <a href={project.liveUrl} className="c-projects__shot">
            {screenshot}
          </a>
        </section>
      )}
      <div className="c-projects__row c-projects__pager">
        <Link href="/projects">All projects</Link>
        <Link href={`/projects/${next.slug}`}>Next project · {next.title}</Link>
      </div>
    </article>
  );
}
