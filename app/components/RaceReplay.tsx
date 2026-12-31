"use client";

import { useEffect, type CSSProperties } from "react";
import { spaPath } from "../../lib/spa-track";
import race from "../../lib/spa.json";
import "../../css/race.css";

const paints = ["#142a86", "#e53445", "#ff7918"];
const corners = [
  { at: 0.035, name: "La Source", x: 139, y: 207 },
  { at: 0.128, name: "Eau Rouge", x: 244, y: 76 },
  { at: 0.147, name: "Raidillon" },
  { at: 0.33, name: "Les Combes", x: 505, y: 97 },
  { at: 0.418, name: "Bruxelles", x: 555, y: 281 },
  { at: 0.556, name: "Pouhon", x: 376, y: 165 },
  { at: 0.624, name: "Les Fagnes" },
  { at: 0.686, name: "Stavelot", x: 459, y: 439 },
  { at: 0.856, name: "Blanchimont", x: 310, y: 252 },
  { at: 0.947, name: "Bus Stop" },
];

// Samples store elapsed ms, estimated progress in 1/100000 laps, km/h, gear and gap in ms.
// Interpolate distance only. Keep the last recorded reading for the instruments.
function locate(rows: number[][], column: number, value: number) {
  let lo = 0,
    hi = rows.length - 1;
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1;
    if (rows[mid][column] <= value) lo = mid;
    else hi = mid;
  }
  const a = rows[lo],
    b = rows[hi];
  const t = (value - a[column]) / (b[column] - a[column]);
  const other = 1 - column;
  return {
    reading: value >= b[column] ? b : a,
    result: a[other] + (b[other] - a[other]) * t,
  };
}

