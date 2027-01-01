"use client";
import { useEffect, type RefObject } from "react";

export function usePointerMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const portfolio = root.current!;
    const controller = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    portfolio
      .querySelectorAll<HTMLElement>(
        "nav .mail, nav a[href$='.pdf'], .contact a",
      )
      .forEach((el) => {
        function reset() {
          for (const key of ["--dx", "--dy"])
            el.style.removeProperty(key);
        }
        el.addEventListener(
          "pointermove",
          (e) => {
            if (reduced.matches || e.pointerType !== "mouse") return;
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            el.style.setProperty("--dx", (x - 0.5) * 9 + "px");
            el.style.setProperty("--dy", (y - 0.5) * 7 + "px");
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
