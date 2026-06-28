"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "./theme-toggle";
import { Marquee } from "./marquee";
import { HeaderLive } from "@/components/live/header-live";

// The two prediction games sit at the top; the rest are reference pages.
const NAV = [
  { href: "/", label: "Acasă" },
  { href: "/pronostic", label: "Pronostic", tag: "Eliminatorii" },
  { href: "/clasament", label: "Clasament" },
  { href: "/eliminatorii", label: "Eliminatorii" },
  { href: "/meciuri", label: "Meciuri" },
  { href: "/scor-corect", label: "Scor corect" },
  { href: "/grupe", label: "Grupe" },
  { href: "/premii", label: "Premii" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = NAV.find((n) => n.href !== "/" && isActive(pathname, n.href));

  return (
    <header className="sticky top-0 z-50 border-b border-line-strong bg-bg/92 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center bg-lime text-on-lime clip-notch shadow-hard">
            <span className="font-display text-xl font-black leading-none tabular">26</span>
          </span>
          <span className="leading-none">
            <span className="block font-display text-lg font-black uppercase tracking-tight sm:text-2xl">
              Cupa Mondială <span className="text-lime">2026</span>
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.28em] text-ink-dim">
              × Ciucu · Pronosticuri
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <HeaderLive />
          <ThemeToggle />

          {/* single menu button — used on both desktop and mobile */}
          <button
            type="button"
            aria-label="Meniu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              "flex h-9 items-center gap-2 border border-line-strong px-2.5 transition-colors clip-chip sm:px-3.5",
              open ? "border-lime bg-lime text-on-lime" : "bg-surface hover:border-lime"
            )}
          >
            <span className="flex flex-col gap-[3px]">
              <span className="block h-0.5 w-4 bg-current" />
              <span className="block h-0.5 w-4 bg-current" />
              <span className="block h-0.5 w-4 bg-current" />
            </span>
            <span className="hidden font-display text-base font-bold uppercase tracking-wide sm:inline">
              {active ? active.label : "Meniu"}
            </span>
          </button>
        </div>
      </div>

      {/* dropdown — full-width on mobile, right-aligned card on desktop */}
      {open && (
        <>
          {/* click-away backdrop */}
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/30"
          />
          <nav className="absolute inset-x-0 top-full z-50 border-t border-line bg-bg shadow-hard sm:inset-x-auto sm:right-4 sm:top-[calc(100%+0.4rem)] sm:w-64 sm:border sm:border-line-strong sm:clip-notch">
            {NAV.map((item) => {
              const isOn = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-2 border-b border-line px-5 py-3 font-display text-xl font-bold uppercase tracking-wide transition-colors hover:bg-bg-2 sm:text-lg",
                    isOn ? "text-lime" : "text-ink"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {isOn && <span className="h-1.5 w-1.5 bg-lime" aria-hidden />}
                    {item.label}
                  </span>
                  {item.tag && (
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
                      {item.tag}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </>
      )}

      <Marquee
        items={[
          "Cupa Mondială 2026",
          "Gașca Ciucu",
          "48 de echipe",
          "104 meciuri",
          "15 pronosticatori",
          "Cine prinde 🦁",
          "Bați AI-ul?",
        ]}
      />
    </header>
  );
}