function setupReplay() {
  const stage = document.querySelector<HTMLElement>(".stage")!;
  const track = stage.querySelector<SVGPathElement>("#track")!;
  const hit = stage.querySelector<SVGUseElement>("#hit")!;
  const play = stage.querySelector<HTMLButtonElement>("#play")!;
  const probe = stage.querySelector<HTMLElement>("#probe")!;
  const contours = stage.querySelector<SVGSVGElement>(".contours")!;
  const cars = Array.from(stage.querySelectorAll<HTMLButtonElement>(".driver"));
  const panel = stage.querySelector<HTMLElement>(".telemetry")!;
  const instruments = panel.querySelector("small")!;
  const ctx = stage.querySelector("canvas")!.getContext("2d")!;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paths = "";
  for (let i = 0; i < 99; i++) {
    let d = "";
    for (let x = 0; x <= 700; x += 5) {
      const y =
        i * 6 -
        45 +
        36 * Math.sin(x / 86 + i / 10) +
        13 * Math.cos(x / 38 - i / 11) +
        11 * Math.sin(x / 55 + i / 7);
      d += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    paths += '<path d="' + d + '"/>';
  }
  contours.querySelector("#terrain")!.innerHTML = paths;
  const length = track.getTotalLength();
  const count = 1200;
  const points = Array.from({ length: count }, (_, i) =>
    track.getPointAtLength((length * i) / count),
  );
  let scale = stage.getBoundingClientRect().width / 700;
  let time = race.duration * 0.61;
  let last = 0,
    frame = 0;
  let dragging = false,
    visible = true,
    running = !reduced.matches;
  let selected = -1,
    pinned = -1;

  function place(el: HTMLElement, fraction: number) {
    const index = ((fraction + 1) % 1) * count;
    const start = Math.floor(index);
    const a = points[start],
      b = points[(start + 1) % count];
    const x = a.x + (b.x - a.x) * (index % 1);
    const y = a.y + (b.y - a.y) * (index % 1);
    el.style.transform =
      "translate3d(" + x * scale + "px," + y * scale + "px,0)";
    return start;
  }

  function draw() {
    ctx.clearRect(0, 0, 700, 490);
    cars.forEach((car, i) => {
      const { reading, result } = locate(race.cars[i].samples, 0, time);
      const start = place(car, result / 100000);
      if (i === 0) {
        const value = String(Math.round(result / 1000));
        if (hit.getAttribute("aria-valuenow") !== value)
          hit.setAttribute("aria-valuenow", value);
      }
      if (selected === i) {
        const [, , speed, gear, gap] = reading;
        const text =
          speed +
          " km/h · Gear " +
          gear +
          " · " +
          (gap ? "+" + (gap / 1000).toFixed(3) + " s" : "Leader");
        if (instruments.textContent !== text) instruments.textContent = text;
      }
      if (reduced.matches) return;
      ctx.strokeStyle = paints[i];
      ctx.lineWidth = 6;
      for (let n = 0; n < 36; n++) {
        const a = points[(start + count - n) % count],
          b = points[(start + count - n - 1) % count];
        ctx.globalAlpha = 0.95 - n / 38;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    });
  }
  function tick(now: number) {
    if (last) time = (time + Math.min(now - last, 80) * 6) % race.duration;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (running && visible && !document.hidden && !dragging)
      frame = requestAnimationFrame(tick);
    play.title = running ? "Pause replay" : "Play replay";
    play.setAttribute("aria-label", play.title);
    play
      .querySelector("path")!
      .setAttribute(
        "d",
        running ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3l15 9-15 9z",
      );
  }
  function show(index: number) {
    selected = index;
    panel.hidden = index < 0;
    cars.forEach((car, i) => {
      car.setAttribute("aria-pressed", String(i === pinned));
      if (i === index) car.setAttribute("aria-describedby", "telemetry");
      else car.removeAttribute("aria-describedby");
    });
    if (index < 0) return;
    const driver = race.cars[index];
    panel.querySelector("b")!.textContent = driver.name;
    panel.querySelector("span")!.textContent =
      driver.team + " · " + driver.tyre + " tyres";
    draw();
  }
  cars.forEach((car, i) => {
    car.addEventListener(
      "pointerenter",
      (e) => {
        if (e.pointerType === "mouse" && pinned < 0) show(i);
      },
      { signal },
    );
    car.addEventListener(
      "pointerleave",
      () => {
        if (!car.matches(":focus-visible")) show(pinned);
      },
      { signal },
    );
    car.addEventListener("focus", () => show(i), { signal });
    car.addEventListener("blur", () => show(pinned), { signal });
    car.addEventListener(
      "click",
      () => {
        pinned = pinned === i ? -1 : i;
        show(pinned);
      },
      { signal },
    );
  });
  function dismiss() {
    pinned = -1;
    show(-1);
  }
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (selected >= 0 && !(event.target as Element).closest(".driver, #play"))
        dismiss();
    },
    { signal, passive: true },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") dismiss();
    },
    { signal },
  );
  play.addEventListener(
    "click",
    () => {
      running = !running;
      sync();
    },
    { signal },
  );
  reduced.addEventListener(
    "change",
    () => {
      running = !reduced.matches;
      contours.style.transform = "";
      draw();
      sync();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", sync, { signal });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  visibility.observe(stage);
  const size = new ResizeObserver(([entry]) => {
    scale = entry.contentRect.width / 700;
    draw();
  });
  size.observe(stage);
  draw();
  stage.querySelector<HTMLElement>("#cars")!.hidden = false;
  sync();
  stage.onpointermove = (event) => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    contours.style.transform =
      "translate3d(" + x * 35 + "px," + y * 30 + "px,0)";
  };
  stage.onpointerleave = () => {
    contours.style.transform = "";
  };
  function seek(fraction: number) {
    const target = locate(race.cars[0].samples, 1, fraction * 100000);
    time = Math.max(0, Math.min(race.duration, target.result));
    draw();
  }
  function inspect(event: PointerEvent) {
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / scale,
      y = (event.clientY - box.top) / scale;
    let best = Infinity,
      nearest = 0;
    points.forEach((p, i) => {
      const distance = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (distance < best) {
        best = distance;
        nearest = i;
      }
    });
    probe.hidden = false;
    const point = points[nearest];
    const at = nearest / count;
    place(probe, at);
    const corner = corners.find((c) => Math.abs(c.at - at) < 0.012);
    const label = probe.querySelector("span")!;
    label.style.left = Math.max(-35, Math.min(35, (350 - point.x) / 5)) + "px";
    const distance = (at * 7.004).toFixed(2) + " km";
    label.textContent = corner
      ? corner.name + " · " + distance
      : distance + " · " + Math.floor(at * 100) + "%";
    if (dragging) seek(at);
  }
  hit.onpointermove = inspect;
  hit.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragging = true;
    hit.setPointerCapture(event.pointerId);
    sync();
    inspect(event);
  };
  hit.onlostpointercapture = () => {
    dragging = false;
    probe.hidden = true;
    sync();
  };
  hit.onpointerleave = () => {
    if (!dragging) probe.hidden = true;
  };
  hit.onkeydown = (event) => {
    const progress = Number(hit.getAttribute("aria-valuenow"));
    const steps: Record<string, number> = {
      ArrowLeft: progress - 1,
      ArrowDown: progress - 1,
      ArrowRight: progress + 1,
      ArrowUp: progress + 1,
      Home: 0,
      End: 100,
    };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    running = false;
    seek(steps[event.key] / 100);
    sync();
  };
  return () => {
    controller.abort();
    visibility.disconnect();
    size.disconnect();
    cancelAnimationFrame(frame);
    stage.onpointermove = stage.onpointerleave = null;
    hit.onpointermove =
      hit.onpointerdown =
      hit.onlostpointercapture =
      hit.onpointerleave =
      hit.onkeydown =
        null;
  };
}

