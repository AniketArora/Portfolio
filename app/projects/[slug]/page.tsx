import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "../../../lib/projects";
import { projectMetadata, siteName } from "../../../lib/site";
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
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectGraph(project))
        }}
      />
      <article className="o-container c-container__content">
        <div className="c-content c-project-page">
          <p>
            <Link href="/">{siteName}</Link>
          </p>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          {project.image ? (
            <Image
              src={project.image.src}
              alt={project.image.alt}
              width={project.image.width}
              height={project.image.height}
              sizes="(max-width: 991px) 100vw, 1088px"
              priority
              fetchPriority="high"
            />
          ) : null}
          {project.labels ? (
            <>
              <h2>Stack</h2>
              <p>{project.labels}</p>
            </>
          ) : null}
          {project.githubUrl && project.githubLabel ? (
            <p>
              <a href={project.githubUrl}>{project.githubLabel}</a>
            </p>
          ) : null}
          {project.liveUrl && project.liveLabel ? (
            <p>
              <a href={project.liveUrl}>{project.liveLabel}</a>
            </p>
          ) : null}
          <p>{project.placeholder}</p>
        </div>
      </article>
    </main>
  );
}
