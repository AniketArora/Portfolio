"use client";
import { useEffect } from "react";

export default function Timeline() {
  useEffect(() => {
    const history = document.getElementById("history")!;
    const roles = Array.from(history.querySelectorAll("details"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      const rect = history.getBoundingClientRect();
      const threshold = innerHeight * 0.77;
      const progress = reduced.matches
        ? 1
        : Math.max(0, Math.min(1, (threshold - rect.top) / rect.height));
      const active = roles.map(
        (el) => reduced.matches || el.getBoundingClientRect().top < threshold,
      );
      history.style.setProperty("--progress", progress * 100 + "%");
      roles.forEach((role, i) => role.classList.toggle("reached", active[i]));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observe = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting)
        window.addEventListener("scroll", schedule, { passive: true });
      else window.removeEventListener("scroll", schedule);
      schedule();
    });
    observe.observe(history);
    const resize = new ResizeObserver(schedule);
    resize.observe(history);
    reduced.addEventListener("change", schedule);
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          reveal.unobserve(entry.target);
        }
    });
    const controller = new AbortController();
    document.querySelectorAll("#beyond li").forEach((note) => {
      reveal.observe(note);
      note.addEventListener(
        "pointerenter",
        () => {
          if (!reduced.matches) {
            note.classList.remove("in-view");
            note.getBoundingClientRect();
            note.classList.add("in-view");
          }
        },
        { signal: controller.signal },
      );
    });
    return () => {
      controller.abort();
      observe.disconnect();
      resize.disconnect();
      reveal.disconnect();
      reduced.removeEventListener("change", schedule);
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
