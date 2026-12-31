"use client";
import Link from "next/link";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import type { ComponentType } from "react";

import {
  Extraction,
  Reporting,
  Maintenance,
  Incidents,
  MOTION,
} from "./ImpactCharts";
import type { ChartProps } from "./ImpactCharts";

const outcomes: {
  label: string;
  metric: string;
  result: string;
  story: string;
  Chart: ComponentType<ChartProps>;
}[] = [
  {
    label: "Data extraction",
    metric: "10–15 min",
    result: "Less time waiting for data",
    story:
      "I cut extraction time from over an hour to 10–15 minutes. Across a full analysis cycle, that saved the team around two to three hours.",
    Chart: Extraction,
  },
  {
    label: "Reporting",
    metric: "~3 min",
    result: "Faster KPI reports",
    story:
      "Reports used to take hours. I introduced materialized views in TimescaleDB so the team could query precomputed results in seconds.",
    Chart: Reporting,
  },
  {
    label: "Maintenance",
    metric: "~99% patched",
    result: "Which devices need attention first?",
    story:
      "I used XGBoost to prioritize maintenance across millions of devices. In a separate investigation, I identified a vendor issue and helped roll out a patch.",
    Chart: Maintenance,
  },
  {
    label: "Incidents",
    metric: "~200/month",
    result: "From incident to action",
    story:
      "I led a small team that investigated incidents and worked with clients and partners to turn the findings into practical fixes.",
    Chart: Incidents,
  },
];

// Matches the exit duration of a story panel in css/home/impact.css.
const EXIT = 120;
const SLIDE = { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" };

function subscribeMotion(onChange: () => void) {
  const query = matchMedia(MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function Impact() {
  const graphicRef = useRef<HTMLElement>(null);
  const choicesRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [takenOver, setTakenOver] = useState(false);
  // False on the server and during hydration, so the static markup stays the
  // default until JS confirms motion is allowed.
  const motion = useSyncExternalStore(
    subscribeMotion,
    () => matchMedia(MOTION).matches,
    () => false,
  );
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
  const [direction, setDirection] = useState<"forward" | "back">();
  const [leaving, setLeaving] = useState<{ index: number; id: number }[]>([]);
  const leavingId = useRef(0);
  const select = (next: number) => {
    if (next === selected) return;
    setDirection(next > selected ? "forward" : "back");
    if (motion) {
      // Keep the outgoing chart mounted (same key, same state) while it fades.
      const id = ++leavingId.current;
      setLeaving((list) => [
        ...list.filter(({ index }) => index !== next && index !== selected),
        { index: selected, id },
      ]);
      setTimeout(
        () => setLeaving((list) => list.filter((item) => item.id !== id)),
        EXIT + 40,
      );
    }
    setSelected(next);
  };

  // Single highlight that slides between tabs. Measures where it is right now
  // (mid-flight included), cancels, and animates from there to the new tab.
  const place = (animate: boolean) => {
    const group = choicesRef.current;
    const indicator = indicatorRef.current;
    const button = group?.querySelectorAll("button")[selected];
    if (!group || !indicator || !button) return;
    const from = indicator.getBoundingClientRect();
    indicator.getAnimations().forEach((animation) => animation.cancel());
    const box = group.getBoundingClientRect();
    const to = button.getBoundingClientRect();
    const x = to.left - box.left - group.clientLeft;
    const y = to.top - box.top - group.clientTop;
    indicator.style.width = to.width + "px";
    indicator.style.height = to.height + "px";
    indicator.style.transform = `translate(${x}px, ${y}px)`;
    if (!animate || !from.width || !to.width) return;
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    indicator.animate(
      [
        {
          transform: `translate(${x + dx}px, ${y + dy}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        { transform: `translate(${x}px, ${y}px)` },
      ],
      SLIDE,
    );
  };
  const placeRef = useRef(place);
  useLayoutEffect(() => {
    placeRef.current = place;
  });
  useLayoutEffect(() => {
    if (motion) placeRef.current(true);
  }, [selected, motion]);
  useEffect(() => {
    if (!motion) return;
    const observer = new ResizeObserver(() => placeRef.current(false));
    observer.observe(choicesRef.current!);
    return () => observer.disconnect();
  }, [motion]);

  // Sorted so React never reorders (and so never re-inserts) a chart node.
  const charts = [
    ...new Set([...leaving.map(({ index }) => index), selected]),
  ].sort((a, b) => a - b);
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
        <div
          id="choices"
          ref={choicesRef}
          className={motion ? "c-choices--slide" : undefined}
          role="group"
          aria-label="Choose an impact metric"
        >
          <span
            className="c-choices__indicator"
            ref={indicatorRef}
            aria-hidden="true"
          />
          {outcomes.map(({ label, metric }, index) => (
            <button
              key={label}
              aria-pressed={selected === index}
              onClick={() => {
                select(index);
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
                  onAnimationEnd={() => select((index + 1) % outcomes.length)}
                />
              )}
            </button>
          ))}
        </div>
        <div className="split" aria-live={paused ? "polite" : "off"}>
          <div className="impact-stories">
            {outcomes.map(({ result, story }, index) => (
              <div
                className={
                  "impact-copy" + (index < selected ? " impact-copy--before" : "")
                }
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
            data-direction={direction}
            onPointerDown={() => setPaused(true)}
            onFocus={() => setPaused(true)}
          >
            <figcaption>Interactive example · Illustrative data</figcaption>
            {charts.map((index) => {
              const { Chart } = outcomes[index];
              const current = index === selected;
              return (
                <div
                  key={index}
                  className={
                    current
                      ? direction && "c-chart--in"
                      : "c-chart--out"
                  }
                  aria-hidden={!current || undefined}
                  inert={!current}
                >
                  <Chart
                    scrollDriven={current && motion && !takenOver}
                    onTakeOver={() => setTakenOver(true)}
                  />
                </div>
              );
            })}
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
