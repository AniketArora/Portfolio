"use client";

import { useEffect, useState } from "react";
import {
  clusters,
  examples,
  hit,
  last,
  points,
  runs,
  series,
  share,
  sizes,
  years,
} from "../../../lib/trends";

const number = (n: number) => n.toLocaleString("en-US");
export function Timeline() {
  const [index, setIndex] = useState(6);
  const [playing, setPlaying] = useState(false);
  const [other, compare] = useState("vision transformers");
  const terms = ["diffusion models", other];
  const max =
    Math.ceil(
      Math.max(...terms.flatMap((t) => years.map((_, i) => share(t, i)))) / 50,
    ) * 50;
  useEffect(() => {
    if (!playing || index === last) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), 900);
    return () => clearTimeout(timer);
  }, [playing, index]);
  return (
    <figure className="c-study">
      <figcaption>When did diffusion models take off?</figcaption>
      <small>Titles per 10,000 in each year ending in September</small>
      <div className="c-legend">
        {terms.map((t, j) => (
          <span
            key={t}
            style={{ color: j ? "var(--lab-orange)" : "var(--blue)" }}
          >
            {t}
            <b>{share(t, index).toFixed(1)}</b>
          </span>
        ))}
      </div>
      <div className="c-plot">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <span key={f} style={{ top: 100 * f + "%" }}>
            {max * (1 - f)}
          </span>
        ))}
        <svg
          viewBox="0 0 600 250"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="trend-history">
              <rect width={(600 * index) / last} height="254" y="-2" />
            </clipPath>
          </defs>
          {terms.map((term, j) => (
            <g
              key={term}
              stroke={j ? "var(--lab-orange)" : "var(--blue)"}
              fill="none"
            >
              <polyline
                points={points(term, max, 250).join(" ")}
                opacity=".15"
                strokeWidth="2"
              />
              <polyline
                points={points(term, max, 250).join(" ")}
                clipPath="url(#trend-history)"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </svg>
        {terms.map((t, j) => (
          <div
            key={t}
            className="c-tip"
            style={{
              left: (index / last) * 100 + "%",
              top: (1 - share(t, index) / max) * 100 + "%",
              color: j ? "var(--lab-orange)" : "var(--blue)",
            }}
          />
        ))}
        {[0, 3, 6, 9, 11].map((i) => (
          <time key={i} style={{ left: (100 * i) / last + "%" }}>
            {years[i]}
          </time>
        ))}
        <input
          aria-label="Timeline year"
          type="range"
          min="0"
          max={last}
          value={index}
          aria-valuetext={String(years[index])}
          onChange={(e) => {
            setPlaying(false);
            setIndex(+e.target.value);
          }}
        />
      </div>
      <div className="c-study__controls">
        <button
          onClick={() => {
            if (index === last) setIndex(0);
            setPlaying(index === last || !playing);
          }}
        >
          {playing && index < last ? "Pause" : "Play timeline"}
        </button>
        <b>
          {years[index]} · {number(series[terms[0]][index])} of{" "}
          {number(sizes[index])} titles mention diffusion models
        </b>
      </div>
      <label>
        Compare with{" "}
        <select value={other} onChange={(e) => compare(e.target.value)}>
          {Object.keys(series)
            .filter((t) => t !== terms[0])
            .map((t) => (
              <option key={t}>{t}</option>
            ))}
        </select>
      </label>
    </figure>
  );
}
export function Machine() {
  const [i, setIndex] = useState(years.indexOf(2021));
  const [revealed, reveal] = useState(false);
  const [baseline, setBaseline] = useState(false);
  const run = runs[i - 1];
  const picks = baseline ? run.popular : run.picks;
  const max = Math.max(...picks.flatMap((t) => [share(t, i), share(t, i + 1)]));
  return (
    <figure className="c-study">
      <figcaption>Time machine</figcaption>
      <div className="c-study__controls">
        <label>
          Stop at{" "}
          <select
            value={i}
            onChange={(e) => {
              setIndex(+e.target.value);
              reveal(false);
            }}
          >
            {years.slice(1, last).map((y, j) => (
              <option key={y} value={j + 1}>
                Sep {y}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rank by{" "}
          <select
            value={baseline ? "size" : "momentum"}
            onChange={(e) => setBaseline(e.target.value === "size")}
          >
            <option value="momentum">Momentum</option>
            <option value="size">Popularity</option>
          </select>
        </label>
      </div>
      <small>
        Titles per 10,000 in {years[revealed ? i + 1 : i]} · Both years use the
        same scale
      </small>
      {picks.map((t) => {
        const value = share(t, revealed ? i + 1 : i);
        return (
          <div key={t} className="c-rank">
            <div>
              <b>{t}</b>
              <span>
                {revealed && share(t, i).toFixed(1) + " → "}
                {value.toFixed(1)}
              </span>
            </div>
            <div className="c-track">
              <span style={{ left: (share(t, i) / max) * 100 + "%" }} />
              <i
                style={{
                  left: (Math.min(share(t, i), value) / max) * 100 + "%",
                  width: (Math.abs(value - share(t, i)) / max) * 100 + "%",
                }}
              />
              <b
                style={{
                  left: (value / max) * 100 + "%",
                  background:
                    revealed && hit(t, i) ? "var(--success)" : "var(--blue)",
                }}
              />
            </div>
            {revealed && (
              <small>
                {hit(t, i) ? "Breakout" : "Below threshold"} ·{" "}
                {number(series[t][i + 1])} titles
              </small>
            )}
          </div>
        );
      })}
      <div className="c-study__controls">
        <button onClick={() => reveal(!revealed)}>
          {revealed ? "Hide results" : "Reveal " + years[i + 1]}
        </button>
        <strong aria-live="polite">
          {revealed &&
            picks.filter((t) => hit(t, i)).length + " of 5 broke out"}
        </strong>
      </div>
    </figure>
  );
}

export function Explorer() {
  const [term, choose] = useState(runs.at(-1)!.picks[0]);
  const [index, setIndex] = useState(last);
  const group = clusters.findIndex((c) => c.includes(term));
  const papers = examples[term][years[index]] ?? [];
  const peak = Math.max(...years.map((_, i) => share(term, i)));
  return (
    <figure className="c-study">
      <figcaption>Explore the papers through September 2026</figcaption>
      <small>
        Choose a group of related phrases or browse all 140. Each group is named
        after its most common phrase.
      </small>
      <label>
        Research group
        <select
          value={group}
          onChange={(e) => {
            choose(clusters[+e.target.value][0]);
            setIndex(last);
          }}
        >
          <option value="-1" disabled>
            Outside the six groups
          </option>
          {clusters.map((c, j) => (
            <option key={j} value={j}>
              {c[0]} ({c.length})
            </option>
          ))}
        </select>
      </label>
      {group >= 0 && (
        <label>
          Cluster phrases{" "}
          <select value={term} onChange={(e) => choose(e.target.value)}>
            <option value="" disabled>
              Choose a phrase
            </option>
            {clusters[group].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        All tracked phrases{" "}
        <select value={term} onChange={(e) => choose(e.target.value)}>
          {Object.keys(series).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <small className="c-scale">
        Annual share per 10,000 titles · Peak {peak.toFixed(1)}
      </small>
      <div className="c-histogram">
        {years.map((y, i) => (
          <button
            key={y}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            aria-label={y + ", " + series[term][i] + " papers"}
          >
            <i style={{ height: (share(term, i) / peak) * 100 + "%" }} />
            <span>{y}</span>
          </button>
        ))}
      </div>
      <b aria-live="polite">
        {term} · {years[index]} · {number(series[term][index])} titles
      </b>
      <small>
        {share(term, index).toFixed(1)} per 10,000. Select a year to see up to
        three examples in arXiv ID order.
      </small>
      {papers.map(([id, title]) => (
        <a key={id} href={"https://arxiv.org/abs/" + id}>
          {title} ↗
        </a>
      ))}
      {!papers.length && <p>No matching titles in this year.</p>}
    </figure>
  );
}

export function Backtest() {
  const [threshold, setThreshold] = useState(50);
  const totals = (["picks", "popular"] as const).map((method) =>
    runs
      .slice(0, -1)
      .reduce(
        (sum, run, i) =>
          sum + run[method].filter((t) => hit(t, i + 1, threshold)).length,
        0,
      ),
  );
  return (
    <figure className="c-study">
      <figcaption>Breakouts among five picks</figcaption>
      <small>
        Each row starts in September and scores the following twelve months.
      </small>
      <label>
        Minimum growth · {threshold}%
        <input
          type="range"
          min="10"
          max="100"
          step="5"
          value={threshold}
          onChange={(e) => setThreshold(+e.target.value)}
        />
      </label>
      <small aria-live="polite">
        With the same five-per-10,000 minimum gain, momentum caught {totals[0]}{" "}
        and popularity caught {totals[1]} out of 50. The time machine uses 50%.
      </small>
      <table>
        <thead>
          <tr>
            <th>Cutoff</th>
            <th>Momentum</th>
            <th>Popularity</th>
          </tr>
        </thead>
        <tbody>
          {runs.slice(0, -1).map((run, i) => (
            <tr key={run.year}>
              <th scope="row">{run.year}</th>
              {[run.picks, run.popular].map((list, j) => {
                const n = list.filter((t) => hit(t, i + 1, threshold)).length;
                return (
                  <td key={j}>
                    <span aria-hidden="true">
                      {Array.from({ length: 5 }, (_, k) => (
                        <i key={k} data-hit={k < n} />
                      ))}
                    </span>
                    {n}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th>Total</th>
            {totals.map((n, i) => (
              <td key={i}>{n} / 50</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </figure>
  );
}
const watch = runs[last - 1].picks;
export function Watchlist() {
  const [term, setTerm] = useState(watch[0]);
  const [i, setIndex] = useState(last);
  const start = 6;
  const x = (n: number) => (n - start) * 20;
  const y = (n: number) => 100 - series[term][n] / 12;
  const trace = years
    .slice(start)
    .map((_, k) => [x(k + start) * 6, y(k + start) * 2.5])
    .join(" ");
  return (
    <figure className="c-study c-watch">
      <figcaption>Five phrases I’m following</figcaption>
      <small>Annual title counts, ordered by momentum in September 2026</small>
      <div className="c-plot">
        {[1200, 900, 600, 300, 0].map((n) => (
          <span key={n} style={{ top: 100 - n / 12 + "%" }}>
            {number(n)}
          </span>
        ))}
        <svg
          viewBox="0 0 600 250"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wash" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".23" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".02" />
            </linearGradient>
          </defs>
          {watch
            .filter((t) => t !== term)
            .map((t) => (
              <polyline
                key={t}
                points={years
                  .slice(start)
                  .map((_, k) => [k * 120, 250 - series[t][k + start] / 4.8])
                  .join(" ")}
                stroke="var(--line-strong)"
                strokeWidth="2"
                fill="none"
              />
            ))}
          <g key={term} className="c-draw">
            <polygon points={"0,250 " + trace + " 600,250"} fill="url(#wash)" />
            <polyline
              points={trace}
              stroke="currentColor"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
              fill="none"
              strokeLinejoin="round"
            />
          </g>
        </svg>
        <div className="c-tip" style={{ left: x(i) + "%", top: y(i) + "%" }}>
          <b style={{ left: "50%", transform: `translateX(-${x(i)}%)` }}>
            {term === "llm agents" ? "LLM agents" : term} ·{" "}
            {number(series[term][i])}
          </b>
        </div>
        <input
          aria-label="Watchlist year"
          aria-valuetext={years[i] + ", " + series[term][i] + " titles"}
          type="range"
          min={start}
          max={last}
          value={i}

          onChange={(e) => setIndex(+e.target.value)}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") {
              const box = e.currentTarget.getBoundingClientRect();
              setIndex(
                start +
                  Math.round(
                    5 *
                      Math.max(
                        0,
                        Math.min(1, (e.clientX - box.left) / box.width),
                      ),
                  ),
              );
            }
          }}
        />
        {years.slice(start).map((year, k) => (
          <time
            key={year}
            style={{ left: k * 20 + "%" }}
            data-current={year === years[i]}
          >
            {year}
          </time>
        ))}
      </div>
      <div className="c-key">
        {watch.map((t) => (
          <button key={t} aria-pressed={term === t} onClick={() => setTerm(t)}>
            {t === "llm agents" ? "LLM agents" : t}
          </button>
        ))}
      </div>
      <small>
        Choose a phrase and slide across the chart. Each year ends in September.
      </small>
    </figure>
  );
}
