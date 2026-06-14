"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "./theme-toggle";
import { Marquee } from "./marquee";

const NAV = [
  { href: "/", label: "Acasă" },
  { href: "/clasament", label: "Clasament" },
  { href: "/meciuri", label: "Meciuri" },
];

export function SiteHeader() {
  const pathname = usePathname();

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
          <nav className="flex items-center">
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-2.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors sm:px-3.5 sm:text-lg",
                    active ? "text-lime" : "text-ink-dim hover:text-ink"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-2.5 -bottom-px h-0.5 bg-lime sm:inset-x-3.5" />
                  )}
                </Link>
              );
            })}
          </nav>
          <ThemeToggle className="ml-1 hidden sm:block" />
        </div>
      </div>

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
