"use client";

import { experiment } from "../../lib/lab";
import Link from "next/link";
import { projectFields, type ProjectField } from "../../lib/projects";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { playCue, enableSound, soundEnabled } from "./sound";
import ThemeToggle from "./ThemeToggle";

const Tools = createContext({
  enabled: false,
  toggle: () => {},
  open: () => {},
});

export function ToolButtons() {
  const { enabled, toggle, open } = useContext(Tools);
  return (
    <div className="site-tools">
      <ThemeToggle />
      <button
        type="button"
        className="c-sound"
        onClick={toggle}
        aria-pressed={enabled}
        aria-label="Sound effects"
        data-tip={enabled ? "Sound effects: on" : "Sound effects: off"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {[6, 12, 18, 10, 5].map((h, i) => (
            <path key={i} d={`M${2 + i * 5} ${12 - h / 2}v${h}`} />
          ))}
        </svg>
      </button>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Search portfolio"
        aria-keyshortcuts="Control+K Meta+K"
        data-tip="Search (Ctrl or ⌘ K)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
      </button>
    </div>
  );
}

type Item = {
  href: string;
  title: string;
  keywords?: string;
  fields?: ProjectField[];
};
const shortcuts: Item[] = [
  { href: "/#content", title: "Home · Race replay" },
  { href: "/#about", title: "About me" },
  { href: "/#work", title: "Selected work" },
  { href: "/projects", title: "All projects" },
  { href: "/lab", title: "The Lab", keywords: "research notebooks" },
  { href: experiment.path, title: experiment.title, keywords: "lab arXiv Python trends forecasting" },
  { href: "/#impact", title: "Professional impact" },
  { href: "/#experience", title: "Experience and skills" },
  { href: "/#beyond", title: "Beyond work" },
  { href: "/#contact", title: "Get in touch" },
  { href: "/resume.pdf", title: "Résumé", keywords: "resume cv" },
];

function searchPortfolio(projects: Item[], term: string) {
  const field = projectFields.find((name) => name.toLowerCase() === term);
  if (field) return projects.filter((item) => item.fields?.includes(field));

  const titles: Item[] = [];
  const keywords: Item[] = [];
  for (const item of [...shortcuts, ...projects]) {
    const title = item.title.toLowerCase();
    if (title.includes(term)) titles.push(item);
    else if ([title, item.keywords].join(" ").toLowerCase().includes(term))
      keywords.push(item);
  }
  return titles.concat(keywords);
}

export default function SiteTools({
  children,
  projects,
}: {
  children: ReactNode;
  projects: Item[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const term = query.trim().toLowerCase().replace(/\s+/g, " ");
  const results = searchPortfolio(projects, term);

  function open() {
    setIndex(0);
    setQuery("");
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
    dialog.current?.querySelector("ul")?.scrollTo(0, 0);
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const hint = cursor.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const hide = () => {
      hint.hidden = true;
    };
    const sync = () => setEnabled(soundEnabled());
    sync();
    window.addEventListener("storage", sync, { signal });
    window.addEventListener(
      "portfolio-sound",
      (e) => playCue((e as CustomEvent).detail),
      { signal },
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (dialog.current?.open) dialog.current.close();
          else if (!document.querySelector("dialog[open]")) open();
        }
      },
      { signal },
    );
    document.addEventListener(
      "pointerover",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const link = (e.target as Element).closest("nav a, nav button");
        if (link && !link.contains(e.relatedTarget as Node | null))
          playCue("tick");
      },
      { signal },
    );
    document.addEventListener(
      "click",
      (e) => {
        hide();
        const el = e.target as Element;
        if (el.closest("summary")) playCue("tick");
        if (el.closest('a[href^="/projects/"]')) playCue("open");
      },
      { signal },
    );
    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || reduced.matches) return hide();
        const target = e.target as Element;
        const label = target.closest(".copy")
          ? "Copy"
          : target.closest('#play[aria-label="Play replay"]')
            ? "Play"
            : target.closest('#hit, input[type="range"]')
              ? "Drag"
              : target.closest('a[href^="/projects/"]') &&
                  !target.closest(".c-projects__entry, dialog")
                ? "View"
                : "";
        if (!label) return hide();
        if (hint.textContent !== label) hint.textContent = label;
        hint.hidden = false;
        hint.style.transform = `translate(${Math.min(innerWidth - 68, e.clientX + 16)}px,${Math.min(innerHeight - 38, e.clientY + 16)}px)`;
      },
      { signal },
    );
    document.addEventListener("pointerleave", hide, { signal });
    window.addEventListener("scroll", hide, { signal });
    return () => controller.abort();
  }, []);

  return (
    <Tools.Provider
      value={{ enabled, toggle: () => setEnabled(enableSound(!enabled)), open }}
    >
      {children}
      <span className="cursor-hint" hidden aria-hidden="true" ref={cursor} />
      <dialog
        className="palette"
        ref={dialog}
        aria-label="Search portfolio"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div>
          <header>
            <input
              type="search"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls="portfolio-results"
              aria-activedescendant={
                results.length ? "result-" + index : undefined
              }
              aria-label="Search projects and pages"
              placeholder="Search projects, skills or pages"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                dialog.current?.querySelector("ul")?.scrollTo(0, 0);
                setIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") {
                  e.preventDefault();
                  dialog.current?.close();
                  return;
                }
                if (e.key === "Enter")
                  dialog.current
                    ?.querySelector<HTMLAnchorElement>("[aria-selected=true]")
                    ?.click();
                if (
                  !results.length ||
                  !["ArrowUp", "ArrowDown"].includes(e.key)
                )
                  return;
                e.preventDefault();
                const next =
                  (index + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                  results.length;
                setIndex(next);
                dialog.current
                  ?.querySelectorAll("li")
                  [next]?.scrollIntoView({ block: "nearest" });
              }}
            />
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </header>
          <ul
            role="listbox"
            id="portfolio-results"
            aria-label="Portfolio results"
          >
            {results.map(({ title, href }, i) => (
              <li key={href} role="presentation">
                <Link
                  href={href}
                  prefetch={false}
                  role="option"
                  id={"result-" + i}
                  aria-selected={i === index}
                  tabIndex={-1}
                  onClick={() => dialog.current?.close()}
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
          <div
            role="status"
            className={results.length ? "sr-only" : "no-results"}
          >
            {results.length
              ? results.length + " results"
              : "No matches. Try “Python” or “forecasting”."}
          </div>
        </div>
      </dialog>
    </Tools.Provider>
  );
}
