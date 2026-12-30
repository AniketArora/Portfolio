import { brandBlue, monogramPath } from "../lib/brand";
import Impact from "./components/Impact";
import Image from "next/image";
import PortfolioMotion from "./components/PortfolioMotion";
import "../css/portfolio.css";

export default function HomePage() {
  return (
    <main className="c-portfolio">
      <a className="c-skip" href="#content">
        Skip to content
      </a>
      <nav>
        <svg viewBox="0 0 54 34" fill={brandBlue} aria-label="AA">
          <path d={monogramPath} />
        </svg>
        <a href="#about">About</a>
        <a href="#work">Work</a>
        <a href="#impact">Impact</a>
        <a href="#experience">Experience</a>
        <a href="/resume.pdf">
          Résumé{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h6" />
          </svg>
        </a>
        <a aria-label="Get in touch" href="mailto:arora.aniket@hotmail.com">
          Get in touch{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M3 5h18v14H3z" />
            <path className="flap" d="M3 6l9 7 9-7" />
          </svg>
        </a>
        <i id="indicator"></i>
      </nav>
      <section id="content" className="hero">
        <article>
          <div className="location">
            <span className="flag"></span>Brussels, Belgium
          </div>
          <h1>
            Aniket <br />
            Arora<em>.</em>
          </h1>
          <p>
            <b>Senior Data Scientist at IBM.</b>
            <br />I build AI products and turn complex data into tools people
            can use.
          </p>
        </article>
        <div className="stage">
          <svg className="contours" viewBox="0 0 700 490" aria-hidden="true">
            <g
              id="terrain"
              mask="url(#mask)"
              fill="none"
              stroke="#99b8ff"
              strokeWidth=".8"
            ></g>
          </svg>
          <svg
            className="map"
            viewBox="0 0 700 490"
            aria-label="Spa-Francorchamps"
          >
            <defs>
              <radialGradient id="fade">
                <stop offset=".45" stopColor="white" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="mask">
                <rect width="700" height="490" fill="url(#fade)" />
              </mask>
              <path
                id="track"
                d="M172.9,166.5 122.9,168.9 121.0,168.3 120.0,166.5 120.3,164.1 122.1,162.1 129.5,156.7 147.0,143.3 156.6,137.5 167.7,132.0 178.4,127.4 188.5,124.6 246.1,111.3 249.5,110.0 254.2,107.3 262.6,102.4 267.4,100.8 273.1,100.3 277.9,100.5 282.8,101.6 291.5,104.8 294.6,105.6 297.8,106.0 302.2,105.9 337.5,102.8 359.9,100.8 367.8,101.1 373.4,101.6 382.2,103.2 435.6,113.6 516.8,129.2 536.3,133.1 539.2,134.2 542.0,136.3 543.6,139.2 544.5,142.6 544.5,146.5 545.4,149.2 546.8,151.4 549.4,154.0 552.5,155.4 573.0,160.6 576.1,162.3 578.6,164.4 580.7,168.3 581.5,172.0 590.0,235.1 589.7,238.7 588.3,241.7 585.8,244.4 582.7,246.0 579.1,246.4 576.1,245.8 573.1,244.5 570.9,242.2 569.0,239.2 568.2,235.8 566.0,209.0 564.9,205.6 563.2,203.3 560.8,201.4 557.4,200.0 528.3,195.8 516.9,193.3 482.6,183.3 463.1,177.2 459.7,176.2 455.7,176.1 452.0,176.7 447.6,178.2 443.8,180.3 440.5,183.2 438.0,186.7 431.0,198.5 429.1,203.4 428.2,208.3 427.8,213.6 428.4,218.3 430.1,224.3 432.5,228.9 436.5,234.5 459.5,260.8 480.0,284.2 482.9,288.5 484.3,292.5 484.5,297.1 483.7,301.3 482.1,304.7 479.7,307.7 476.9,309.9 471.4,313.1 468.4,315.5 465.9,319.0 464.4,322.9 463.8,326.9 464.3,330.9 465.7,334.0 467.7,337.9 487.8,372.0 488.6,374.8 488.7,377.7 487.9,380.8 486.1,383.8 483.5,385.9 467.6,393.9 458.3,398.7 454.8,399.3 450.9,399.7 447.4,399.4 443.6,398.5 440.0,396.9 436.1,394.2 433.2,391.1 429.5,387.0 423.8,380.9 418.2,372.5 413.8,364.1 409.2,352.5 403.5,334.1 401.5,324.1 401.1,316.1 400.7,276.0 400.1,270.0 399.0,263.9 397.2,258.0 394.9,252.4 392.2,247.1 386.5,238.8 380.6,231.5 367.1,214.7 364.0,211.4 360.4,208.5 355.3,205.7 350.3,204.2 335.9,202.7 320.1,201.1 300.5,198.8 293.5,197.3 285.5,195.0 278.3,192.5 272.2,190.1 244.8,178.4 243.2,177.2 242.5,175.5 242.9,173.7 244.8,171.1 246.2,168.2 246.8,166.0 246.0,164.0 244.6,162.9 242.0,162.6 220.4,164.3 172.9,166.5Z"
              />
            </defs>
            <use
              href="#track"
              stroke="#d7e3ff"
              strokeWidth="19"
              fill="none"
              strokeLinejoin="round"
            />
            <use
              href="#track"
              stroke="white"
              strokeWidth="13"
              fill="none"
              strokeLinejoin="round"
            />
            <use
              href="#track"
              stroke="#254fff"
              strokeWidth="7"
              strokeLinejoin="round"
              fill="none"
            />
            <use
              id="hit"
              href="#track"
              stroke="transparent"
              strokeWidth="42"
              fill="none"
              tabIndex={0}
              role="slider"
              aria-label="Position on circuit"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={60}
            />
          </svg>
          <canvas
            id="trails"
            width="1400"
            height="980"
            aria-hidden="true"
          ></canvas>
          <div id="cars"></div>
          <div id="probe" hidden>
            <span></span>
          </div>
          <div className="caption">
            <a href="https://f1.aniketarora.be">
              <b>Spa-Francorchamps</b>{" "}
              <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                <path d="M4 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0M12 3v11M4 8.5q4-2 8 0t8 0" />
              </svg>
            </a>
            <small>
              Simulation · <span id="lap"></span>
            </small>
          </div>
          <button aria-label="Play simulation" id="play"></button>
        </div>
      </section>
      <section className="split" id="about">
        <div>
          <h2>
            About me<em>.</em>
          </h2>
          <p>
            I joined IBM in Brussels as an automation intern in 2021. I moved
            from DevOps into data science, where I started using cell tower data
            to find clusters of devices affected by network outages.
          </p>
          <p>
            These days I work on financial forecasting and simulations. Outside
            work, I build tools for two of my interests, Formula 1 and fitness.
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
        <div
          id="portrait"
          role="button"
          aria-label="Toggle full color portrait of Aniket Arora"
          tabIndex={0}
        >
          <Image
            alt="Aniket Arora"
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
        </div>
      </section>
      <section className="work" id="work">
        <h2>
          Selected work<em>.</em>
        </h2>
        <div className="grid">
          <div>
            <a href="https://f1.aniketarora.be">
              <div className="art">
                <Image
                  src="/assets/images/Pit_Wall.webp"
                  alt="Pit Wall dashboard"
                  width={1284}
                  height={738}
                  unoptimized
                />
                <div className="mini" aria-hidden="true">
                  <svg viewBox="0 0 700 490">
                    <use
                      href="#track"
                      stroke="#90abff"
                      strokeWidth="16"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                  <div id="order"></div>
                </div>
              </div>
              <div className="row">
                <h3>Pit Wall</h3>
                <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                  <path d="M3 3v18h18" />
                  <path d="M8 16v-5" />
                  <path d="M13 16V5" />
                  <path d="M18 16V9" />
                </svg>
              </div>
            </a>
            <p>
              A Formula 1 dashboard for exploring race results and strategy.
            </p>
            <details>
              <summary>
                <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5v14" />
                </svg>
                Behind the dashboard
              </summary>
              <div className="disclosure-body">
                <p>
                  I built a script that refreshes snapshots after each completed
                  race. The dashboard uses React and Recharts to turn those
                  snapshots into interactive comparisons.
                </p>
              </div>
            </details>
          </div>
          <div>
            <div
              className="art mint"
              role="button"
              tabIndex={0}
              aria-label="Show another sample workout"
            >
              <div className="phone">
                <b style={{ color: "#cdff83" }}>
                  <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                    <path d="M2 21 12 3l10 18H2l8-6 4 2" />
                  </svg>{" "}
                  Apollo
                </b>
                <h3>Today&apos;s plan</h3>
                <div className="plan">
                  <b id="routine">Upper body</b>
                  <br />
                  <span id="duration">45 min · 6 exercises</span>
                  <svg
                    viewBox="0 0 160 38"
                    stroke="#1b4335"
                    strokeWidth="5"
                    strokeLinecap="round"
                    id="bars"
                  ></svg>
                  Next plan{" "}
                  <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                    <path d="M6 5v14M3 8v8m3-4h12m0-7v14m3-11v8" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="row">
              <h3>Apollo Fitness</h3>
              <small>Prototype</small>
            </div>
            <p>
              An AI fitness assistant that adapts workouts and meals to personal
              preferences.
            </p>
            <details>
              <summary>
                <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5v14" />
                </svg>
                Behind the prototype
              </summary>
              <div className="disclosure-body">
                <p>
                  I used Python and LangChain to build agents that use
                  preferences to suggest exercises and recipes. I demoed the
                  private prototype to a small group of testers.
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>

      <Impact />
      <section className="split" id="experience">
        <div>
          <h2>
            Experience<em>.</em>
          </h2>
          <p>IBM Consulting, Brussels</p>
        </div>
        <div id="history">
          <details>
            <summary>
              <small>Jan 2025 – present</small>Senior Data Scientist
            </summary>
            <div className="disclosure-body">
              <p>
                I build Python data pipelines and work on forecasting and
                scenario analysis with Prophet, Snowflake and Azure.
              </p>
            </div>
          </details>
          <details>
            <summary>
              <small>Apr 2022 – Dec 2024</small>Data Scientist
            </summary>
            <div className="disclosure-body">
              <p>
                I mapped network issues with Plotly and built investigation
                notebooks adopted by a team of six to seven people.
              </p>
            </div>
          </details>
          <details>
            <summary>
              <small>Sep 2021 – Apr 2022</small>Junior DevOps Engineer
            </summary>
            <div className="disclosure-body">
              <p>
                I improved a client’s GitLab setup and built an Angular
                prototype to demonstrate development guidelines.
              </p>
            </div>
          </details>
          <details>
            <summary>
              <small>Feb – Sep 2021</small>Automation Intern
            </summary>
            <div className="disclosure-body">
              <p>
                I automated internal processes, evaluated robotic process
                automation tools and wrote training material for teams adopting
                them.
              </p>
            </div>
          </details>
        </div>
      </section>
      <section className="split" id="beyond">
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
      <section className="contact">
        <h2>
          Get in touch<em>.</em>
        </h2>
        <p>Working on a data product or curious about one of mine?</p>
        <a href="mailto:arora.aniket@hotmail.com">
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M3 5h18v14H3z" />
            <path className="flap" d="M3 6l9 7 9-7" />
          </svg>{" "}
          arora.aniket@hotmail.com
        </a>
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
      </footer>
      <PortfolioMotion />
    </main>
  );
}
