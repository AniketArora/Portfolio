"use client";

import { useState } from "react";

export default function CopyCode({ source }: { source: string }) {
  const [label, setLabel] = useState("Copy code");
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setLabel("Copied");
    } catch {
      setLabel("Select code to copy manually");
    }
    setTimeout(() => setLabel("Copy code"), 2400);
  }
  return (
    <button onClick={copy} aria-live="polite">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {label === "Copied" ? <path d="m4 12 5 5L20 6" /> : <path d="M9 9h12v12H9zM15 6V3H3v12h3" />}
      </svg>
      {label}
    </button>
  );
}
