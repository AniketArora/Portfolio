import { useState } from "react";

const pipelines = [
  { label: "Original pipeline", duration: 65 },
  { label: "Optimized pipeline", duration: 12 },
];

export function Extraction() {
  const [minutes, setMinutes] = useState(30);
  const progress = pipelines.map(({ duration }) =>
    Math.min(100, Math.round((minutes / duration) * 100)),
  );
  const describe = (percent: number) =>
    percent === 100 ? "ready" : `${percent}% done`;
  return (
    <>
      {pipelines.map(({ label, duration }, index) => {
        const percent = progress[index];
        const done = percent === 100;
        const saved = 65 - duration;
        return (
          <div key={label}>
            <div className="measure">
              {label}
              <b>
                {done ? "Ready" : `${percent}%`} · {duration} min
              </b>
            </div>
            <div className="c-track" aria-hidden="true">
              <div
                className={
                  "c-track__lane" + (done ? " c-track__lane--done" : "")
                }
                style={{ width: (duration / 65) * 100 + "%" }}
              >
                <span
                  className="c-track__fill"
                  style={{ width: percent + "%" }}
                />
              </div>
              {saved > 0 && (
                <span className="c-track__saved">{saved} min saved</span>
              )}
            </div>
          </div>
        );
      })}
      <label>
        <span className="measure">
          Drag to compare <b>{minutes} min elapsed</b>
        </span>
        <input
          type="range"
          min="0"
          max="65"
          value={minutes}
          aria-label="Pipeline elapsed time"
          aria-valuetext={`${minutes} minutes elapsed: original pipeline ${describe(progress[0])}, optimized pipeline ${describe(progress[1])}`}
          onChange={(event) => setMinutes(event.target.valueAsNumber)}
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
