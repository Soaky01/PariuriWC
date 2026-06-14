"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/cn";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

export function ThemeToggle({ className }: { className?: string }) {
  const light = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("light"),
    () => false
  );

  function toggle() {
    const next = !light;
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("lf-theme", next ? "light" : "dark");
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Schimbă tema"
      className={cn(
        "group relative h-8 w-14 border border-line-strong bg-surface clip-chip",
        "transition-colors hover:border-lime",
        className
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 h-5 w-5 -translate-y-1/2 bg-lime transition-all duration-200",
          light ? "left-[calc(100%-1.4rem)]" : "left-1"
        )}
      />
      <span className="sr-only">{light ? "Zi" : "Noapte"}</span>
    </button>
  );
}
