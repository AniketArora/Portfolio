import race from "../../lib/spa.json";
import { locate } from "../../lib/telemetry";
import { onThemeChange } from "../../lib/theme";
import { createRenderer } from "./raceRenderer";

import { autoStart, autoStartPending, setupStart, sound } from "./raceStart";

export const corners = [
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

export function setupReplay(stage: HTMLElement) {
  const play = stage.querySelector<HTMLButtonElement>("#play")!;
  const probe = stage.querySelector<HTMLElement>("#probe")!;
  const cars = Array.from(stage.querySelectorAll<HTMLButtonElement>(".driver"));
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = createRenderer(stage, cars, reduced);
  const { hit, bend, telemetry, place } = renderer;
  const scrubber = stage.querySelector<HTMLInputElement>(".scrubber")!;
  const speed = stage.querySelector<HTMLSelectElement>("select")!;
  const night = stage.querySelector<HTMLButtonElement>(".night-mode")!;
  const labels = stage.querySelectorAll<SVGTextElement>("[data-corner]");
  let time = race.duration * 0.61;
  let last = 0,
    frame = 0;
  let dragging = false,
    visible = true,
    holding = false,
    running = !reduced.matches;
  // Lights-out time, taken from the next frame's clock (NaN until then).
  let launched = 0;
  let pinned: number[] = [];
  let activeCorner: SVGTextElement | null = null;

  function draw() {
    renderer.draw(time);
    scrubber.valueAsNumber = Math.round(time);
    const seconds = Math.floor(time / 1000);
    const elapsed =
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    if (scrubber.getAttribute("aria-valuetext") !== elapsed) {
      scrubber.setAttribute("aria-valuetext", elapsed);
      scrubber.title = elapsed + " / 1:50";
    }
  }
  function tick(now: number) {
    // After lights out the cars pull away over 0.8s instead of jumping to speed.
    if (Number.isNaN(launched)) launched = now;
    const pull = launched ? Math.min(1, (now - launched) / 800) : 1;
    if (pull === 1) launched = 0;
    if (last)
      time =
        (time + Math.min(now - last, 80) * Number(speed.value) * pull) %
        race.duration;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (running && visible && !document.hidden && !dragging && !holding)
      frame = requestAnimationFrame(tick);
    const action = running ? "Pause replay" : "Play replay";
    play.dataset.tip = action;
    play.setAttribute("aria-label", action);
    play
      .querySelector("path")!
      .setAttribute(
        "d",
        running ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3l15 9-15 9z",
      );
  }
  let skipAuto = () => {};
  const cancelStart = setupStart(
    stage,
    signal,
    () => {
      skipAuto();
      dismiss();
      time = 0;
      running = false;
      draw();
      sync();
    },
    () => {
      running = true;
      launched = reduced.matches ? 0 : NaN;
      sync();
    },
  );
  if (!reduced.matches && autoStartPending()) {
    // Cars wait on the grid (shown as running) until the lights go out.
    holding = true;
    time = 0;
    skipAuto = autoStart(
      stage,
      signal,
      () => {
        holding = false;
        launched = NaN;
        sync();
      },
      () => {
        holding = false;
        launched = 0;
        sync();
      },
    );
  }
  night.addEventListener(
    "click",
    () => {
      const on = stage.classList.toggle("night");
      night.setAttribute("aria-pressed", String(on));
      night.dataset.tip = on
        ? "Night race: floodlights on"
        : "Night race: floodlights off";
    },
    { signal },
  );
  scrubber.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      cancelStart();
      dragging = true;
      scrubber.setPointerCapture(event.pointerId);
      sync();
    },
    { signal },
  );
  scrubber.addEventListener(
    "lostpointercapture",
    () => {
      dragging = false;
      sync();
    },
    { signal },
  );
  scrubber.addEventListener(
    "input",
    () => {
      cancelStart();
      if (!dragging) running = false;
      time = scrubber.valueAsNumber;
      draw();
      sync();
    },
    { signal },
  );
  function show(indices: number[]) {
    cars.forEach((car, i) => {
      car.setAttribute("aria-pressed", String(pinned.includes(i)));
      if (indices.includes(i))
        car.setAttribute("aria-describedby", "telemetry");
      else car.removeAttribute("aria-describedby");
    });
    telemetry.select(indices);
    draw();
  }
  function dismiss() {
    pinned = [];
    activeCorner?.setAttribute("aria-pressed", "false");
    activeCorner = null;
    show([]);
  }
  labels.forEach((label) => {
    function toggle() {
      const wasActive = label === activeCorner;
      dismiss();
      if (wasActive) return;
      activeCorner = label;
      label.setAttribute("aria-pressed", "true");
      telemetry.corner(label.textContent!, Number(label.dataset.corner));
    }
    label.addEventListener("click", toggle, { signal });
    label.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      },
      { signal },
    );
  });
  cars.forEach((car, i) => {
    function preview() {
      if (!activeCorner && !pinned.length) show([i]);
    }
    function restore() {
      if (!activeCorner && !pinned.length) show([]);
    }
    car.addEventListener(
      "pointerenter",
      (event) => {
        if (event.pointerType === "mouse") preview();
      },
      { signal },
    );
    car.addEventListener(
      "pointerleave",
      () => {
        if (!car.matches(":focus-visible")) restore();
      },
      { signal },
    );
    car.addEventListener("focus", preview, { signal });
    car.addEventListener("blur", restore, { signal });
    car.addEventListener(
      "click",
      () => {
        if (activeCorner) dismiss();
        pinned = pinned.includes(i)
          ? pinned.filter((index) => index !== i)
          : [...pinned.slice(-1), i];
        sound("driver");
        show(pinned);
      },
      { signal },
    );
  });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (
        (pinned.length || activeCorner) &&
        !(event.target as Element).closest(
          ".driver, #play, .scrubber, .night-mode, select, [data-corner]",
        )
      )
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
      cancelStart();
      running = !running;
      sync();
    },
    { signal },
  );
  reduced.addEventListener(
    "change",
    () => {
      skipAuto();
      running = !reduced.matches;
      cancelStart();
      bend();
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
    renderer.resize(entry.contentRect.width);
    draw();
  });
  size.observe(stage);
  draw();
  // Paused or not, the trails repaint in the new theme's car colours.
  const stopTheme = onThemeChange(draw);
  stage.querySelector<HTMLElement>("#cars")!.hidden = false;
  sync();
  let terrainFrame = 0;
  stage.onpointermove = (event) => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    cancelAnimationFrame(terrainFrame);
    terrainFrame = requestAnimationFrame(() => bend(event));
  };
  stage.onpointerleave = () => {
    cancelAnimationFrame(terrainFrame);
    bend();
  };
  function seek(fraction: number) {
    const target = locate(race.cars[0].samples, 1, fraction * 100000);
    time = Math.max(0, Math.min(race.duration, target.result));
    draw();
  }
  function inspect(event: PointerEvent) {
    const { point, at } = renderer.nearestPoint(event);
    probe.hidden = false;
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
    cancelStart();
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
    cancelStart();
    seek(steps[event.key] / 100);
    sync();
  };
  return () => {
    cancelAnimationFrame(terrainFrame);
    stopTheme();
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
