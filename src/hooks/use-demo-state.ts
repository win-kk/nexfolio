"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

/**
 * Browser-local state for the public Nexfolio demo.
 * Each visitor's edits stay in their own browser and never reach a shared database.
 */
export function useDemoState<T>(key: string, initialValue: T, enabled = true): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (enabled) {
      try {
        const stored = window.localStorage.getItem(key);
        if (stored !== null) setValue(JSON.parse(stored) as T);
      } catch {
        // Ignore unavailable storage or invalid demo data and keep the safe defaults.
      }
    }
    setReady(true);
  }, [key, enabled]);

  useEffect(() => {
    if (!ready || !enabled) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      window.dispatchEvent(new Event("nexfolio-demo-state-change"));
    } catch {
      // Storage may be disabled or full; the current session remains interactive.
    }
  }, [key, ready, value, enabled]);

  useEffect(() => {
    if (!enabled) return;
    function syncFromLocalStorage() {
      try {
        const stored = window.localStorage.getItem(key);
        if (stored === null) return;
        setValue((current) => JSON.stringify(current) === stored ? current : JSON.parse(stored) as T);
      } catch {
        // Ignore unavailable storage or invalid demo data.
      }
    }
    window.addEventListener("nexfolio-demo-state-change", syncFromLocalStorage);
    return () => window.removeEventListener("nexfolio-demo-state-change", syncFromLocalStorage);
  }, [key, enabled]);

  return [value, setValue];
}
