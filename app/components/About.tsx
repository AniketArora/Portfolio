"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { spaPath } from "../../lib/spa-track";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The dot grid behind the portrait: dots lean away from the mouse, and a
// ripple runs out from wherever the photo is lit. The loop only runs while
// a ripple is travelling.
function dotField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  let x = -100,
    y = -100,
    rx = 0,
    ry = 0,
    born = NaN,
    frame = 0;
  function paint(now = NaN) {
    if (Number.isNaN(born)) born = now;
    const age = now - born,
      rippling = age < 900;
    const ring = (age / 900) * 460,
      fade = (1 - age / 900) ** 2;
    ctx.clearRect(0, 0, 320, 374);
    ctx.fillStyle = "#94b2ff";
    for (let i = 4; i < 320; i += 13)
      for (let j = 5; j < 374; j += 13) {
        const dx = i - x,
          dy = j - y;
        const push = Math.max(0, 1 - Math.hypot(dx, dy) / 70) ** 2 * 2;
        let px = i + dx * push,
          py = j + dy * push;
        if (rippling) {
          const ex = i - rx,
            ey = j - ry,
            d = Math.hypot(ex, ey) || 1;
          const wave = Math.exp(-(((d - ring) / 22) ** 2)) * 7 * fade;
          px += (ex / d) * wave;
          py += (ey / d) * wave;
        }
        ctx.beginPath();
        ctx.arc(px, py, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    frame = rippling ? requestAnimationFrame(paint) : 0;
    if (!rippling) born = NaN;
  }
  paint();
  return {
    lean(toX: number, toY: number) {
      [x, y] = [toX, toY];
      if (!frame) paint();
    },
    ripple(fromX: number, fromY: number) {
      if (reduced()) return;
      [rx, ry, born] = [fromX, fromY, NaN];
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

// The colour photo is revealed by a circle that grows from where the
// pointer comes in and shrinks towards where it leaves. Fine pointers light
// it on hover (in CSS, so it works before hydration); touch lights it once
// on arrival and a tap toggles it.
export function Portrait({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const dots = useRef<ReturnType<typeof dotField>>(null);

  // Sets the circle's centre and reach (in the colour photo's box) and
  // returns the point in the canvas's 320x374 space.
  function place(el: HTMLElement, clientX: number, clientY: number) {
    const photo = el.querySelector("img + img")!.getBoundingClientRect(),
      rect = el.getBoundingClientRect();
    const x = clientX - photo.left,
      y = clientY - photo.top;
    el.style.setProperty("--at-x", x + "px");
    el.style.setProperty("--at-y", y + "px");
    // Just reaching the farthest corner, so the whole transition is seen.
    const reach = Math.hypot(
      Math.max(x, photo.width - x),
      Math.max(y, photo.height - y),
    );
    el.style.setProperty("--reach", Math.ceil(reach) + "px");
    return [
      ((clientX - rect.left) / rect.width) * 320,
      ((clientY - rect.top) / rect.height) * 374,
    ] as const;
  }

  useEffect(() => {
    const el = root.current!;
    if (
      matchMedia("(hover: hover) and (pointer: fine)").matches ||
      reduced() ||
      el.getBoundingClientRect().top < innerHeight * 0.65
    )
      return;
    el.dataset.lit = "false";
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        el.dataset.lit = "true";
        dots.current?.ripple(160, 142);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <div
      id="portrait"
      ref={root}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        dots.current?.ripple(
          ...place(event.currentTarget, event.clientX, event.clientY),
        );
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || reduced()) return;
        const rect = event.currentTarget.getBoundingClientRect();
        dots.current?.lean(
          ((event.clientX - rect.left) / rect.width) * 320,
          ((event.clientY - rect.top) / rect.height) * 374,
        );
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse")
          place(event.currentTarget, event.clientX, event.clientY);
        dots.current?.lean(-100, -100);
      }}
      onClick={(event) => {
        const el = event.currentTarget;
        if (matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        const at = place(el, event.clientX, event.clientY);
        const lit = el.dataset.lit === "false";
        el.dataset.lit = String(lit);
        if (lit) dots.current?.ripple(...at);
      }}
    >
      <canvas
        width="320"
        height="374"
        ref={(el) => {
          const field = dotField(el!);
          dots.current = field;
          return () => {
            field.stop();
            dots.current = null;
          };
        }}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

export function Keyword({ race = false }: { race?: boolean }) {
  const [active, setActive] = useState(false);
  return (
    <button
      className="keyword"
      type="button"
      aria-expanded={active}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setActive(true);
      }}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onClick={() => setActive(true)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActive(false);
      }}
    >
      {race ? "Formula 1" : "financial forecasting"}
      {active && (
        <span role="tooltip">
          <svg
            viewBox={race ? "50 30 600 430" : "0 0 170 60"}
            aria-hidden="true"
          >
            <path
              pathLength="1"
              strokeWidth={race ? 13 : 3}
              d={race ? spaPath : "M2 54 21 38 38 44 59 24 78 35 92 20 110 26"}
            />
            {!race && (
              <path
                strokeDasharray="4 4"
                strokeWidth="3"
                d="M110 26 128 15 144 19 168 5"
              />
            )}
          </svg>
          {race ? "Spa-Francorchamps" : "Illustrative forecast"}
        </span>
      )}
    </button>
  );
}
