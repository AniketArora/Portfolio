"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";

import { Extraction, Reporting, Maintenance, Incidents } from "./ImpactCharts";

const outcomes = [
  {
    label: "Data extraction",
    metric: "10–15 min",
    result: "Less time waiting for data",
    story:
      "I cut extraction time from over an hour to 10–15 minutes. Across a full analysis cycle, that saved the team around two to three hours.",
    graphic: <Extraction />,
  },
  {
    label: "Reporting",
    metric: "~3 min",
    result: "Faster KPI reports",
    story:
      "Reports used to take hours. I introduced materialized views in TimescaleDB so the team could query precomputed results in seconds.",
    graphic: <Reporting />,
  },
  {
    label: "Maintenance",
    metric: "~99% patched",
    result: "Which devices need attention first?",
    story:
      "I used XGBoost to prioritize maintenance across millions of devices. In a separate investigation, I identified a vendor issue and helped roll out a patch.",
    graphic: <Maintenance />,
  },
  {
    label: "Incidents",
    metric: "~200/month",
    result: "From incident to action",
    story:
      "I led a small team that investigated incidents and worked with clients and partners to turn the findings into practical fixes.",
    graphic: <Incidents />,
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
  const { graphic } = outcomes[selected];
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
          {outcomes.map(({ label, metric }, index) => (
            <button
              key={label}
              aria-pressed={selected === index}
              onClick={() => {
                setSelected(index);
                setPaused(true);
              }}
            >
              {label}
              <strong>{metric}</strong>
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
          <div className="impact-stories">
            {outcomes.map(({ result, story }, index) => (
              <div
                className="impact-copy"
                key={result}
                aria-hidden={selected !== index}
              >
                <h3 id={selected === index ? "result" : undefined}>{result}</h3>
                <p id={selected === index ? "story" : undefined}>{story}</p>
              </div>
            ))}
          </div>
          <figure
            id="graphic"
            ref={graphicRef}
            onPointerDown={() => setPaused(true)}
            onFocus={() => setPaused(true)}
          >
            <figcaption>Interactive example · Illustrative data</figcaption>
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
