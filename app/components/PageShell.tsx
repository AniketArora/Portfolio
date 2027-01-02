import { ToolButtons } from "./SiteTools";
import Link from "next/link";
import ProjectIcon from "../projects/ProjectIcon";
import type { ReactNode } from "react";
import { monogramPath } from "../../lib/brand";
import { emailLink, siteName } from "../../lib/site";
import "../../css/projects.css";

export default function PageShell({ children, lab = false }: { children: ReactNode; lab?: boolean }) {
  return (
    <div className="c-projects">
      <a className="c-skip" href="#project-content">
        Skip to content
      </a>
      <nav className="c-projects__nav" aria-label="Portfolio">
        <Link href="/" aria-label={`${siteName} home`}>
          <svg width="48" viewBox="0 0 54 34" className="c-logo" aria-hidden="true">
            <path d={monogramPath} />
          </svg>
          <span>{siteName}</span>
        </Link>
        <ToolButtons />
        {lab ? <Link href="/lab">The Lab</Link> : <Link href="/projects">All projects</Link>}
        <a href={emailLink}>Get in touch</a>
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
