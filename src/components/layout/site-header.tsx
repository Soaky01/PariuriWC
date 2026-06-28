"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "./theme-toggle";
import { Marquee } from "./marquee";
import { HeaderLive } from "@/components/live/header-live";

const NAV = [
  { href: "/", label: "Acasă" },
  { href: "/clasament", label: "Clasament" },
  { href: "/meciuri", label: "Meciuri" },
  { href: "/scor-corect", label: "Scor corect" },
  { href: "/grupe", label: "Grupe" },
  { href: "/eliminatorii", label: "Eliminatorii" },
  { href: "/premii", label: "Premii" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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

        <div className="flex items-center gap-1 sm:gap-2">
          <HeaderLive />

          <nav className="hidden items-center sm:flex">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-2.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors lg:px-3.5 lg:text-lg",
                    active ? "text-lime" : "text-ink-dim hover:text-ink"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-2.5 -bottom-px h-0.5 bg-lime lg:inset-x-3.5" />
                  )}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle className="ml-1 hidden sm:block" />

          {/* mobile menu button */}
          <button
            type="button"
            aria-label="Meniu"
            onClick={() => setOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center border border-line-strong bg-surface clip-chip sm:hidden"
          >
            <span className="flex flex-col gap-[3px]">
              <span className="block h-0.5 w-4 bg-ink" />
              <span className="block h-0.5 w-4 bg-ink" />
              <span className="block h-0.5 w-4 bg-ink" />
            </span>
          </button>
        </div>
      </div>

      {/* mobile dropdown */}
      {open && (
        <nav className="border-t border-line bg-bg sm:hidden">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block border-b border-line px-5 py-3 font-display text-xl font-bold uppercase tracking-wide",
                  active ? "text-lime" : "text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="flex items-center justify-between px-5 py-3">
            <span className="font-mono text-xs uppercase tracking-wider text-ink-dim">
              Temă
            </span>
            <ThemeToggle />
          </div>
        </nav>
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
