"use client";

import { useSyncExternalStore } from "react";

export type Consent = "accept" | "reject" | "unknown";

const listeners = new Set<() => void>();
let sessionChoice: Consent | null = null;
let forceOpen = false;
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
    const value = window.localStorage.getItem("consent");
    if (value === "accept" || value === "reject") {
      return value;
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

function getSnapshot(): Consent {
  if (forceOpen) {
    return "unknown";
  }
  return sessionChoice ?? readStored();
}

function getServerSnapshot(): Consent {
  return unknownOnServer;
}

export function useConsent() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setConsent(choice: Exclude<Consent, "unknown">) {
  forceOpen = false;
  sessionChoice = choice;
  try {
    window.localStorage.setItem("consent", choice);
  } catch {
    return;
  }
  emit();
}

export function reopenConsent() {
  forceOpen = true;
  emit();
}
