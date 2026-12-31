"use client";
import { useEffect } from "react";

export default function PointerMotion() {
  useEffect(() => {
    const controller = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = document.getElementById("portrait")!;
    const reveal = portrait
      .querySelector("img")!
      .cloneNode() as HTMLImageElement;
    reveal.alt = "";
    portrait.querySelector("img")!.after(reveal);
    document
      .querySelectorAll<HTMLElement>(
        ".c-portfolio :is(.art,#portrait,nav .mail,nav a[href$='.pdf'],.contact a)",
      )
      .forEach((el) => {
        function reset() {
          for (const key of ["--x", "--y", "--rx", "--ry", "--dx", "--dy"])
            el.style.removeProperty(key);
        }
        el.addEventListener(
          "pointermove",
          (e) => {
            if (reduced.matches || e.pointerType !== "mouse") return;
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            if (el === portrait) {
              el.style.setProperty("--x", x * 100 + "%");
              el.style.setProperty("--y", y * 100 + "%");
            } else if (el.classList.contains("art")) {
              el.style.setProperty("--rx", (0.5 - y) * 10 + "deg");
              el.style.setProperty("--ry", (x - 0.5) * 10 + "deg");
            } else {
              el.style.setProperty("--dx", (x - 0.5) * 9 + "px");
              el.style.setProperty("--dy", (y - 0.5) * 7 + "px");
            }
          },
          { signal: controller.signal },
        );
        el.addEventListener("pointerleave", reset, {
          signal: controller.signal,
        });
      });
    portrait.addEventListener(
      "click",
      () =>
        portrait.setAttribute(
          "aria-pressed",
          String(portrait.getAttribute("aria-pressed") !== "true"),
        ),
      { signal: controller.signal },
    );
    return () => {
      controller.abort();
      reveal.remove();
    };
  }, []);
  return null;
}
