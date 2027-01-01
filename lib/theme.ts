import { brandBlue } from "./brand";

// The one owner of the active theme. Everything that depends on it reads
// getTheme() and re-renders from onThemeChange(); eslint.config.mjs rejects
// direct data-theme access anywhere else.
export type Theme = "light" | "dark";

const key = "theme";
const systemDark = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

export const themeColors: Record<Theme, string> = {
  light: brandBlue,
  dark: "#0b1120",
};

// Runs in <head> before first paint so the page never flashes the wrong theme.
export const themeScript = `(function(){try{var t=localStorage.getItem("${key}");if(t!=="light"&&t!=="dark")t=matchMedia("${systemDark}").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function systemTheme(): Theme {
  return matchMedia(systemDark).matches ? "dark" : "light";
}

function storedTheme() {
  try {
    const value = localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

// The theme-color metas in app/layout.tsx follow the active theme, not just
// the system one.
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

export function onThemeChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Picking the system theme again goes back to following the system.
export function setTheme(theme: Theme) {
  try {
    if (theme === systemTheme()) localStorage.removeItem(key);
    else localStorage.setItem(key, theme);
  } catch {}
  apply(theme);
}

// Follow the system setting while nothing is stored, and other tabs' choices.
export function watchTheme() {
  syncThemeColor(getTheme());
  const media = matchMedia(systemDark);
  const follow = () => {
    if (!storedTheme()) apply(systemTheme());
  };
  const sync = (event: StorageEvent) => {
    if (event.key === key) apply(storedTheme() ?? systemTheme());
  };
  media.addEventListener("change", follow);
  addEventListener("storage", sync);
  return () => {
    media.removeEventListener("change", follow);
    removeEventListener("storage", sync);
  };
}
