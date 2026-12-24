import type { Metadata } from "next";
import Image from "next/image";
import NavToggle from "./components/NavToggle";
import ScrollNavbar from "./components/ScrollNavbar";
import { featuredProjects, otherProjects } from "../lib/projects";
import { indexableRobots } from "../lib/site";

export const metadata: Metadata = {
  alternates: {
    canonical: "/"
  },
  robots: indexableRobots
};

const GithubIcon = ({ size }: { size: number }) => (
  <svg className="c-project__link" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const FolderIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    width="40"
    height="40"
    viewBox="0 0 40 40"
  >
    <g data-name="Mask Group 2" transform="translate(-448 -3528)" clipPath="url(#clip-path)">
      <path
        d="M36.667,6.667H19.517l-3.1-3.083a.833.833,0,0,0-.583-.25H3.333A3.333,3.333,0,0,0,0,6.667V33.333a3.333,3.333,0,0,0,3.333,3.333H36.667A3.333,3.333,0,0,0,40,33.333V10A3.333,3.333,0,0,0,36.667,6.667Z"
        transform="translate(448 3528)"
        fill="#1d3f4e"
      />
    </g>
  </svg>
);

const aboutHighlights = [
  "Consulting",
  "Generative AI",
  "Large Language Models (LLMs)",
  "Machine Learning & Deep Learning"
];

const experienceItems = [
  {
    company: "IBM Consulting",
    roles: [
      "Senior Data Scientist - Jan 2025 - Present · Brussels, Belgium",
      "Data Scientist - Apr 2022 - Dec 2024 · Brussels, Belgium",
      "Junior DevOps Engineer - Sep 2021 - Apr 2022 · Brussels, Belgium",
      "Automation Intern - Feb 2021 - Sep 2021 · Brussels, Belgium"
    ]
  },
  {
    company: "JD Systems BVBA",
    roles: ["Intern - Mar 2018 · Menen, Belgium"]
  }
];

const educationItems = [
  "Howest - Bachelor's degree, New Media & Communication Technology (NMCT) · 2018 - 2021",
  "Guldensporencollege Kaai - Informaticabeheer · 2016 - 2018",
  "Spes Nostra Heule - Handel · 2012 - 2016"
];

