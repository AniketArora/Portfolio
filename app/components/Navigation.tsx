"use client";
import { useEffect, useRef, useState } from "react";
import { brandBlue } from "../../lib/brand";

const sections = ["About", "Work", "Impact", "Experience", "Beyond"];
export default function Navigation() {
  const nav = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = nav.current!;
    const links = Array.from(
      root.querySelectorAll<HTMLAnchorElement>(".section-link"),
    );
    const targets = links.map((link) =>
      document.getElementById(link.hash.slice(1))!,
    );
    const indicator = root.querySelector<HTMLElement>("#indicator")!;
    const contact = document.getElementById("contact")!;
    let previous: HTMLAnchorElement | null = null;
    let frame = 0;
    function update() {
      frame = 0;
      const threshold = Math.min(innerHeight * 0.4, 240);
      const index =
        targets.filter((el) => el.getBoundingClientRect().top <= threshold)
          .length - 1;
      const end = contact.getBoundingClientRect().top < innerHeight * 0.8;
      const current = end ? null : (links[index] ?? null);
      const width = current?.offsetWidth ?? 0;
      const left = current?.offsetLeft ?? 0;
      if (current !== previous) {
        if (
          previous &&
          current &&
          width &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          indicator.animate(
            [{ scale: "1 1" }, { scale: "1.45 1" }, { scale: "1 1" }],
            { duration: 320 },
          );
        }
        previous = current;
        links.forEach((a) => {
          if (a === current) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }
      indicator.style.width = width + "px";
      indicator.style.transform = "translateX(" + left + "px)";
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    if (!expanded) return;
    function close(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [expanded]);
  return (
    <nav
      ref={nav}
      aria-label="Portfolio"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setExpanded(false);
          menu.current?.focus();
        }
      }}
    >
      <a
        className="brand"
        aria-label="Aniket Arora, back to top"
        href="#content"
        onClick={() => setExpanded(false)}
      >
        <svg viewBox="0 0 54 34" fill={brandBlue} aria-hidden="true">
          <path d="M0 32 16 2h9L9 32z" />
          <path d="M15 32 31 2h9l14 30H44L35 12 24 32zm16 0 5-10 5 10z" />
        </svg>
      </a>
      <button
        className="menu-toggle"
        type="button"
        ref={menu}
        aria-expanded={expanded}
        aria-controls="sections"
        onClick={() => setExpanded(!expanded)}
      >
        Menu
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d={expanded ? "M5 5l14 14M5 19 19 5" : "M3 8h18M3 16h18"} />
        </svg>
      </button>
      <div id="sections" data-expanded={expanded}>
        {sections.map((name) => (
          <a
            key={name}
            className="section-link"
            href={"#" + name.toLowerCase()}
            onClick={() => setExpanded(false)}
          >
            {name === "Beyond" ? "Beyond work" : name}
          </a>
        ))}
        <a href="/resume.pdf" onClick={() => setExpanded(false)}>
          Résumé{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h6" />
          </svg>
        </a>
      </div>
      <a
        className="mail"
        href="mailto:arora.aniket@hotmail.com"
        onClick={() => setExpanded(false)}
      >
        Get in touch{" "}
        <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
          <path d="M3 5h18v14H3z" />
          <path className="flap" d="M3 6l9 7 9-7" />
        </svg>
      </a>
      <i id="indicator" aria-hidden="true" />
    </nav>
  );
}
