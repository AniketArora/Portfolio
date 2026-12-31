"use client";

import { useEffect, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { themeColors, themeKey, type Theme } from "../../lib/theme";

const systemDark = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

function current(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function system(): Theme {
  return matchMedia(systemDark).matches ? "dark" : "light";
}

function stored() {
  try {
    const value = localStorage.getItem(themeKey);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

// Point the browser chrome colour at the active theme, not just the system one.
function syncThemeColor(theme: Theme) {
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => (meta.content = themeColors[theme]));
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  syncThemeColor(theme);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "light");
  const dark = theme === "dark";

  useEffect(() => {
    syncThemeColor(current());
    const media = matchMedia(systemDark);
    const follow = () => {
      if (!stored()) apply(system());
    };
    const sync = (event: StorageEvent) => {
      if (event.key === themeKey) apply(stored() ?? system());
    };
    media.addEventListener("change", follow);
    addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", follow);
      removeEventListener("storage", sync);
    };
  }, []);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next: Theme = dark ? "light" : "dark";
    try {
      // Picking the system theme again goes back to following the system.
      if (next === system()) localStorage.removeItem(themeKey);
      else localStorage.setItem(themeKey, next);
    } catch {}

    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !document.startViewTransition) {
      apply(next);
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
    const transition = document.startViewTransition(() => {
      flushSync(() => apply(next));
    });
    transition.finished.finally(() => root.classList.remove("is-theming"));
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
