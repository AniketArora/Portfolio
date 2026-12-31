"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        const t = Math.max(0, Math.min((now - start) / 750, 1));
        node.textContent = String(Math.round(value * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

const outcomes = [
  {
    label: "Data extraction",
    result: "Less time waiting for data",
    story:
      "I cut extraction time from over an hour to 10–15 minutes. Across a full analysis cycle, that saved the team around two to three hours.",
    graphic: (
      <>
        <p>Time per data extraction</p>
        <div className="measure">
          Before{" "}
          <b>
            <Count value={60} />+ min
          </b>
        </div>
        <div className="bar"></div>
        <div className="measure">
          After{" "}
          <b>
            <Count value={10} />–<Count value={15} /> min
          </b>
        </div>
        <div className="bar after"></div>
      </>
    ),
  },
  {
    label: "Reporting",
    result: "Faster KPI reports",
    story:
      "Reports used to take hours. I introduced materialized views in TimescaleDB so the team could query precomputed results in seconds.",
    graphic: (
      <>
        <strong>
          ~<Count value={3} /> minutes
        </strong>
        Reporting latency after optimization
      </>
    ),
  },
  {
    label: "Maintenance",
    result: "Which devices need attention first?",
    story:
      "I used XGBoost to prioritize maintenance across millions of devices. In a separate investigation, I identified a vendor issue and helped roll out a patch.",
    graphic: (
      <>
        <strong>
          ~<Count value={99} />%
        </strong>
        of affected devices fixed by the patch
        <div className="bar" style={{ width: "99%", marginTop: 16 }}></div>
      </>
    ),
  },
  {
    label: "Incidents",
    result: "From incident to action",
    story:
      "I led a small team that investigated incidents and worked with clients and partners to turn the findings into practical fixes.",
    graphic: (
      <>
        <strong>
          ~<Count value={200} />
        </strong>
        incidents resolved per month
      </>
    ),
  },
];
export default function Impact() {
  const graphicRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) entry.target.classList.add("shown");
        setVisible(entry.intersectionRatio >= 0.5);
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(graphicRef.current!);
    return () => observer.disconnect();
  }, []);
  const [selected, setSelected] = useState(0);
  const { result, story, graphic } = outcomes[selected];
  return (
    <div className="impact" id="impact">
      <section>
        <div className="impact-heading">
          <h2>
            Professional impact<em>.</em>
          </h2>
          <button
            type="button"
            aria-label={
              paused ? "Resume impact rotation" : "Pause impact rotation"
            }
            onClick={() => setPaused(!paused)}
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d={paused ? "M7 4L20 12 7 20Z" : "M8 5V19M16 5V19"} />
            </svg>
          </button>
        </div>
        <div id="choices" role="group" aria-label="Choose an impact metric">
          {outcomes.map(({ label }, index) => (
            <button
              key={label}
              aria-pressed={selected === index}
              onClick={() => {
                setSelected(index);
                setPaused(true);
              }}
            >
              {label}
              {selected === index && (
                <span
                  className="impact-progress"
                  aria-hidden="true"
                  style={{
                    animationPlayState:
                      visible && !paused ? "running" : "paused",
                  }}
                  onAnimationEnd={() =>
                    setSelected((index + 1) % outcomes.length)
                  }
                />
              )}
            </button>
          ))}
        </div>
        <div className="split" aria-live={paused ? "polite" : "off"}>
          <div className="impact-copy" key={selected}>
            <h3 id="result">{result}</h3>
            <p id="story">{story}</p>
          </div>
          <figure id="graphic" ref={graphicRef}>
            <div key={selected}>{graphic}</div>
          </figure>
        </div>
        <div className="fieldwork">
          <h3>Inside the projects</h3>
          <Link href="/projects/financial-forecasting">Forecasting</Link>
          <Link href="/projects/predictive-maintenance">
            Predictive maintenance
          </Link>
          <Link href="/projects/geospatial-analysis">Geospatial analysis</Link>
          <Link href="/projects/data-pipelines">Data pipelines</Link>
        </div>
      </section>
    </div>
  );
}
