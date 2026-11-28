import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "../../../lib/projects";
import { projectMetadata } from "../../../lib/site";
import { projectGraph } from "../../../lib/structured-data";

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

export default async function ProjectPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) {
    notFound();
  }

  return (
    <main id="main" className="project-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectGraph(project)) }}
      />
      <div className="wrap">
        <p>
          <Link href="/">Aniket Arora</Link>
        </p>
        <h1>{project.title}</h1>
        <h2>Question</h2>
        <p>{project.question ?? project.pending}</p>
        <h2>What I built</h2>
        <p>{project.built}</p>
        <h2>Result</h2>
        <p>{project.result ?? project.pending}</p>
        {project.labels ? (
          <>
            <h2>Stack</h2>
            <p>{project.labels}</p>
          </>
        ) : null}
        {project.githubUrl && project.githubLabel ? (
          <p>
            <a className="ext" href={project.githubUrl}>
              {project.githubLabel}
            </a>
          </p>
        ) : null}
        {project.liveUrl && project.liveLabel ? (
          <p>
            <a className="ext" href={project.liveUrl}>
              {project.liveLabel}
            </a>
          </p>
        ) : null}
      </div>
    </main>
  );
}
