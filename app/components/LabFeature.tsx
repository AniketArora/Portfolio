import { runs, series } from "../../lib/trends";
import Link from "next/link";
import { experiment } from "../../lib/lab";
import "../../css/lab-feature.css";

export default function LabFeature() {
  return (
    <Link href={experiment.path} className="c-lab-feature">
      <div>
        <strong>Notebook 001 · Python</strong>
        <h3>{experiment.title}</h3>
        <p>{experiment.summary}</p>
        <b>Read the notebook →</b>
      </div>
      <figure>
        <svg viewBox="-12 -24 624 300" aria-hidden="true">
          {[0, 80, 160, 240].map((y) => (
            <path
              key={y}
              d={`M0 ${y}h600`}
              stroke="var(--line-strong)"
              strokeDasharray="6 6"
            />
          ))}
          {runs
            .at(-1)!
            .picks.slice()
            .reverse()
            .map((term) => (
              <polyline
                key={term}
                points={series[term]
                  .slice(-6)
                  .map((count, i) => [i * 120, 240 - count / 5])
                  .join(" ")}
                fill="none"
                stroke={
                  term === "long horizon" ? "currentColor" : "var(--rail)"
                }
                strokeWidth={term === "long horizon" ? 6 : 3}
                pathLength="1"
              />
            ))}
          <circle cx="600" cy="75" r="10" fill="currentColor" />
          <text
            x="566"
            y="82"
            textAnchor="end"
            fill="currentColor"
            fontWeight="800"
            fontSize="28"
          >
            825
          </text>
          <text x="0" y="64" fill="var(--ink)" fontSize="32" fontWeight="750">
            “long horizon”
          </text>
        </svg>
        <figcaption>Annual arXiv title matches · 2021–2026</figcaption>
      </figure>
    </Link>
  );
}
