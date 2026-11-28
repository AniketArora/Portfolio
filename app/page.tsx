import Image from "next/image";
import { actions, contact, experience, figures, now, projects, site, social } from "../content/site";
import { MobileCases } from "../components/site/mobile-cases";
import { WorkTabs } from "../components/site/work-tabs";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

const findingsTodo = "TODO(aniket): Write what the comparison found.";

export default function HomePage() {
  return (
    <main id="main">
      <section className="hero" id="top">
        <div className="wrap grid">
          <h1>{site.name}</h1>
          <p className="pos">{site.positioning}</p>
          <div className="actions">
            <Button variant="primary" size="lg" asChild>
              <a href={`mailto:${site.email}`}>{actions.email}</a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href={site.resumeHref}>{actions.resume}</a>
            </Button>
            <div className="links">
              <Button variant="ghost" size="lg" asChild>
                <a className="ext" href="https://f1.aniketarora.be">
                  Pit Wall
                </a>
              </Button>
              {social.map((item) => (
                <Button key={item.href} variant="ghost" size="lg" asChild>
                  <a className="ext" href={item.href}>
                    {item.label}
                  </a>
                </Button>
              ))}
            </div>
          </div>
          <Button className="hero-pit" variant="ghost" size="lg" asChild>
            <a className="ext" href="https://f1.aniketarora.be">
              Pit Wall
            </a>
          </Button>
          <div className="figs">
            {figures.map((figure) => (
              <div className="fig" key={figure.id}>
                <p className="lbl">{figure.label}</p>
                <span className="fig-val display">{figure.value}</span>
              </div>
            ))}
          </div>
          <div className="m-only m-figs">
            {figures.map((figure) => (
              <div key={figure.id}>
                <span className="lbl">{figure.labelMobile}</span>
                <span className="fig-val display">{figure.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="now">
        <div className="wrap grid">
          <div className="c-head">
            <h2>{now.heading}</h2>
            <p className="dek">
              Updated <span className="mono">{site.updated}</span>
            </p>
          </div>
          <dl className="rows c-body">
            {now.rows.map((row) => (
              <div key={row.id} className={row.id === "role" ? "m-hide" : undefined}>
                <dt>{row.label}</dt>
                <dd>
                  {row.id === "side-project" ? (
                    <a href="https://f1.aniketarora.be">{row.value}</a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="sec" id="work">
        <div className="wrap grid">
          <div className="c-head">
            <h2>Work</h2>
            <p className="dek">What I do at IBM Consulting.</p>
          </div>
          <div className="c-body">
            <WorkTabs />
          </div>
        </div>
      </section>

      <section className="sec" id="experience">
        <div className="wrap grid">
          <div className="c-head">
            <h2>{experience.heading}</h2>
            <p className="dek">{experience.dek}</p>
          </div>
          <div className="c-body">
            <Table className="d-only">
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead>Organisation</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {experience.groups[0].rows.map((row) => (
                  <TableRow key={row.role}>
                    <TableCell>{row.role}</TableCell>
                    <TableCell>{row.organisation}</TableCell>
                    <TableCell className="mono">{row.dates}</TableCell>
                    <TableCell>{row.location}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="grp">
                  <TableCell colSpan={4}>Education</TableCell>
                </TableRow>
                {experience.groups[1].rows.map((row) => (
                  <TableRow key={row.role}>
                    <TableCell>{row.role}</TableCell>
                    <TableCell>{row.organisation}</TableCell>
                    <TableCell className="mono">{row.dates}</TableCell>
                    <TableCell>{row.location}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <ul className="m-only m-exp">
              {experience.groups.map((group) => (
                <GroupList key={group.id} label={group.label} rows={group.rows} />
              ))}
            </ul>
            <p className="tbl-foot">
              <Button variant="ghost" asChild>
                <a href={site.resumeHref}>{actions.resumeFull}</a>
              </Button>
            </p>
          </div>
        </div>
      </section>

      <section className="sec" id="projects">
        <div className="wrap grid">
          <div className="c-head">
            <h2>{projects.heading}</h2>
            <p className="dek">{projects.dek}</p>
          </div>
          <div className="c-body">
            <div className="cases d-only">
              {projects.items.map((project) => (
                <article
                  className={project.id === "pit-wall" ? "case case-featured" : "case"}
                  key={project.id}
                  id={project.id}
                >
                  <div className="case-head">
                    <h3>{project.title}</h3>
                    <Badge variant={project.badge.variant}>{project.badge.text}</Badge>
                  </div>
                  <p className="case-meta mono">{project.meta}</p>
                  {"image" in project && project.image ? (
                    <figure className="case-shot">
                      <Image
                        className="only-light"
                        src={project.image.light}
                        alt={project.image.alt}
                        width={project.image.width}
                        height={project.image.height}
                      />
                      <Image
                        className="only-dark"
                        src={project.image.dark}
                        alt=""
                        width={project.image.width}
                        height={project.image.height}
                      />
                    </figure>
                  ) : null}
                  <div className="case-body">
                    <dl>
                      <div>
                        <dt>Question</dt>
                        <dd>{project.question}</dd>
                      </div>
                      <div>
                        <dt>What I built</dt>
                        <dd>{project.built}</dd>
                      </div>
                      <div>
                        <dt>Result</dt>
                        <dd>
                          {project.result}
                          {"resultPending" in project && project.resultPending ? (
                            <>
                              {" "}
                              <span className="ph-inline">{project.resultPending}</span> {findingsTodo}
                            </>
                          ) : null}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="case-foot">
                    {project.links.map((link) => (
                      <Button key={link.href} variant={link.variant} asChild>
                        <a className="ext" href={link.href}>
                          {link.label}
                        </a>
                      </Button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <MobileCases />
          </div>
        </div>
      </section>

      <section className="sec" id="contact">
        <div className="wrap grid">
          <div className="c-head">
            <h2>{contact.heading}</h2>
          </div>
          <div className="c-body">
            <p className="contact-lead">{contact.lead}</p>
            <div className="contact-actions">
              <Button variant="primary" size="lg" asChild>
                <a href={`mailto:${site.email}`}>{actions.email}</a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href={site.resumeHref}>{actions.resume}</a>
              </Button>
            </div>
            <dl className="contact-links">
              {contact.links.map((link) => (
                <div key={link.label} className={link.label === "Email" ? "m-hide" : undefined}>
                  <dt>{link.label}</dt>
                  <dd>
                    <a href={link.href}>{link.short}</a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </main>
  );
}

function GroupList({
  label,
  rows
}: {
  label: string;
  rows: readonly { role: string; roleMobile?: string; datesMobile: string }[];
}) {
  return (
    <>
      <li className="grp">{label}</li>
      {rows.map((row) => (
        <li key={row.role}>
          <span>{row.roleMobile ?? row.role}</span>
          <span className="d">{row.datesMobile}</span>
        </li>
      ))}
    </>
  );
}
