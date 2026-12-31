"use client";
import { spaPath } from "../../lib/spa-track";
import { useEffect, useRef } from "react";

const drivers = [
  ["VER", "#86afff"],
  ["LEC", "#ff6361"],
  ["NOR", "#ff842b"],
];

export default function RacePreview() {
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = preview.current!;
    const link = root.closest("a")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const points = root.querySelectorAll("circle");
    const circuit = root.querySelector("path")!;
    const length = circuit.getTotalLength();
    const ranks = root.querySelectorAll("b");
    let frame = 0;
    function draw(t: number) {
      points.forEach((point, i) => {
        const lead = Math.cos(2 * Math.PI * t);
        const offset = i === 2 ? -0.32 : (i === 0 ? lead : -lead) * 0.08;
        const p = circuit.getPointAtLength(((t + 1.52 + offset) % 1) * length);
        const rank = i === 2 || lead >= 0 ? i : 1 - i;
        const transform = "translateY(" + rank * 100 + "%)";
        if (ranks[i].style.transform !== transform)
          ranks[i].style.transform = transform;
        point.setAttribute("cx", String(p.x));
        point.setAttribute("cy", String(p.y));
      });
    }
    function start() {
      cancelAnimationFrame(frame);
      if (reduced.matches) return;
      const begin = performance.now();
      function tick(now: number) {
        const t = Math.min((now - begin) / 4800, 1);
        draw(t);
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    draw(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) start();
        else cancelAnimationFrame(frame);
      },
      { threshold: 0.35 },
    );
    observer.observe(root);
    link.addEventListener("pointerenter", start);
    link.addEventListener("focus", start);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      link.removeEventListener("pointerenter", start);
      link.removeEventListener("focus", start);
    };
  }, []);
  return (
    <div ref={preview} className="mini" aria-hidden="true">
      <svg viewBox="50 45 610 410">
        <path
          stroke="#90abff"
          strokeWidth="16"
          strokeLinejoin="round"
          fill="none"
          d={spaPath}
        />
        {drivers.map(([name, color]) => (
          <circle key={name} fill={color} r="25" />
        ))}
      </svg>
      <div id="order">
        {drivers.map(([name, color], i) => (
          <b key={name} style={{ color, transform: `translateY(${i * 100}%)` }}>
            {name}
          </b>
        ))}
      </div>
    </div>
  );
}
