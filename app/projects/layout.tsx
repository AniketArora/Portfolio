import Link from "next/link";
import ProjectIcon from "./ProjectIcon";
import type { ReactNode } from "react";
import { brandBlue, monogramPath } from "../../lib/brand";
import { siteName } from "../../lib/site";
import "../../css/projects.css";

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="c-projects">
      <a className="c-skip" href="#project-content">
        Skip to content
      </a>
      <nav className="c-projects__nav" aria-label="Portfolio">
        <Link href="/" aria-label={`${siteName} home`}>
          <svg width="48" viewBox="0 0 54 34" fill={brandBlue} aria-hidden="true">
            <path d={monogramPath} />
          </svg>
          <span>{siteName}</span>
        </Link>
        <Link href="/projects">All projects</Link>
        <a href="mailto:arora.aniket@hotmail.com">Get in touch</a>
      </nav>
      <main id="project-content">{children}</main>
      <footer className="c-projects__footer">
        <Link href="/">
          <ProjectIcon name="home" /> Back to portfolio
        </Link>
        <a href="/resume.pdf">
          <ProjectIcon name="article" /> Résumé
        </a>
      </footer>
    </div>
  );
}
