"use client";
import { useEffect, type RefObject } from "react";

export function useTimeline(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const portfolio = root.current!;
    const history = portfolio.querySelector<HTMLElement>("#history")!;
    const roles = Array.from(history.querySelectorAll("details"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const buttons = Array.from(
      portfolio.querySelectorAll<HTMLButtonElement>(".skills button"),
    );
    const groups = buttons.map((button) => {
      const ids = button.getAttribute("aria-controls")!.split(" ");
      return { button, matches: roles.filter((role) => ids.includes(role.id)) };
    });
    const controller = new AbortController();
    const { signal } = controller;
    groups.forEach(({ button, matches }) =>
      button.addEventListener(
        "click",
        () => {
          const collapse =
            matches.every((role) => role.open) &&
            roles.every((role) => !role.open || matches.includes(role));
          roles.forEach((role) => {
            role.open = !collapse && matches.includes(role);
          });
          if (!collapse) matches[0].scrollIntoView({ block: "nearest" });
        },
        { signal },
      ),
    );
    roles.forEach((role) =>
      role.addEventListener("toggle", schedule, { signal }),
    );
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
      const current = roles.findIndex((role) => role.open);
      const focus =
        current >= 0 ? current : reduced.matches ? 0 : active.lastIndexOf(true);
      groups.forEach(({ button, matches }) => {
        const selected = roles.every(
          (role) => role.open === matches.includes(role),
        );
        button.setAttribute("aria-pressed", String(selected));
      });
      roles.forEach((role, i) => role.classList.toggle("current", i === focus));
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
    portfolio.querySelectorAll("#beyond li").forEach((note) => {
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
  }, [root]);
}
