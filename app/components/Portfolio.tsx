"use client";
import { useRef, type ReactNode } from "react";
import { usePointerMotion } from "./PointerMotion";
import { useTimeline } from "./Timeline";

export default function Portfolio({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  usePointerMotion(root);
  useTimeline(root);
  return (
    <main className="c-portfolio" ref={root}>
      {children}
    </main>
  );
}
