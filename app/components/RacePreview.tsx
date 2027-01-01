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

const laps = 8;
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export default function RacePreview() {
  const [lap, setLap] = useState(1);
  const [view, setView] = useState("Standings");
  const circuit = useRef<SVGPathElement>(null);
  const progress = useRef(1);
  // Whole extra revolutions still being shown by a hover lap (0 at rest).
  const extra = useRef(0);
  const lapRun = useRef(0);
  const order = drivers
    .map((_, i) => i)
    .sort((a, b) => times[lap][a] - times[lap][b]);

  function render(position: number, revolutions: number) {
    const path = circuit.current;
    if (!path) return;
    const dots = path.ownerSVGElement!.querySelectorAll("circle");
    const length = path.getTotalLength();
    progress.current = position;
    extra.current = revolutions;
    const previous = Math.floor(position);
    const next = Math.ceil(position);
    const gaps = drivers.map(
      (_, i) =>
        times[previous][i] +
        (times[next][i] - times[previous][i]) * (position - previous),
    );
    const leader = Math.min(...gaps);
    dots.forEach((dot, i) => {
      const distance =
        position * 0.22 + 0.46 + revolutions - (gaps[i] - leader) / 165;
      const point = path.getPointAtLength((((distance % 1) + 1) % 1) * length);
      dot.setAttribute("cx", String(point.x));
      dot.setAttribute("cy", String(point.y));
    });
  }

  useEffect(() => {
    // A lap change from the slider takes over from a running hover lap.
    cancelAnimationFrame(lapRun.current);
    lapRun.current = 0;
    const from = progress.current;
    const fromExtra = extra.current;
    const toExtra = Math.round(fromExtra);
    let frame = 0;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (from === lap && fromExtra === toExtra)
    ) {
      render(lap, 0);
      return;
    }
    // Time from the frame clock only, so progress never runs below 0.
    let start: number | undefined;
    function draw(now: number) {
      start ??= now;
      const t = Math.min(1, (now - start) / 380);
      const e = 1 - (1 - t) ** 3;
      if (t < 1) {
        render(from + (lap - from) * e, fromExtra + (toExtra - fromExtra) * e);
        frame = requestAnimationFrame(draw);
      } else render(lap, 0);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [lap]);

  // Hovering the card (mouse), keyboard-focusing into it or scrolling it into
  // view races one lap:
  // the cars go round, then the lap counter ticks over and standings settle.
  useEffect(() => {
    const card = circuit.current!.closest<HTMLElement>(".art");
    if (!card) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function play() {
      const from = progress.current;
      if (lapRun.current || reduced.matches || from % 1 || extra.current)
        return;
      const to = from >= laps ? 1 : from + 1;
      const shift = (to - from) * 0.22;
      const revolutions = Math.ceil(1 - shift);
      let start: number | undefined;
      function step(now: number) {
        start ??= now;
        const t = Math.min(1, (now - start) / 1300);
        const e = ease(t);
        render(from + (to - from) * e, revolutions * e);
        if (t < 1) lapRun.current = requestAnimationFrame(step);
        else {
          lapRun.current = 0;
          render(to, 0);
          setLap(to);
        }
      }
      lapRun.current = requestAnimationFrame(step);
    }
    function enter(event: PointerEvent) {
      if (event.pointerType === "mouse") play();
    }
    function focus(event: FocusEvent) {
      if (
        !card!.contains(event.relatedTarget as Node | null) &&
        (event.target as Element).matches(":focus-visible")
      )
        play();
    }
    // Once the panel has assembled on scroll (WorkReveal), race one lap too.
    function assembled(event: AnimationEvent) {
      if (event.animationName === "work-panel-in") play();
    }
    card.addEventListener("pointerenter", enter);
    card.addEventListener("focusin", focus);
    card.addEventListener("animationend", assembled);
    return () => {
      cancelAnimationFrame(lapRun.current);
      lapRun.current = 0;
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("focusin", focus);
      card.removeEventListener("animationend", assembled);
    };
  }, []);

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