export default function RaceReplay() {
  useEffect(setupReplay, []);
  return (
    <div className="stage">
      <svg className="contours" viewBox="0 0 700 490" aria-hidden="true">
        <g
          id="terrain"
          mask="url(#mask)"
          fill="none"
          stroke="#99b8ff"
          strokeWidth=".8"
        ></g>
      </svg>
      <svg className="map" viewBox="0 0 700 490" aria-label="Spa-Francorchamps">
        <defs>
          <radialGradient id="fade">
            <stop offset=".45" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="mask">
            <rect width="700" height="490" fill="url(#fade)" />
          </mask>
          <path id="track" d={spaPath} />
        </defs>
        <use
          href="#track"
          stroke="#d7e3ff"
          strokeWidth="19"
          fill="none"
          strokeLinejoin="round"
        />
        <use
          href="#track"
          stroke="white"
          strokeWidth="13"
          fill="none"
          strokeLinejoin="round"
        />
        <use
          href="#track"
          stroke="#254fff"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="none"
        />
        <use
          id="hit"
          href="#track"
          stroke="transparent"
          strokeWidth="42"
          fill="none"
          tabIndex={0}
          role="slider"
          aria-label="Leader position on circuit"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        />
        <g className="corners" textAnchor="middle">
          {corners.map(
            (c) =>
              c.x && (
                <text key={c.name} x={c.x} y={c.y}>
                  {c.name}
                </text>
              ),
          )}
        </g>
      </svg>
      <canvas id="trails" width="1400" height="980" aria-hidden="true"></canvas>
      <div id="cars" hidden>
        {race.cars.map((driver, i) => (
          <button
            key={driver.code}
            type="button"
            className="driver"
            style={{ "--paint": paints[i] } as CSSProperties}
            aria-label={driver.code + ", " + driver.name + " telemetry"}
            aria-pressed="false"
            aria-controls="telemetry"
          >
            <span>{driver.code}</span>
          </button>
        ))}
      </div>
      <div className="telemetry" id="telemetry" hidden>
        <b />
        <span />
        <small />
      </div>
      <div id="probe" hidden>
        <span></span>
      </div>
      <div className="caption">
        <a href="https://f1.aniketarora.be">
          <b>Spa-Francorchamps</b>{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M4 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0M12 3v11M4 8.5q4-2 8 0t8 0" />
          </svg>
        </a>
        <small>2023 replay · Lap 42 / 44 · 6×</small>
        <small>
          <a
            title="Recorded telemetry and timing from the 2023 Belgian Grand Prix. Positions estimated from speed and lap times."
            href="https://openf1.org/docs/"
          >
            OpenF1
          </a>{" "}
          · Estimated positions
        </small>
      </div>
      <button type="button" aria-label="Play replay" id="play">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M6 3l15 9-15 9z" />
        </svg>
      </button>
    </div>
  );
}
