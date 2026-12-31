"use client";
import { useRef, useState, type ReactNode } from "react";
import { spaPath } from "../../lib/spa-track";

export function Portrait({ children }: { children: ReactNode }) {
  const [cut, setCut] = useState(60);
  const canvas = useRef<HTMLCanvasElement>(null);
  function paint(x = -100, y = -100) {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 320, 374);
    ctx.fillStyle = "#94b2ff";
    for (let i = 4; i < 320; i += 13)
      for (let j = 5; j < 374; j += 13) {
        const dx = i - x,
          dy = j - y;
        const push = Math.max(0, 1 - Math.hypot(dx, dy) / 70) ** 2 * 2;
        ctx.beginPath();
        ctx.arc(i + dx * push, j + dy * push, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
  }
  return (
    <div
      id="portrait"
      style={{ "--cut": cut + "%" } as React.CSSProperties}
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const el = event.currentTarget,
          rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width,
          y = (event.clientY - rect.top) / rect.height;
        el.style.transform = `perspective(850px) rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 10}deg)`;
        paint(x * 320, y * 374);
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.transform = "";
        paint();
      }}
    >
      <canvas
        width="320"
        height="374"
        ref={(el) => {
          canvas.current = el;
          paint();
        }}
        aria-hidden="true"
      />
      {children}
      <input
        aria-label="Portrait color reveal"
        type="range"
        min="0"
        max="100"
        value={cut}
        aria-valuetext={cut + "% color"}
        onChange={(event) => setCut(event.target.valueAsNumber)}
      />
      <span aria-hidden="true">↔</span>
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
