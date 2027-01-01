"use client";
import { playCue } from "./sound";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type Phase = "idle" | "copied" | "failed";

const failure = "Select the email address to copy it.";

export default function CopyEmail({ email }: { email: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  // The note keeps its text while it fades out; the live region is separate
  // so each copy is announced exactly once without the note flickering.
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    clearTimeout(timer.current);
    flushSync(() => setAnnouncement(""));
    let next: Phase = "copied";
    try {
      await navigator.clipboard.writeText(email);
      playCue("copy");
    } catch {
      next = "failed";
    }
    const message = next === "copied" ? "Copied" : failure;
    setPhase(next);
    setNote(message);
    setAnnouncement(message);
    timer.current = setTimeout(
      () => {
        setPhase("idle");
        setAnnouncement("");
      },
      next === "copied" ? 1600 : 2400,
    );
  }
  return (
    <>
      <button
        className="copy"
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        data-state={phase}
      >
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path className="c-copy__sheets" d="M8 8h12v13H8zM15 4V3H4v13h1" />
          <path className="c-copy__check" pathLength={1} d="M4 13l5 5L20 6" />
        </svg>
        <b className="c-copy__note" aria-hidden="true">
          {note}
        </b>
      </button>
      <span className="sr-only" role="status">
        {announcement}
      </span>
    </>
  );
}
