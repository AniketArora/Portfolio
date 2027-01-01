import { useEffect, useRef, useState } from "react";
import type { SyntheticEvent } from "react";

export const SPRING =
  "linear(0, 0.13, 0.397, 0.671, 0.885, 1.019, 1.082, 1.094, 1.079, 1.053, 1.027, 1.008, 0.997, 0.992, 0.991, 0.993, 0.995, 0.998, 0.999, 1, 1)";
export const MOTION = "(prefers-reduced-motion: no-preference)";

const pipelines = [
  { label: "Original pipeline", duration: 65 },
  { label: "Optimized pipeline", duration: 12 },
];
const total = 65;

// Elapsed minutes for the figure's scroll position: 0 when its top edge sits
// two thirds down the viewport, the full 65 once it is a third from the top.
function scrollMinutes(anchor: Element) {
  const height = window.innerHeight;
  const progress = (height * (2 / 3) - anchor.getBoundingClientRect().top) /
    (height / 3);
  return Math.min(1, Math.max(0, progress)) * total;
}

export type ChartProps = {
  scrollDriven?: boolean;
  onTakeOver?: () => void;
};

export function Extraction({ scrollDriven = false, onTakeOver }: ChartProps) {
  const [minutes, setMinutes] = useState(() => {
    const figure = scrollDriven && document.getElementById("graphic");
    return figure ? scrollMinutes(figure) : 30;
  });
  const labelRef = useRef<HTMLLabelElement>(null);
  const minutesRef = useRef(minutes);
  const doneRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const done = pipelines.map(({ duration }) => minutes >= duration);
  const previous = useRef(done);

  // One requestAnimationFrame loop eases the value towards the scroll goal
  // (~70ms exponential smoothing) and stops once settled or off-screen.
  useEffect(() => {
    if (!scrollDriven) return;
    const label = labelRef.current!;
    const anchor = label.closest("figure") ?? label.parentElement!;
    let frame = 0;
    let last = 0;
    let visible = false;
    let snap = false;
    const tick = (now: number) => {
      const goal = scrollMinutes(anchor);
      const step = last ? Math.min(now - last, 64) : 16;
      let value = minutesRef.current;
      value += (goal - value) * (1 - Math.exp(-step / 70));
      if (Math.abs(goal - value) < 0.02) value = goal;
      last = now;
      minutesRef.current = value;
      setMinutes(value);
      frame = value === goal ? 0 : requestAnimationFrame(tick);
      if (!frame) last = 0;
    };
    const kick = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          // Re-entering from off-screen: jump straight to the goal so the
          // chart never visibly races to catch up.
          if (snap) {
            minutesRef.current = scrollMinutes(anchor);
            setMinutes(minutesRef.current);
          }
          kick();
        } else stop();
        snap = true;
      },
      { rootMargin: "25% 0px" },
    );
    observer.observe(anchor);
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    return () => {
      stop();
      observer.disconnect();
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
    };
  }, [scrollDriven]);

  // A lane finishing (not mounting finished) lands with a spring overshoot.
  useEffect(() => {
    done.forEach((finished, index) => {
      const layer = doneRefs.current[index];
      if (!finished || previous.current[index] || !layer) return;
      if (!matchMedia(MOTION).matches) return;
      layer.getAnimations().forEach((animation) => animation.cancel());
      const frames = [{ transform: "scaleX(0)" }, { transform: "none" }];
      try {
        layer.animate(frames, { duration: 500, easing: SPRING });
      } catch {
        layer.animate(frames, {
          duration: 320,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
      }
    });
    previous.current = done;
  });

  const takeOver = (event: SyntheticEvent<HTMLInputElement>) => {
    onTakeOver?.();
    if (!scrollDriven) return;
    // Switch to whole-minute steps before the browser applies the gesture.
    event.currentTarget.step = "1";
    minutesRef.current = Math.round(minutesRef.current);
    setMinutes(minutesRef.current);
  };
  const elapsed = Math.floor(minutes);
  const progress = pipelines.map(({ duration }, index) =>
    done[index] ? 100 : Math.min(99, Math.round((minutes / duration) * 100)),
  );
  const describe = (percent: number) =>
    percent === 100 ? "ready" : `${percent}% done`;
  return (
    <>
      {pipelines.map(({ label, duration }, index) => {
        const percent = progress[index];
        const finished = done[index];
        const saved = total - duration;
        const width = scrollDriven
          ? Math.min(100, (minutes / duration) * 100)
          : percent;
        return (
          <div key={label}>
            <div className="measure">
              {label}
              <b aria-hidden={scrollDriven || undefined}>
                {finished ? "Ready" : `${percent}%`} · {duration} min
              </b>
            </div>
            <div className="c-track" aria-hidden="true">
              <div
                className={
                  "c-track__lane" + (finished ? " c-track__lane--done" : "")
                }
                style={{ width: (duration / total) * 100 + "%" }}
              >
                <span className="c-track__fill" style={{ width: width + "%" }} />
                <span
                  className="c-track__done"
                  ref={(layer) => {
                    doneRefs.current[index] = layer;
                  }}
                />
              </div>
              {saved > 0 && (
                <span className="c-track__saved">{saved} min saved</span>
              )}
            </div>
          </div>
        );
      })}
      <label ref={labelRef}>
        <span className="measure">
          Drag to compare{" "}
          <b aria-hidden={scrollDriven || undefined}>{elapsed} min elapsed</b>
        </span>
        <input
          type="range"
          min="0"
          max="65"
          step={scrollDriven ? "any" : undefined}
          value={scrollDriven ? minutes : Math.round(minutes)}
          aria-label="Pipeline elapsed time"
          aria-valuetext={`${elapsed} minute${elapsed === 1 ? "" : "s"} elapsed: original pipeline ${describe(progress[0])}, optimized pipeline ${describe(progress[1])}`}
          onPointerDown={takeOver}
          onKeyDown={takeOver}
          onFocus={takeOver}
          onChange={(event) => {
            takeOver(event);
            minutesRef.current = Math.round(event.target.valueAsNumber);
            setMinutes(minutesRef.current);
          }}
        />
      </label>
    </>
  );
}

export function Reporting() {
  const [run, setRun] = useState(0);
  return (
    <>
      {[
        ["Raw tables", "3 min"],
        ["Materialized view", "6 sec"],
      ].map(([label, runtime], index) => (
        <div key={label}>
          <div className="measure">
            {label}
            <b>{runtime}</b>
          </div>
          <div className="c-query">
            <span key={run} className={run ? "is-running" : ""} />
          </div>
          <div className="c-latency">
            Report available in {index ? "~3 minutes" : "hours"}
          </div>
        </div>
      ))}
      <button onClick={() => setRun(run + 1)}>
        {run ? "Run again" : "Run query"} · 60× speed
      </button>
      <span className="sr-only" role="status">
        {run
          ? `Simulation ${run}. Query runtime falls from 3 minutes to 6 seconds.`
          : ""}
      </span>
    </>
  );
}

export function Maintenance() {
  const [patched, setPatched] = useState(false);
  const [cluster, setCluster] = useState<number>();
  const total = cluster === undefined ? 100 : 10;
  const fixed = patched
    ? total - Number(cluster === undefined || cluster === 9)
    : 0;
  return (
    <>
      <div className="measure" role="status">
        {cluster === undefined ? "Fleet" : `Cluster ${cluster + 1}`}
        <b>
          {fixed}/{total} fixed
        </b>
      </div>
      <div
        className="c-fleet"
        onPointerLeave={() => setCluster(undefined)}
        onBlur={() => setCluster(undefined)}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <button
            key={i}
            aria-label={`Inspect cluster ${i + 1}`}
            onPointerEnter={() => setCluster(i)}
            onClick={() => setCluster(i)}
            onFocus={() => setCluster(i)}
          >
            {Array.from({ length: 10 }, (_, j) => (
              <span
                key={j}
                className={patched && i + j !== 18 ? "is-fixed" : ""}
                style={{ transitionDelay: i * 50 + j * 20 + "ms" }}
              />
            ))}
          </button>
        ))}
      </div>
      <div className="measure">
        <button
          onClick={() => {
            setCluster(undefined);
            setPatched(!patched);
          }}
        >
          {patched ? "Reset fleet" : "Apply patch"}
        </button>
        {patched ? "99% fixed · 1 pending" : "Inspect a cluster"}
      </div>
    </>
  );
}

const incidents = [
  { type: "Connectivity", count: 80, detail: "Check for shared outages." },
  { type: "Firmware", count: 60, detail: "Compare software versions." },
  { type: "Hardware", count: 40, detail: "Check device failure history." },
  { type: "Configuration", count: 20, detail: "Review recent changes." },
];

export function Incidents() {
  const [filter, setFilter] = useState<number>();
  const selected = filter === undefined ? null : incidents[filter];
  return (
    <>
      <div className="measure">
        <b>{selected ? `${selected.count} of 200` : "200 incidents"}</b>
        <button onClick={() => setFilter(undefined)}>Show all</button>
      </div>
      <div className="c-incidents">
        {incidents.map(({ type, count }, index) => (
          <button
            key={type}
            aria-pressed={filter === index}
            onClick={() => setFilter(filter === index ? undefined : index)}
          >
            {type}
            <span style={{ width: (count / 80) * 100 + "%" }} />
            {count}
          </button>
        ))}
      </div>
      <div role="status">
        {selected
          ? `${selected.count / 2}% · ${selected.detail}`
          : "Choose a category to inspect it."}
      </div>
    </>
  );
}
