"use client";

import * as Collapsible from "@radix-ui/react-collapsible";
import { useState } from "react";
import { projects } from "../../content/site";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

const findingsTodo = "TODO(aniket): Write what the comparison found.";

export function MobileCases() {
  return (
    <ul className="m-only m-cases">
      {projects.items.map((project) => (
        <CaseRow key={project.id} project={project} />
      ))}
    </ul>
  );
}

function CaseRow({ project }: { project: (typeof projects.items)[number] }) {
  const [open, setOpen] = useState(false);
  const title = "titleMobile" in project && project.titleMobile ? project.titleMobile : project.title;

  return (
    <li>
      <Collapsible.Root open={open} onOpenChange={setOpen}>
        <div className="t">
          <h3>{title}</h3>
          <Badge variant={project.badge.variant}>{project.badge.text}</Badge>
        </div>
        <p className="s">{project.summary}</p>
        <Collapsible.Trigger asChild>
          <Button variant="ghost" size="lg" className="disc" aria-expanded={open}>
            {open ? "Hide case study" : "Read case study"} <span className="chev" aria-hidden="true" />
          </Button>
        </Collapsible.Trigger>
        <Collapsible.Content className="m-case-body">
          <p className="meta mono">{project.metaMobile}</p>
          <dl>
            <div>
              <dt>Question</dt>
              <dd>{"questionMobile" in project && project.questionMobile ? project.questionMobile : project.question}</dd>
            </div>
            <div>
              <dt>What I built</dt>
              <dd>{"builtMobile" in project && project.builtMobile ? project.builtMobile : project.built}</dd>
            </div>
            <div>
              <dt>Result</dt>
              <dd>
                {"resultMobile" in project && project.resultMobile ? project.resultMobile : project.result}
                {"resultPending" in project && project.resultPending ? (
                  <>
                    {" "}
                    <span className="ph-inline">{project.resultPending}</span> {findingsTodo}
                  </>
                ) : null}
              </dd>
            </div>
          </dl>
          <div className="links">
            {project.links.map((link) => (
              <Button key={link.href} variant={link.variant} size="lg" asChild>
                <a className="ext" href={link.href}>
                  {link.label}
                </a>
              </Button>
            ))}
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </li>
  );
}
