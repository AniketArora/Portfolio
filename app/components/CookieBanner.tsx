"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let sessionDismissed = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  listeners.forEach((listener) => listener());
}

function persistedHidden() {
  try {
    return window.localStorage.getItem("cookies") != null;
  } catch {
    return false;
  }
}

function getSnapshot() {
  return sessionDismissed || persistedHidden();
}

const hiddenOnServer = true;

function getServerSnapshot() {
  return hiddenOnServer;
}

export default function CookieBanner() {
  const isHidden = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleConfirm = () => {
    try {
      window.localStorage.setItem("cookies", "true");
    } catch {
      sessionDismissed = true;
    }
    emit();
  };

  return (
    <div className={`c-cookies ${isHidden ? "c-cookies__hidden" : ""}`}>
      <div className="c-cookies__content">
        <h2 className="c-cookies__title">This site uses cookies</h2>
        <p>
          By using my site, you agree to my use of cookies to deliver a better
          site experience.
        </p>
        <button
          type="button"
          className="c-cookies-confirmed o-button-reset"
          onClick={handleConfirm}
        >
          Got it
        </button>
      </div>
    </div>
  );
}
