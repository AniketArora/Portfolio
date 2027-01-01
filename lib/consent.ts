"use client";

import { useSyncExternalStore } from "react";

export const GA_ID = "G-Y6R2ZEYDZ9";
type Choice = "accepted" | "declined";
type Consent = Choice | "unknown" | "blocked";

let sessionChoice: Choice | undefined;
const listeners = new Set<() => void>();

function getSnapshot(): Consent {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const legacy = window as Window & { doNotTrack?: string };
  if (browser.globalPrivacyControl ||
      [browser.doNotTrack, legacy.doNotTrack, browser.msDoNotTrack].some(
        (signal) => signal === "1" || signal === "yes"
      )) {
    return "blocked";
  }
  if (sessionChoice) {
    return sessionChoice;
  }
  try {
    const value = localStorage.getItem("cookies");
    if (value === "accepted" || value === "true") {
      return "accepted";
    }
    return value === "declined" ? "declined" : "unknown";
  } catch {
    return "unknown";
  }
}

function stopAnalytics() {
  Object.assign(window, { [`ga-disable-${GA_ID}`]: true });
  try {
    for (const name of ["_ga", `_ga_${GA_ID.slice(2)}`]) {
      const expired = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
      document.cookie = expired;
      document.cookie = `${expired}; Domain=aniketarora.be`;
    }
  } catch {
    // Browsers that block storage can also deny cookie access.
  }
  // Unmounting the components leaves third-party event listeners running.
  window.location.reload();
}

function syncConsent(event: StorageEvent | PageTransitionEvent) {
  if ("key" in event && event.key !== null && event.key !== "cookies") {
    return;
  }
  if ("key" in event) {
    sessionChoice = undefined;
  }
  if (getSnapshot() !== "accepted" && document.getElementById("gtag-init")) {
    stopAnalytics();
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", syncConsent);
  window.addEventListener("pageshow", syncConsent);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("storage", syncConsent);
      window.removeEventListener("pageshow", syncConsent);
    }
  };
}

export function useConsent() {
  return useSyncExternalStore(subscribe, getSnapshot, (): Consent => "unknown");
}

export function setConsent(choice: Choice) {
  const previous = getSnapshot();
  sessionChoice = choice;
  try {
    localStorage.setItem("cookies", choice);
    sessionChoice = undefined;
  } catch {
    // Keep the choice in memory when persistent storage is unavailable.
  }
  if (choice === "declined" && previous === "accepted") {
    stopAnalytics();
  }
  listeners.forEach((listener) => listener());
}
