"use client";

import { useCallback, useSyncExternalStore } from "react";

// Same-tab writes don't fire the native "storage" event, so we broadcast our own.
const EVENT = "lf-stored-value";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

/**
 * A localStorage-backed string value that re-renders on change (this tab and
 * across tabs). Uses useSyncExternalStore so there's no hydration mismatch and
 * no setState-in-effect — matching the project's theme-toggle pattern.
 */
export function useStoredValue(
  key: string,
  fallback = ""
): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    () => fallback
  );

  const setValue = useCallback(
    (next: string) => {
      try {
        localStorage.setItem(key, next);
      } catch {}
      window.dispatchEvent(new Event(EVENT));
    },
    [key]
  );

  return [value, setValue];
}
