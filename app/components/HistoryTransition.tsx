"use client";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

type Traversal = Event & {
  navigationType: string;
  destination: { url: string; sameDocument: boolean };
};

function projectParts() {
  return document.querySelectorAll<HTMLElement>(
    ".c-projects__hero h1, .c-projects__hero .c-preview, .c-portfolio .art, .c-portfolio .grid h3",
  );
}

export default function HistoryTransition() {
  const pathname = usePathname();
  const previous = useRef(new Map<string, DOMRect>());

  useLayoutEffect(() => {
    const navigation = (window as Window & { navigation?: EventTarget })
      .navigation;
    if (!navigation) return;
    const rects = previous.current;

    // Next restores history before popstate. Measure on traverse, before the old page disappears.
    function capture(event: Event) {
      const { navigationType, destination } = event as Traversal;
      if (
        navigationType !== "traverse" ||
        !destination.sameDocument ||
        new URL(destination.url).pathname === pathname ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const root = document.documentElement;
      const behavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        root.style.scrollBehavior = behavior;
      }));
      rects.clear();
      projectParts().forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight)
          rects.set(getComputedStyle(el).viewTransitionName, rect);
      });
    }
    navigation.addEventListener("navigate", capture, true);
    function animateReturn() {
      if (!rects.size) return;
      projectParts().forEach((el) => {
        const from = rects.get(getComputedStyle(el).viewTransitionName);
        const to = el.getBoundingClientRect();
        if (!from || !to.width || !to.height) return;
        el.animate(
          [
            {
              transformOrigin: "0 0",
              transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${from.width / to.width},${from.height / to.height})`,
            },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
      });
      rects.clear();
    }
    // Browser scroll restoration settles after the first frame of the new route.
    let frame = requestAnimationFrame(() => {
      if (rects.size) frame = requestAnimationFrame(animateReturn);
    });
    return () => {
      cancelAnimationFrame(frame);
      navigation.removeEventListener("navigate", capture, true);
    };
  }, [pathname]);
  return null;
}
