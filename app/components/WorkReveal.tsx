"use client";
import { useEffect } from "react";

// Selected work cards assemble when they scroll into view from below (see
// css/home/showcase.css). A card that leaves through the bottom of the screen
// is re-armed, so scrolling down to it plays the entrance again. Only cards
// that start below the fold are armed: nothing is hidden before this runs.
export default function WorkReveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [
      ...document.querySelectorAll<HTMLElement>(".c-portfolio .work .grid > div"),
    ];
    for (const card of cards) {
      if (card.getBoundingClientRect().top >= innerHeight)
        card.dataset.reveal = "ready";
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const card = entry.target as HTMLElement;
          const bottom = entry.rootBounds?.bottom ?? innerHeight;
          if (entry.intersectionRatio >= 0.2) {
            if (card.dataset.reveal === "ready") card.dataset.reveal = "in";
          } else if (
            !entry.isIntersecting &&
            entry.boundingClientRect.top >= bottom
          ) {
            card.dataset.reveal = "ready";
          }
        }
      },
      { threshold: [0, 0.2] },
    );
    cards.forEach((card) => observer.observe(card));
    return () => {
      observer.disconnect();
      cards.forEach((card) => delete card.dataset.reveal);
    };
  }, []);
  return null;
}
