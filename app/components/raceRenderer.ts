import race from "../../lib/spa.json";
import { locate } from "../../lib/telemetry";
import { getTheme } from "../../lib/theme";

import { createTelemetry } from "./raceTelemetry";

// Car colors live in css/screen.css (--car-*) so dark mode can lift them.
export const paints = ["var(--car-ver)", "var(--car-lec)", "var(--car-nor)"];

export function createRenderer(
  stage: HTMLElement,
  cars: HTMLButtonElement[],
  reduced: MediaQueryList,
) {
  const track = stage.querySelector<SVGPathElement>("#track")!;
  const hit = stage.querySelector<SVGUseElement>("#hit")!;
  const contours = stage.querySelector<SVGSVGElement>(".contours")!;
  const panel = stage.querySelector<HTMLElement>(".telemetry")!;
  const telemetry = createTelemetry(panel);
  const ctx = stage
    .querySelector<HTMLCanvasElement>("#trails")!
    .getContext("2d")!;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  let colors: string[] = [];
  let colorTheme: string | undefined;
  // Re-read the car paints after a theme change (replayControls redraws then).
  const readColors = () => {
    const theme = getTheme();
    if (theme === colorTheme && colors.length) return;
    colorTheme = theme;
    colors = cars.map((car) =>
      getComputedStyle(car).getPropertyValue("--paint").trim(),
    );
  };
  const terrain = contours.querySelector("#terrain")!;
  terrain.replaceChildren();
  const lines: { path: SVGPathElement; heights: number[]; d: string }[] = [];
  for (let i = 0; i < 99; i++) {
    let d = "";
    const heights = [];
    for (let x = 0; x <= 700; x += 5) {
      const y =
        i * 6 -
        45 +
        36 * Math.sin(x / 86 + i / 10) +
        13 * Math.cos(x / 38 - i / 11) +
        11 * Math.sin(x / 55 + i / 7);
      heights.push(y);
      d += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    terrain.appendChild(path);
    lines.push({ path, heights, d });
  }

  function bend(event?: PointerEvent) {
    const box = stage.getBoundingClientRect();
    const cx = event ? (event.clientX - box.left) / scale : -200;
    const cy = event ? (event.clientY - box.top) / scale : -200;
    const middle = Math.min(140, Math.max(0, Math.round(cx / 5)));
    for (const { path, heights, d } of lines) {
      if (Math.abs(heights[middle] - cy) > 160 || !event) {
        if (path.hasAttribute("data-bent")) {
          path.setAttribute("d", d);
          path.removeAttribute("data-bent");
        }
        continue;
      }
      const curve = heights
        .map((y, i) => {
          const x = i * 5;
          const distance = (x - cx) ** 2 + (y - cy) ** 2;
          const pull = 0.62 * Math.max(0, 1 - distance / 14400) ** 2;
          return (i ? "L" : "M") + x + " " + (y + (cy - y) * pull).toFixed(1);
        })
        .join("");
      path.setAttribute("d", curve);
      path.setAttribute("data-bent", "");
    }
  }
  const length = track.getTotalLength();
  const count = 1200;
  const points = Array.from({ length: count }, (_, i) =>
    track.getPointAtLength((length * i) / count),
  );
  let scale = stage.getBoundingClientRect().width / 700;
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

  function draw(time: number) {
    telemetry.update(time);
    ctx.clearRect(0, 0, 700, 490);
    readColors();
    cars.forEach((car, i) => {
      const { result } = locate(race.cars[i].samples, 0, time);
      const start = place(car, result / 100000);
      if (i === 0) {
        const value = String(Math.round(result / 1000));
        if (hit.getAttribute("aria-valuenow") !== value)
          hit.setAttribute("aria-valuenow", value);
      }
      if (reduced.matches) return;
      ctx.strokeStyle = colors[i];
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

  function resize(width: number) {
    scale = width / 700;
  }
  function nearestPoint(event: PointerEvent) {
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
    return { point: points[nearest], at: nearest / count };
  }
  return { draw, resize, nearestPoint, place, hit, bend, telemetry };
}
