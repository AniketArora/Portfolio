"use client";
import { ToolButtons } from "./SiteTools";
import { emailLink } from "../../lib/site";
import { useEffect, useRef, useState } from "react";
import { monogramParts } from "../../lib/brand";

const sections = ["About", "Work", "Lab", "Impact", "Experience", "Beyond"];
export default function Navigation() {
  const taps = useRef(0);
  const nav = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = nav.current!;
    const portfolio = root.closest("main")!;
    const links = Array.from(
      root.querySelectorAll<HTMLAnchorElement>(".section-link"),
    );
    const targets = links.map((link) => portfolio.querySelector(link.hash)!);
    const indicator = root.querySelector<HTMLElement>("#indicator")!;
    const contact = portfolio.querySelector("#contact")!;
    let previous: HTMLAnchorElement | null = null;
    let frame = 0;
    // A clicked link owns the indicator until its smooth scroll settles, so the
    // underline travels once instead of stepping through every section passed.
    let clicked: HTMLAnchorElement | null = null;
    let travel: Animation | null = null;
    let unpin = 0;
    function release() {
      if (!clicked) return;
      clicked = null;
      clearTimeout(unpin);
      schedule();
    }
    function pin(event: MouseEvent) {
      clicked = event.currentTarget as HTMLAnchorElement;
      clearTimeout(unpin);
      unpin = window.setTimeout(release, 1500);
      schedule();
    }
    function place(width: number, left: number) {
      indicator.style.width = width + "px";
      indicator.style.transform = "translateX(" + left + "px)";
    }
    function slide(width: number, left: number) {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Start from wherever the indicator is drawn right now, mid-flight or not.
      const box = indicator.getBoundingClientRect();
      const from = box.left - root.getBoundingClientRect().left;
      travel?.cancel();
      place(width, left);
      if (reduced || !box.width || !width) return;
      travel = indicator.animate(
        [
          {
            transform:
              "translateX(" + from + "px) scaleX(" + box.width / width + ")",
          },
          { transform: "translateX(" + left + "px) scaleX(1)" },
        ],
        { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      );
    }
    function update() {
      frame = 0;
      const threshold = Math.min(innerHeight * 0.4, 240);
      const index =
        targets.filter((el) => el.getBoundingClientRect().top <= threshold)
          .length - 1;
      const atBottom =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      const lastSection = targets[targets.length - 1];
      const anchoredAtEnd =
        atBottom &&
        location.hash === "#" + lastSection.id &&
        lastSection.getBoundingClientRect().top >= 0;
      let current: HTMLAnchorElement | null = links[index] ?? null;
      if (clicked) current = clicked;
      else if (anchoredAtEnd) current = links[links.length - 1];
      else if (atBottom || contact.getBoundingClientRect().top <= threshold)
        current = null;
      const width = current?.offsetWidth ?? 0;
      const left = current?.offsetLeft ?? 0;
      if (current !== previous) {
        if (current && previous && indicator.hasAttribute("data-active"))
          slide(width, left);
        else if (current) {
          travel?.cancel();
          place(width, left);
        }
        indicator.toggleAttribute("data-active", Boolean(current));
        previous = current;
        links.forEach((a) => {
          if (a === current) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      } else if (current && travel?.playState !== "running") {
        place(width, left);
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    window.addEventListener("hashchange", schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scrollend", release);
    for (const type of ["wheel", "touchstart"])
      window.addEventListener(type, release, { passive: true });
    links.forEach((link) => link.addEventListener("click", pin));
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("scrollend", release);
      for (const type of ["wheel", "touchstart"])
        window.removeEventListener(type, release);
      links.forEach((link) => link.removeEventListener("click", pin));
      cancelAnimationFrame(frame);
      clearTimeout(unpin);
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
        onClick={(e) => {
          setExpanded(false);
          if (
            ++taps.current % 3 === 0 &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            e.currentTarget
              .querySelector("svg")
              ?.animate(
                [
                  { rotate: "0deg" },
                  { rotate: "380deg", scale: 1.25 },
                  { rotate: "360deg" },
                ],
                { duration: 650, easing: "ease-out" },
              );
          }
        }}
      >
        <svg viewBox="0 0 54 34" className="c-logo" aria-hidden="true">
          {monogramParts.map((path) => (
            <path key={path} d={path} />
          ))}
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
            {name === "Beyond" ? "Beyond work" : name === "Lab" ? "The Lab" : name}
          </a>
        ))}
        <a href="/resume.pdf" onClick={() => setExpanded(false)}>
          Résumé{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h6" />
          </svg>
        </a>
      </div>
      <div className="nav-actions">
        <ToolButtons />
        <a className="mail" href={emailLink} onClick={() => setExpanded(false)}>
          Get in touch{" "}
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M3 5h18v14H3z" />
            <path className="flap" d="M3 6l9 7 9-7" />
          </svg>
        </a>
      </div>
      <i id="indicator" aria-hidden="true" />
    </nav>
  );
}
