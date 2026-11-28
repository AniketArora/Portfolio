"use client";

import { useSyncExternalStore } from "react";

export type Consent = "accepted" | "declined" | "unknown";

const listeners = new Set<() => void>();
let sessionChoice: Consent | null = null;
const unknownOnServer: Consent = "unknown";

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  listeners.forEach((listener) => listener());
}

function readStored(): Consent {
  try {
    const value = window.localStorage.getItem("cookies");
    if (value === "accepted" || value === "true") {
      return "accepted";
    }
    if (value === "declined") {
      return "declined";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

function getSnapshot(): Consent {
  return sessionChoice ?? readStored();
}

function getServerSnapshot(): Consent {
  return unknownOnServer;
}

export function useConsent() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setConsent(choice: Exclude<Consent, "unknown">) {
  sessionChoice = choice;
  try {
    window.localStorage.setItem("cookies", choice);
  } catch {
    sessionChoice = choice;
  }
  emit();
}
