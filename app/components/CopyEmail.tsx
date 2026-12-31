"use client";
import { playCue } from "./sound";
import { useEffect, useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2400);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      playCue("copy");
      setStatus("Copied");
    } catch {
      setStatus("Select the email address to copy it.");
    }
  }
  return (
    <button
      className="copy"
      type="button"
      onClick={copy}
      aria-label="Copy email address"
    >
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={
            status === "Copied"
              ? "M4 13l5 5L20 6"
              : "M8 8h12v13H8zM15 4V3H4v13h1"
          }
        />
      </svg>
      <span role="status">{status}</span>
    </button>
  );
}
