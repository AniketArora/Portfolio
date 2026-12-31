import { brandBlue } from "./brand";

export type Theme = "light" | "dark";

export const themeKey = "theme";
export const themeColors: Record<Theme, string> = {
  light: brandBlue,
  dark: "#0b1120",
};

// Runs in <head> before first paint so the page never flashes the wrong theme.
export const themeScript = `(function(){try{var t=localStorage.getItem("${themeKey}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;