export default function HomePage() {
  return (
    <>
      <ScrollNavbar />
      <a className="c-skip" href="#content">
        Skip to content
      </a>
      <nav className="c-header" id="top">
        <div className="c-header__logo">
          <a href="#top" aria-label="A. Aniket Arora">
            <svg
              className="c-logo"
              xmlns="http://www.w3.org/2000/svg"
              width="80"
              height="80"
              viewBox="0 0 80 80"
            >
              <text id="A." fontSize="80" fontWeight="500">
                <tspan x="0" y="62">
                  A.
                </tspan>
              </text>
            </svg>
          </a>
        </div>

        <NavToggle />

        <div className="c-header__nav" id="site-menu">
          <a className="c-nav__item" href="#About">
            About
          </a>
          <a className="c-nav__item" href="#Projects">
            Projects
          </a>
          <a className="c-nav__item" href="#Contact">
            Contact
          </a>
          <a className="c-nav__item c-nav__item--button" href="/resume.pdf">
            Resume
          </a>
          <a className="c-nav__item c-nav__item--social" href="https://www.linkedin.com/in/aniket-arora/">
            LinkedIn
          </a>
          <a className="c-nav__item c-nav__item--social" href="https://github.com/AniketArora">
            GitHub
          </a>
          <a className="c-nav__item c-nav__item--social" href="https://x.com/AniketArora_1">
            X
          </a>
          <div className="c-nav__line"></div>
        </div>

        <div className="c-left__content">
          <a
            className="c-left__item"
            href="https://www.linkedin.com/in/aniket-arora/"
            aria-label="Visit LinkedIn profile"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="39.771"
              height="40"
              viewBox="0 0 39.771 40"
            >
              <g id="Group_3" data-name="Group 3" transform="translate(-807.349 -633.073)">
                <path
                  id="Path_259"
                  data-name="Path 259"
                  d="M844.149,633.073a2.9,2.9,0,0,1,2.1.845,2.742,2.742,0,0,1,.869,2.034v34.286a2.664,2.664,0,0,1-.869,2.011,2.893,2.893,0,0,1-2.057.824h-33.92a2.884,2.884,0,0,1-2.057-.824,2.66,2.66,0,0,1-.869-2.011V635.952a2.738,2.738,0,0,1,.869-2.034,2.9,2.9,0,0,1,2.1-.845h33.828Zm-25.28,12.09a3.2,3.2,0,0,0,0-4.48,3.322,3.322,0,0,0-2.423-.89,3.405,3.405,0,0,0-2.446.89,2.963,2.963,0,0,0-.937,2.24,3,3,0,0,0,.914,2.24,3.257,3.257,0,0,0,2.377.891h.046A3.376,3.376,0,0,0,818.869,645.163Zm.549,3.361h-5.989v18.057h5.989Zm21.623,7.68a8.758,8.758,0,0,0-1.966-6.125,7.1,7.1,0,0,0-8.549-.961,7.079,7.079,0,0,0-1.783,1.967v-2.56h-5.989q.045,1.051,0,9.646v8.41h5.989v-10.1a4.491,4.491,0,0,1,.183-1.463,3.642,3.642,0,0,1,1.1-1.507,3.037,3.037,0,0,1,2.011-.687,2.635,2.635,0,0,1,2.331,1.143,5.33,5.33,0,0,1,.686,2.927v9.69h5.989Z"
                />
              </g>
            </svg>
          </a>

          <a className="c-left__item" href="https://github.com/AniketArora" aria-label="Visit GitHub profile">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
          </a>

          <a className="c-left__item" href="https://x.com/AniketArora_1" aria-label="Visit X profile">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.504 11.24h-6.657l-5.213-6.817-5.96 6.817H1.69l7.73-8.84L1.216 2.25h6.822l4.713 6.231L18.244 2.25zm-1.16 17.52h1.833L6.362 4.128H4.397l12.687 15.642z" />
            </svg>
          </a>

          <div className="c-left__line"></div>
        </div>
      </nav>

      <main id="content">
      <header className="o-container">
        <div className="c-top">
          <div className="c-top__background-image">
            <div className="c-top__background">
              <Image
                src="/assets/images/Background_33.webp"
                alt=""
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
              />
            </div>
            <div className="c-top__overlay"></div>
          </div>
          <div
            className="c-top__content"
          >
            <div className="c-top__left">
              <Image
                className="c-top__face"
                src="/assets/images/Face_Blob_50.png"
                alt="Portrait of Aniket Arora"
                width={1179}
                height={1378}
                loading="eager"
              />
            </div>
            <div className="c-top__right">
              <div className="c-top__text">Hi, my name is.</div>
              <h1 className="c-top__name">Aniket Arora.</h1>
              <div className="c-top__text">And I&apos;m a Senior Data Scientist.</div>
            </div>
          </div>
        </div>
      </header>

      <div className="o-container c-container__content">
        <div className="c-content">
          <section
            className="c-content__about"
          >
            <div className="c-content__left">
              <div className="c-content__title">
                <h2 className="c-content__name" id="About">
                  About.
                </h2>
                <div className="c-content__line"></div>
              </div>
              <p className="c-about">
                Hello, my name is <span>Aniket Arora</span>. I&apos;m a <span>Senior Data Scientist</span> at{" "}
                <span>IBM Consulting</span> in <span>Belgium</span>. As a data scientist with a focus on{" "}
                <span>Generative AI</span>, I transform complex data into actionable insights that drive innovation
                and business growth. My expertise in <span>machine learning</span>, <span>deep learning</span>, and{" "}
                <span>statistical analysis</span> helps me build intelligent, data-driven solutions across industries.
                I&apos;m committed to continuous learning and exploring new methods and applications in Generative AI to
                unlock transformative potential.
              </p>
              <article className="c-about__list">
                <ul className="c-list c-list--grid">
                  {aboutHighlights.map((item) => (
                    <li key={item}>
                      <h3>{item}</h3>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
            <div
              className="c-content__right"
            >
              <Image
                src="/assets/images/undraw_programming_2svr.svg"
                alt="Programming illustration"
                width={544}
                height={290}
                unoptimized
              />
            </div>
          </section>
          <section
            className="c-content__projects c-content__experience"
          >
            <div className="c-projects__title">
              <div className="c-content__left">
                <div className="c-content__empty"></div>
              </div>
              <div className="c-content__right">
                <div className="c-content__title">
                  <div className="c-content__line"></div>
                  <h2 className="c-content__name" id="Experience">
                    Experience.
                  </h2>
                </div>
              </div>
            </div>
            <div className="c-experience__layout">
              <div className="c-experience__text">
                {experienceItems.map((experience) => (
                  <div key={experience.company}>
                    <h3>{experience.company}</h3>
                    <ul className="c-list">
                      {experience.roles.map((role) => {
                        const splitAt = role.indexOf(" - ");
                        const title = splitAt === -1 ? role : role.slice(0, splitAt);
                        const meta = splitAt === -1 ? "" : role.slice(splitAt + 3);
                        return (
                          <li key={role}>
                            <h4>
                              {title}
                              {meta ? <span className="c-experience__meta">{meta}</span> : null}
                            </h4>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="c-experience__art">
                <Image
                  className="c-experience__svg"
                  src="/assets/images/undraw_my-resume_etai.svg"
                  alt="Resume illustration"
                  width={492}
                  height={800}
                  unoptimized
                />
              </div>
            </div>
          </section>

          <section
            className="c-content__projects c-content__education"
          >
            <div className="c-education__layout">
              <div className="c-education__text">
                <div className="c-content__title">
                  <h2 className="c-content__name" id="Education">
                    Education.
                  </h2>
                  <div className="c-content__line"></div>
                </div>
                <ul className="c-list">
                  {educationItems.map((item) => (
                    <li key={item}>
                      <h3>{item}</h3>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="c-education__art">
                <Image
                  className="c-education__svg"
                  src="/assets/images/undraw_education_3vwh.svg"
                  alt="Education illustration"
                  width={744}
                  height={539}
                  unoptimized
                />
              </div>
            </div>
          </section>

          <section className="c-content__projects">
            <div
              className="c-projects__title"
            >
              <div className="c-content__left">
                <div className="c-content__empty"></div>
              </div>
              <div className="c-content__right">
                <div className="c-content__title">
                  <div className="c-content__line"></div>
                  <h2 className="c-content__name" id="Projects">
                    Projects.
                  </h2>
                </div>
              </div>
            </div>
            {featuredProjects().map((project) => {
              const projectImage = project.image ? (
                <div className="c-project__img">
                  <Image
                    className={project.home.imageClass}
                    src={project.image.src}
                    alt={project.image.alt}
                    width={project.image.width}
                    height={project.image.height}
                    sizes="(max-width: 991px) 100vw, 50vw"
                  />
                </div>
              ) : null;
              const projectContent = (
                <div className="c-project__content">
                  <div className="c-project__label">Featured</div>
                  <h3 className="c-project__name">
                    <a className="c-project__page" href={`/projects/${project.slug}`}>
                      {project.title}
                    </a>
                  </h3>
                  <p className="c-project__details">{project.summary}</p>
                  <p className="c-project__labels">{project.labels}</p>
                  {project.githubUrl || project.liveUrl ? (
                    <div className="c-project__links">
                      {project.slug === "pit-wall" && project.liveUrl ? (
                        <a
                          className="c-project__live"
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Visit Pit Wall live site"
                        >
                          Live site
                          <svg
                            className="c-project__live-arrow"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            width="16"
                            height="16"
                            fill="currentColor"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d="M10.5 2.5h11v11h-3v-5.88L4.62 21.5 2.5 19.38 16.38 5.5H10.5z" />
                          </svg>
                        </a>
                      ) : null}
                      {project.githubUrl && project.githubLabel ? (
                        <a className="c-project__icon" href={project.githubUrl} aria-label={project.githubLabel}>
                          <GithubIcon size={40} />
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
              return (
                <article key={project.slug} className={`c-content__project__${project.home.layout}`}>
                  {project.home.layout === "Right" ? (
                    <>
                      {projectImage}
                      {projectContent}
                    </>
                  ) : (
                    <>
                      {projectContent}
                      {projectImage}
                    </>
                  )}
                </article>
              );
            })}
          </section>
          <section className="c-content__other">
            <div
              className="c-content__left"
            >
              <div className="c-content__title">
                <h2 className="c-content__name" id="OtherProjects">
                  Other Projects.
                </h2>
                <div className="c-content__line"></div>
              </div>
            </div>

            <div className="c-content__grid">
              {otherProjects().map((project) => (
                <article key={project.slug} className="c-content__cube u-x-span-1-bp3">
                  <div className="c-cube__icons">
                    <div className="c-cube__folder">
                      <FolderIcon />
                    </div>
                    {project.githubUrl && project.githubLabel ? (
                      <div className="c-cube__github">
                        <a className="c-project__icon" href={project.githubUrl} aria-label={project.githubLabel}>
                          <GithubIcon size={32} />
                        </a>
                      </div>
                    ) : null}
                  </div>
                  <h3 className="c-cube__title">
                    <a className="c-project__page" href={`/projects/${project.slug}`}>
                      {project.title}
                    </a>
                  </h3>
                  <p className="c-cube__text">{project.summary}</p>
                  <p className="c-cube__labels">{project.labels}</p>
                </article>
              ))}
            </div>
          </section>

          <div
            className="c-content__button"
          >
            <a className="c-content__timeline" href="#Experience">
              Timeline
            </a>
          </div>

          <footer className="c-content__contact">
            <div
              className="c-contact__title"
              id="Contact"
            >
              <div className="c-content__line c-title__left"></div>
              <div className="c-title__text">Satisfied?</div>
              <div className="c-content__line c-title__right"></div>
            </div>

            <h2
              className="c-content__head"
            >
              Get In Touch.
            </h2>

            <p
              className="c-content__text"
            >
              I&apos;m always open to connecting about data science, Generative AI, and consulting opportunities. If you have
              a project or collaboration in mind, feel free to mail me and I will get back as soon as possible!
            </p>

            <div
              className="c-content__button"
            >
              <a className="c-content__contact" href="mailto:arora.aniket@hotmail.com">
                Contact
              </a>
            </div>
          </footer>
        </div>
      </div>
      </main>
    </>
  );
}
