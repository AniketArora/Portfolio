"use client";

import { useEffect, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import {
  getTheme,
  onThemeChange,
  setTheme,
  watchTheme,
  type Theme,
} from "../../lib/theme";

// The running reveal, the theme it is heading to and its click handler.
// A reveal applies its theme a moment after the click, so a second click
// must toggle from where the first is heading, not from the page.
let reveal: ViewTransition | undefined;
let heading: Theme | undefined;
let retarget: ((click: globalThis.MouseEvent) => void) | undefined;

export default function ThemeToggle() {
  // The icon follows html[data-theme] in css/tools.css, so it is right before
  // hydration too. This state only drives the pressed state and tooltip.
  const theme = useSyncExternalStore(onThemeChange, getTheme, () => "light");
  const dark = theme === "dark";

  useEffect(watchTheme, []);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next = (heading ?? getTheme()) === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !document.startViewTransition) {
      setTheme(next);
      return;
    }
    // Reveal the new theme in a circle that grows from the button.
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    root.style.setProperty("--reveal-x", x + "px");
    root.style.setProperty("--reveal-y", y + "px");
    root.style.setProperty("--reveal-r", radius + "px");
    root.classList.add("is-theming");
    const button = event.currentTarget;
    // While a view transition runs, Chrome sends every click to <html>.
    // Hand the ones that land on the toggle back to it.
    if (retarget) root.removeEventListener("click", retarget);
    const handback = (click: globalThis.MouseEvent) => {
      const { left, right, top, bottom } = button.getBoundingClientRect();
      const { clientX: x, clientY: y } = click;
      if (click.target === root && x >= left && x <= right && y >= top && y <= bottom)
        button.click();
    };
    retarget = handback;
    root.addEventListener("click", handback);
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    reveal = transition;
    heading = next;
    // A click during a reveal skips it and starts a new one, so only the
    // latest reveal may end the theming state.
    transition.finished.finally(() => {
      root.removeEventListener("click", handback);
      if (reveal !== transition) return;
      root.classList.remove("is-theming");
      [reveal, heading, retarget] = [undefined, undefined, undefined];
    });
  }

  return (
    <button
      type="button"
      className="c-theme"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      data-tip={dark ? "Dark theme: on" : "Dark theme: off"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g className="c-theme__sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
        <path
          className="c-theme__moon"
          d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"
        />
      </svg>
    </button>
  );
}
