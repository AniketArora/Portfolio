"use client";
import { useEffect, type RefObject } from "react";

export function usePointerMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const portfolio = root.current!;
    const controller = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    portfolio
      .querySelectorAll<HTMLElement>(
        ".art, nav .mail, nav a[href$='.pdf'], .contact a",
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
            if (el.classList.contains("art")) {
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
    return () => {
      controller.abort();
    };
  }, [root]);
}
