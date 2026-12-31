"use client";
import { useEffect, useRef, useState } from "react";
import { spaPath } from "../../lib/spa-track";

const drivers = [
  { code: "VER", color: "#86afff", pit: 4, start: "Soft" },
  { code: "LEC", color: "#ff8381", pit: 5, start: "Medium" },
  { code: "NOR", color: "#ff9d59", pit: 3, start: "Soft" },
];

// Cumulative tenths above a 1:45 baseline in a simulated eight-lap race.
const times = [
  [0, 0, 0],
  [3, 15, 29],
  [28, 17, 39],
  [35, 29, 243],
  [254, 43, 251],
  [260, 269, 255],
  [269, 273, 284],
  [281, 276, 291],
  [285, 293, 302],
];
const views = ["Standings", "Tyres", "Pace"];

export default function RacePreview() {
  const [lap, setLap] = useState(1);
  const [view, setView] = useState("Standings");
  const circuit = useRef<SVGPathElement>(null);
  const progress = useRef(1);
  const order = drivers
    .map((_, i) => i)
    .sort((a, b) => times[lap][a] - times[lap][b]);

  useEffect(() => {
    const path = circuit.current!;
    const dots = path.ownerSVGElement!.querySelectorAll("circle");
    const length = path.getTotalLength();
    const from = progress.current;
    const start = performance.now();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw(now: number) {
      const t =
        reduced.matches || from === lap ? 1 : Math.min(1, (now - start) / 650);
      const position = from + (lap - from) * t;
      progress.current = position;
      const previous = Math.floor(position);
      const next = Math.ceil(position);
      const gaps = drivers.map(
        (_, i) =>
          times[previous][i] +
          (times[next][i] - times[previous][i]) * (position - previous),
      );
      const leader = Math.min(...gaps);
      dots.forEach((dot, i) => {
        const distance = position * 0.22 + 0.46 - (gaps[i] - leader) / 165;
        const point = path.getPointAtLength(((distance + 2) % 1) * length);
        dot.setAttribute("cx", String(point.x));
        dot.setAttribute("cy", String(point.y));
      });
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [lap]);

  return (
    <div className="mini" role="group" aria-label="Simulated Pit Wall race">
      <div className="race-views">
        {views.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={view === name}
            onClick={() => setView(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="race-display">
        <svg aria-hidden="true" viewBox="50 45 610 410">
          <path
            ref={circuit}
            stroke="#90abff"
            strokeWidth="16"
            strokeLinejoin="round"
            fill="none"
            d={spaPath}
          />
          {drivers.map(({ code, color }) => (
            <circle
              key={code}
              fill={color}
              stroke="#0d1832"
              strokeWidth="6"
              r="24"
            />
          ))}
        </svg>
        <div id="order" aria-live="polite" aria-atomic="true">
          {drivers.map(({ code, color, start, pit }, i) => {
            const rank = order.indexOf(i);
            const gap = times[lap][i] - times[lap][order[0]];
            const pace = 105 + (times[lap][i] - times[lap - 1][i]) / 10;
            const values = {
              Standings: rank ? "+" + (gap / 10).toFixed(1) + "s" : "Leader",
              Tyres: lap >= pit ? "Hard" : start,
              Pace:
                Math.floor(pace / 60) +
                ":" +
                (pace % 60).toFixed(1).padStart(4, "0"),
            };
            return (
              <b key={code} style={{ transform: `translateY(${rank * 100}%)` }}>
                <span style={{ color }}>
                  {rank + 1} {code}
                </span>
                {values[view as keyof typeof values]}
              </b>
            );
          })}
        </div>
      </div>
      <label className="race-lap">
        Lap {lap} / 8
        <input
          aria-label="Race lap"
          type="range"
          min="1"
          max="8"
          value={lap}
          onChange={(event) => setLap(event.target.valueAsNumber)}
        />
      </label>
    </div>
  );
}
