"use client";

import { useEffect, useRef, useState } from "react";

export default function NavToggle() {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const nav = document.getElementById("site-menu");
    if (!nav) {
      return;
    }
    nav.classList.toggle("is-open", open);
    if (!open) {
      return;
    }
    const first = nav.querySelector<HTMLElement>("a");
    first?.focus();
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("a")) {
        setOpen(false);
      }
    };
    nav.addEventListener("click", onClick);
    return () => {
      nav.removeEventListener("click", onClick);
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !openRef.current) {
        return;
      }
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      className="c-nav__toggle"
      aria-expanded={open}
      aria-controls="site-menu"
      onClick={() => setOpen((value) => !value)}
    >
      {open ? "Close" : "Menu"}
    </button>
  );
}
