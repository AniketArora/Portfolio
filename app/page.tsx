import LabFeature from "./components/LabFeature";
import { Portrait, Keyword } from "./components/About";
import { ViewTransition } from "react";
import { email, emailLink } from "../lib/site";
import "../css/portfolio.css";
import { getProject } from "../lib/projects";
import Image from "next/image";
import Link from "next/link";
import Location from "./components/Location";
import Navigation from "./components/Navigation";
import RaceReplay from "./components/RaceReplay";
import RacePreview from "./components/RacePreview";
import WorkoutPreview from "./components/WorkoutPreview";
import WorkReveal from "./components/WorkReveal";
import Impact from "./components/Impact";
import CopyEmail from "./components/CopyEmail";
import Portfolio from "./components/Portfolio";
export default function HomePage() {
  const pitWall = getProject("pit-wall")!;
  const apollo = getProject("apollo-fitness")!;
  return (
    <Portfolio>
      <a className="c-skip" href="#content">
        Skip to content
      </a>
      <header className="c-header">
        <Navigation />
      </header>
      <section id="content" className="hero">
        <span className="legacy-anchor" id="top" aria-hidden="true" />
        <article>
          <Location />
          <h1>
            <span>Aniket</span>{" "}
            <span>
              Arora<em>.</em>
            </span>
          </h1>
          <p>
            <b>Senior Data Scientist at IBM.</b>
            <br />I work on financial forecasting. My{" "}
            <Link className="hero-result" href="/projects/data-pipelines">
              Python pipelines
            </Link>{" "}
            cut extraction time from over an hour to 10–15 minutes.
          </p>
          <a className="work-cta" href="#work">View my work</a>
        </article>
        <RaceReplay liveUrl={pitWall.liveUrl!} />
      </section>
      <section className="split" id="about">
        <span className="legacy-anchor" id="About" aria-hidden="true" />
        <div>
          <h2>
            About me<em>.</em>
          </h2>
          <p>
            I joined IBM in Brussels as an automation intern. Moving through
            DevOps into data science, I learned to map cell tower data to tell a
            network outage from a cluster of faulty devices.
          </p>
          <p>
            Today I work on <Keyword />. Outside work, two questions
            keep me building. When should a driver pit? And what workout fits
            the time I have today? My <Keyword race /> dashboard Pit Wall and Apollo Fitness grew out of those
            interests.
          </p>
          <div className="links">
            <a href="/resume.pdf">
              <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                <path d="M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h6" />
              </svg>{" "}
              Read my résumé
            </a>
          </div>
        </div>
        <Portrait>
          <Image
            alt="Aniket Arora"
            src="/assets/images/Face_Blob_50.webp"
            width={1179}
            height={1378}
            unoptimized
          />
          <Image
            alt=""
            src="/assets/images/Face_Blob_50.webp"
            width={1179}
            height={1378}
            unoptimized
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 540 632"
            className="portrait-blob"
          >
            <path
              d="M24 396 C22 325 40 286 99 264 L120 255 Q124 268 133 278 C138 303 140 326 154 346 Q132 343 123 351 L111 361 Q89 364 81 370 Q66 373 54 382 Z
M396 142 C470 155 540 211 540 268 C540 310 520 338 502 372 C479 366 474 359 443 355 C432 345 429 346 399 340 Q385 337 386 328 Q387 318 379 317 L384 279 Q399 277 400 262 Q407 234 403 208 Q408 167 394 169 Z"
            />
          </svg>
        </Portrait>
      </section>
      <section className="work" id="work">
        <span className="legacy-anchor" id="OtherProjects" aria-hidden="true" />
        <span className="legacy-anchor" id="Projects" aria-hidden="true" />
        <WorkReveal />
        <div className="work-heading">
          <h2>
            Selected work<em>.</em>
          </h2>
          <Link href="/projects">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
            </svg>
            All projects
          </Link>
        </div>
        <div className="grid">
          <div>
            <ViewTransition name="art-pit-wall">
              <div className="art">
                <Image
                  src={pitWall.image!.src}
                  alt=""
                  width={1284}
                  height={738}
                  unoptimized
                />
                <Link
                  href="/projects/pit-wall"
                  aria-label="View Pit Wall"
                  tabIndex={-1}
                />
                <RacePreview />
              </div>
            </ViewTransition>
            <div className="row">
              <ViewTransition name="title-pit-wall">
                <h3>
                  <Link href="/projects/pit-wall" tabIndex={-1}>
                    {pitWall.title}
                  </Link>
                </h3>
              </ViewTransition>
              <small
                className={pitWall.liveUrl ? "c-tag c-tag--live" : "c-tag"}
              >
                {pitWall.liveUrl ? "Live" : "Prototype"}
              </small>
            </div>
            <p>
              A Formula 1 dashboard for exploring race results and strategy.
            </p>
            <Link className="case-link" href="/projects/pit-wall">
              Explore Pit Wall
            </Link>
          </div>
          <div>
            <WorkoutPreview />
            <div className="row">
              <ViewTransition name="title-apollo-fitness">
                <h3>
                  <Link href="/projects/apollo-fitness" tabIndex={-1}>
                    {apollo.title}
                  </Link>
                </h3>
              </ViewTransition>
              <small className="c-tag">Prototype</small>
            </div>
            <p>
              An AI fitness assistant that adapts workouts and meals to personal
              preferences.
            </p>
            <Link className="case-link" href="/projects/apollo-fitness">
              Explore Apollo Fitness
            </Link>
          </div>
        </div>
      </section>

      <section id="lab" className="lab">
        <div className="work-heading">
          <h2>The Lab<em>.</em></h2>
          <Link href="/lab">Explore The Lab →</Link>
        </div>
        <LabFeature />
      </section>
      <Impact />
      <section className="split" id="experience">
        <span className="legacy-anchor" id="Experience" aria-hidden="true" />
        <div>
          <h2>
            Experience<em>.</em>
          </h2>
          <p>IBM Consulting, Brussels</p>
          <div className="skills" role="group" aria-label="Explore career by skill">
            <button aria-controls="intern">Automation</button>
            <button aria-controls="devops">DevOps</button>
            <button aria-controls="scientist senior">Data science</button>
            <button aria-controls="senior">Forecasting</button>
          </div>
        </div>
        <div id="history">
          <details id="senior">
            <summary>
              <small>Jan 2025 – present</small>Senior Data Scientist
            </summary>
            <div className="disclosure-body">
              <p>
                I build Python data pipelines and work on forecasting and
                scenario analysis with Prophet, Snowflake and Azure.
              </p>
              <div className="role-tools">Prophet · Python · Azure · Snowflake</div>
              <Link href="/projects/financial-forecasting">Forecasting</Link>
              <Link href="/projects/data-pipelines">Data pipelines</Link>
            </div>
          </details>
          <details id="scientist">
            <summary>
              <small>Apr 2022 – Dec 2024</small>Data Scientist
            </summary>
            <div className="disclosure-body">
              <p>
                I mapped network issues with Plotly and built investigation
                notebooks adopted by a team of six to seven people.
              </p>
              <div className="role-tools">Plotly · XGBoost · Python</div>
              <Link href="/projects/geospatial-analysis">Network maps</Link>
              <Link href="/projects/predictive-maintenance">Maintenance</Link>
            </div>
          </details>
          <details id="devops">
            <summary>
              <small>Sep 2021 – Apr 2022</small>Junior DevOps Engineer
            </summary>
            <div className="disclosure-body">
              <p>
                I improved a client’s GitLab setup and built an Angular
                prototype to demonstrate development guidelines.
              </p>
              <div className="role-tools">GitLab · Angular</div>
            </div>
          </details>
          <details id="intern">
            <summary>
              <small>Feb – Sep 2021</small>Automation Intern
            </summary>
            <div className="disclosure-body">
              <p>
                I automated internal processes, evaluated robotic process
                automation tools and wrote training material for teams adopting
                them.
              </p>
              <div className="role-tools">Robotic process automation</div>
            </div>
          </details>
        </div>
      </section>
      <section className="split" id="beyond">
        <span className="legacy-anchor" id="Education" aria-hidden="true" />
        <h2>
          Beyond work<em>.</em>
        </h2>{" "}
        <ul className="notes">
          <li>
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
              <path d="M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v8" />
            </svg>
            <div>
              <h3>Guest lecturer at Howest</h3>
              <p>
                In 2025, I returned to my university to teach students and
                industry professionals about retrieval, AI agents and
                responsible AI.
              </p>
            </div>
          </li>
          <li>
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
              <path d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 2v7m-5 1h10" />
            </svg>
            <div>
              <h3>Third place at a 2025 hackathon</h3>
              <p>
                In three days, our team built a prototype with IBM watsonx to
                help advisers navigate dispute resolution.
              </p>
            </div>
          </li>
        </ul>
      </section>
      <section id="contact" className="contact">
        <span className="legacy-anchor" id="Contact" aria-hidden="true" />
        <h2>
          Get in touch<em>.</em>
        </h2>
        <p>Working on a data product or curious about one of mine?</p>
        <div className="email-row">
          <a href={emailLink}>
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
              <path d="M3 5h18v14H3z" />
              <path className="flap" d="M3 6l9 7 9-7" />
            </svg>{" "}
            {email}
          </a>
          <CopyEmail email={email} />
        </div>
      </section>
      <footer>
        <span>Aniket Arora · Brussels</span>
        <a href="https://github.com/AniketArora">
          GitHub{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M9 22v-4c-4 1-4-2-6-2m12 6v-4c0-1-.3-1.6-1-2 4-.5 7-2 7-7 0-1.4-.5-2.7-1.5-3.7.3-1 .3-2.3-.1-3.3-1.7 0-3.3.8-4.1 1.5a14 14 0 0 0-6.6 0C8 2.8 6.4 2 4.6 2c-.4 1-.4 2.3-.1 3.3A5.2 5.2 0 0 0 3 9c0 5 3 6.5 7 7-.7.4-1 1.1-1 2" />
          </svg>
        </a>
        <a href="https://www.linkedin.com/in/aniket-arora/">
          LinkedIn{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M3 9h4v12H3zM11 9h3.5v1.7C17 7 21 9 21 13v8h-4v-7q0-3-2.5 0v7H11zM7 4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0" />
          </svg>
        </a>
        <a className="top" href="#content" aria-label="Back to top">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
            <path d="M4 4h16M6 14l6-6 6 6M12 9v12" />
          </svg>
        </a>
      </footer>
    </Portfolio>
  );
}
