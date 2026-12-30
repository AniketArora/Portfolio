"use client";
import { useState } from "react";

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
          Before <b>60+ min</b>
        </div>
        <div className="bar"></div>
        <div className="measure">
          After <b>10–15 min</b>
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
        <strong>~3 minutes</strong>Reporting latency after optimization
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
        <strong>~99%</strong>of affected devices fixed by the patch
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
        <strong>~200</strong>incidents resolved per month
      </>
    ),
  },
];
export default function Impact() {
  const [selected, setSelected] = useState(0);
  const { result, story, graphic } = outcomes[selected];
  return (
    <div className="impact" id="impact">
      <section>
        <h2>
          Professional impact<em>.</em>
        </h2>
        <div id="choices" role="group" aria-label="Choose a project">
          {outcomes.map(({ label }, index) => (
            <button
              key={label}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="split" aria-live="polite">
          <div>
            <h3 id="result">{result}</h3>
            <p id="story">{story}</p>
          </div>
          <figure id="graphic">
            <div key={selected}>{graphic}</div>
          </figure>
        </div>
      </section>
    </div>
  );
}
