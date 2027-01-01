"use client";

import { useState } from "react";

const totalLaps = 44;
const drivers = [
  { code: "NOR", stop: 15, offset: 0, gain: 0.65 },
  { code: "VER", stop: 20, offset: 1.8, gain: 0.9 },
  { code: "LEC", stop: 12, offset: 3, gain: 0.55 }
];

export default function RacePreview() {
  const [lap, setLap] = useState(18);
  const standings = drivers
    .map((driver) => ({
      ...driver,
      time: driver.offset + (lap >= driver.stop ? 20 - (lap - driver.stop) * driver.gain : 0)
    }))
    .sort((a, b) => a.time - b.time);
  const leader = standings[0];

  return (
    <section className="c-preview c-preview--race">
      <h2>Race standings</h2>
      <p>Illustrative strategy comparison · 44 laps</p>
      <ol className="c-race">
        {standings.map(({ code, time, stop }, index) => (
          <li key={code}>
            <strong>
              {index + 1} &nbsp; {code}
            </strong>
            <div
              className="c-race__stints"
              role="img"
              aria-label={`Switch from medium to hard tyres on lap ${stop}`}
            >
              <span style={{ width: `${(100 * stop) / totalLaps}%` }}>M</span>
              <span>H</span>
              <i style={{ left: `${(100 * lap) / totalLaps}%` }} />
            </div>
            <span>{index ? `+${(time - leader.time).toFixed(1)} s` : "Leader"}</span>
          </li>
        ))}
      </ol>
      <label htmlFor="race-lap">
        Lap {lap} of {totalLaps}
      </label>
      <input
        id="race-lap"
        type="range"
        min="1"
        max={totalLaps}
        value={lap}
        onChange={(event) => setLap(event.target.valueAsNumber)}
      />
      <p aria-live="polite">
        {leader.code} leads{" "}
        {lap < leader.stop
          ? `with a stop due on lap ${leader.stop}.`
          : `after switching from medium to hard tyres on lap ${leader.stop}.`}
      </p>
      <details>
        <summary>How the simulation works</summary>
        <p>
          All three drivers start on medium tyres (M). Each loses 20 seconds switching to hard
          tyres (H), then gains 0.55–0.90 seconds per lap over their starting pace. Move the
          slider to compare the gaps before and after each stop.
        </p>
      </details>
    </section>
  );
}
