"use client";
import { useEffect } from "react";

// Selected work cards assemble when they scroll into view from below (see
// css/home/showcase.css). A card that leaves through the bottom of the screen
// is re-armed, so scrolling down to it plays the entrance again. Only cards
// wholly below the screen are armed, and any visible edge plays the entrance,
// so a card on screen is never hidden.
export default function WorkReveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [
      ...document.querySelectorAll<HTMLElement>(".c-portfolio .work .grid > div"),
    ];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const card = entry.target as HTMLElement;
        const bottom = entry.rootBounds?.bottom ?? innerHeight;
        if (entry.isIntersecting) {
          if (card.dataset.reveal === "ready") card.dataset.reveal = "in";
        } else if (entry.boundingClientRect.top >= bottom) {
          card.dataset.reveal = "ready";
        }
      }
    });
    // Back navigation restores the scroll position after the first frame of
    // the new route (see HistoryTransition), so measure after it settles.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        cards.forEach((card) => observer.observe(card)),
      );
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      cards.forEach((card) => delete card.dataset.reveal);
    };
  }, []);
  return null;
}
