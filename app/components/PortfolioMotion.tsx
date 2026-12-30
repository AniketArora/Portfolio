"use client";
import { useEffect } from "react";
export default function PortfolioMotion() {
  useEffect(setupPortfolio, []);
  return null;
}
function setupPortfolio() {
  const $ = (id: string) => document.getElementById(id)!;
  const track = document.querySelector<SVGPathElement>("#track")!;
  const hit = document.querySelector<SVGUseElement>("#hit")!;
  const play = $("play");
  const controller = new AbortController();
  const { signal } = controller;
  const observers: (IntersectionObserver | ResizeObserver)[] = [];
  function watch(observer: IntersectionObserver | ResizeObserver, el: Element) {
    observers.push(observer);
    observer.observe(el);
  }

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
  $("terrain").innerHTML = paths;
  for (let i = 0; i < 20; i++)
    $("bars").innerHTML +=
      '<path d="M' +
      (4 + i * 8) +
      " 35v-" +
      (6 + Math.abs(Math.sin(i * 0.48)) * 23) +
      '"/>';
  const stage = document.querySelector<HTMLElement>(".stage")!;
  const contours = document.querySelector<HTMLElement>(".contours")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const probe = $("probe");
  const length = track.getTotalLength();
  const samples = 1200;
  const points = Array.from({ length: samples }, (_, i) =>
    track.getPointAtLength((length * i) / samples),
  );
  const drivers = ["NOR", "VER", "LEC"].map((name, i) => {
    const car = document.createElement("div");
    car.className = "driver";
    car.style.setProperty("--paint", ["#ff7918", "#142a86", "#e53445"][i]);
    car.innerHTML = "<span>" + name + "</span>";
    $("cars").append(car);
    return car;
  });
  let position = 17.6,
    scale = 1,
    last = 0,
    frame = 0,
    dragging = false,
    visible = true;
  let running = !reduced.matches;
  function place(el: HTMLElement, fraction: number) {
    const idx = (fraction % 1) * samples;
    const a = points[Math.floor(idx)],
      b = points[(Math.floor(idx) + 1) % samples];
    const x = a.x + (b.x - a.x) * (idx % 1);
    const y = a.y + (b.y - a.y) * (idx % 1);
    el.style.transform =
      "translate3d(" + x * scale + "px," + y * scale + "px,0)";
  }
  function draw() {
    paintTrails();
    drivers.forEach((car, i) => place(car, position + 1 - i * 0.28));
    const lap = "Lap " + ((Math.floor(position) % 44) + 1) + " / 44";
    if ($("lap").textContent !== lap) $("lap").textContent = lap;
    const value = String(Math.floor((position % 1) * 100));
    if (hit.getAttribute("aria-valuenow") !== value)
      hit.setAttribute("aria-valuenow", value);
  }
  watch(
    new ResizeObserver(() => {
      scale = stage.getBoundingClientRect().width / 700;
      draw();
    }),
    stage,
  );
  function tick(now: number) {
    if (last) position += Math.min(now - last, 80) / 18000;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (running && visible && !document.hidden && !dragging)
      frame = requestAnimationFrame(tick);
    play.title = running ? "Pause simulation" : "Play simulation";
    play.setAttribute("aria-label", play.title);
    play.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
      (running ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3l15 9-15 9z") +
      '"/></svg>';
  }
  play.onclick = () => {
    running = !running;
    sync();
  };
  reduced.onchange = () => {
    running = !reduced.matches;
    contours.style.transform = "";
    sync();
  };
  document.addEventListener("visibilitychange", sync, { signal });
  watch(
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }),
    stage,
  );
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
  function inspect(event: PointerEvent) {
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / scale,
      y = (event.clientY - box.top) / scale;
    let best = Infinity,
      at = 0;
    points.forEach((p, i) => {
      const distance = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (distance < best) {
        best = distance;
        at = i / samples;
      }
    });
    probe.hidden = false;
    place(probe, at);
    probe.firstChild!.textContent =
      (at * 7.004).toFixed(2) + " km · " + Math.floor(at * 100) + "%";
    if (dragging) {
      position = Math.floor(position) + at;
      draw();
    }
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
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[
      event.key as "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown"
    ];
    if (!step) return;
    event.preventDefault();
    running = false;
    position = (position + step / 100 + 44) % 44;
    draw();
    sync();
  };
  const ctx = document.querySelector("canvas")!.getContext("2d")!;
  ctx.scale(2, 2);
  function paintTrails() {
    ctx.clearRect(0, 0, 700, 490);
    if (reduced.matches) return;
    drivers.forEach((car, i) => {
      ctx.strokeStyle = car.style.getPropertyValue("--paint");
      ctx.lineWidth = 6;
      const start = Math.floor((position + 1 - i * 0.28) * samples);
      for (let n = 0; n < 36; n++) {
        const a = points[(start - n) % samples],
          b = points[(start - n - 1) % samples];
        ctx.globalAlpha = 0.95 - n / 38;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    });
  }
  const portrait = $("portrait");
  const color = portrait.querySelector("img")!.cloneNode() as HTMLImageElement;
  color.alt = "";
  portrait.querySelector("img")!.after(color);
  function follow(
    el: HTMLElement | SVGSVGElement,
    move: (x: number, y: number) => void,
    reset: () => void,
  ) {
    el.onpointermove = (e) => {
      if (reduced.matches || e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      move(
        (e.clientX - rect.left) / rect.width,
        (e.clientY - rect.top) / rect.height,
      );
    };
    el.onpointerleave = reset;
  }
  follow(
    portrait,
    (x, y) => {
      color.style.setProperty("--x", x * 100 + "%");
      color.style.setProperty("--y", y * 100 + "%");
      color.style.setProperty("--r", "48%");
    },
    () => color.removeAttribute("style"),
  );
  portrait.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      portrait.click();
    }
  };
  portrait.onclick = () =>
    color.style.setProperty(
      "--r",
      color.style.getPropertyValue("--r") === "120%" ? "35%" : "120%",
    );
  document
    .querySelectorAll<HTMLAnchorElement>("nav a,.contact a")
    .forEach((a) => {
      const target = a.closest("nav") ? a.querySelector("svg") : a;
      if (target)
        follow(
          a,
          (x, y) =>
            (target.style.transform =
              "translate(" + (x - 0.5) * 9 + "px," + (y - 0.5) * 7 + "px)"),
          () => (target.style.transform = ""),
        );
    });
  document.querySelectorAll<HTMLElement>(".art").forEach((el) =>
    follow(
      el,
      (x, y) => {
        el.style.setProperty("--rx", (0.5 - y) * 10 + "deg");
        el.style.setProperty("--ry", (x - 0.5) * 10 + "deg");
      },
      () => el.removeAttribute("style"),
    ),
  );

  const mini = document.querySelector<HTMLElement>(".mini")!;
  const racers = drivers.map((car, i) => {
    const dot = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    dot.setAttribute("r", "29");
    dot.setAttribute("fill", ["#ff842b", "#86afff", "#ff6361"][i]);
    mini.firstElementChild!.append(dot);
    const label = document.createElement("b");
    label.style.color = dot.getAttribute("fill")!;
    $("order").append(label);
    return { dot, label, name: car.textContent };
  });
  let miniFrame = 0;
  function replay(time: number) {
    const t = (time % 4800) / 4800;
    racers.forEach(({ dot, label, name }, i) => {
      const gap = [
        0.02 + 0.04 * Math.sin(t * 2 * Math.PI),
        0.02 - 0.04 * Math.sin(t * 2 * Math.PI),
        0.14,
      ][i];
      const p = points[Math.floor(((t + 1.4 - gap) % 1) * samples)];
      dot.setAttribute("cx", String(p.x));
      dot.setAttribute("cy", String(p.y));
      const rank = i === 2 ? 2 : t < 0.5 ? 1 - i : i;
      label.style.transform = "translateY(" + rank * 100 + "%)";
      const text = rank + 1 + "　" + name;
      if (label.textContent !== text) label.textContent = text;
    });
    if (time < 4800)
      miniFrame = requestAnimationFrame((now) => replay(now - replayStart));
  }
  let replayStart = 0;
  function startReplay() {
    cancelAnimationFrame(miniFrame);
    replayStart = performance.now();
    replay(reduced.matches ? 4800 : 0);
  }
  const mint = document.querySelector<HTMLElement>(".mint")!;
  let planIndex = 0;
  function workout() {
    const [name, duration] = [
      ["Upper body", "45 min · 6 exercises"],
      ["Leg day", "35 min · 5 exercises"],
      ["Full body", "50 min · 8 exercises"],
    ][planIndex];
    $("routine").textContent = name;
    $("duration").textContent = duration;
    const bars = $("bars");
    bars.classList.remove("active");
    bars.getBoundingClientRect();
    bars.querySelectorAll("path").forEach((bar, i) => {
      bar.setAttribute(
        "d",
        "M" +
          (4 + i * 8) +
          " 35v-" +
          (6 + Math.abs(Math.sin(i * 0.48 + planIndex)) * 23),
      );
      bar.style.animationDelay = i * 18 + "ms";
    });
    bars.classList.add("active");
  }
  mint.onclick = () => {
    planIndex = (planIndex + 1) % 3;
    workout();
  };
  mint.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      mint.click();
    }
  };
  mini.parentElement!.onpointerenter = startReplay;
  mini.parentElement!.parentElement!.onfocus = startReplay;
  watch(
    new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) startReplay();
          else cancelAnimationFrame(miniFrame);
        }),
      { threshold: 0.35 },
    ),
    mini.parentElement!,
  );
  watch(
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) workout();
    }),
    mint,
  );
  replay(4800);

  watch(
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) $("graphic").classList.add("shown");
    }),
    $("graphic"),
  );

  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'),
  ];
  const historyEl = $("history");
  function scrollState() {
    const line = Math.min(innerHeight * 0.4, 240);
    const current = links
      .filter(
        (a) =>
          a.offsetWidth &&
          document.querySelector(a.hash)!.getBoundingClientRect().top <= line,
      )
      .pop();
    links.forEach((a) =>
      a === current
        ? a.setAttribute("aria-current", "location")
        : a.removeAttribute("aria-current"),
    );
    $("indicator").style.width = (current?.offsetWidth || 0) + "px";
    $("indicator").style.transform =
      "translateX(" + (current?.offsetLeft || 0) + "px)";
    const rect = historyEl.getBoundingClientRect();
    const threshold = innerHeight * 0.77;
    const progress = reduced.matches
      ? 1
      : Math.max(0, Math.min(1, (threshold - rect.top) / rect.height));
    historyEl.style.setProperty("--progress", progress * 100 + "%");
    for (const item of historyEl.querySelectorAll("details")) {
      item.style.setProperty(
        "--dot",
        reduced.matches || item.getBoundingClientRect().top < threshold
          ? "var(--blue)"
          : "#c9d2ea",
      );
    }
  }
  addEventListener("scroll", scrollState, { passive: true, signal });
  addEventListener("resize", scrollState, { signal });
  watch(new ResizeObserver(scrollState), historyEl);
  document.fonts.ready.then(() => {
    if (!signal.aborted) scrollState();
  });
  const notes = document.querySelectorAll("#beyond li");
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          reveal.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.45 },
  );
  observers.push(reveal);
  notes.forEach((note) => {
    reveal.observe(note);
    note.addEventListener(
      "pointerenter",
      () => {
        if (!reduced.matches) {
          note.classList.remove("in-view");
          note.getBoundingClientRect();
          note.classList.add("in-view");
        }
      },
      { signal },
    );
  });

  return () => {
    controller.abort();
    reduced.onchange = null;
    observers.forEach((observer) => observer.disconnect());
    cancelAnimationFrame(frame);
    cancelAnimationFrame(miniFrame);
    color.remove();
    drivers.forEach((car) => car.remove());
    racers.forEach(({ dot, label }) => {
      dot.remove();
      label.remove();
    });
    $("bars").replaceChildren();
    ctx.resetTransform();
  };
}
