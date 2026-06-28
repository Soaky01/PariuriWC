import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line-strong bg-bg-2">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-2xl font-black uppercase tracking-tight">
            Cupa Mondială 2026 <span className="text-lime">× Ciucu</span>
          </p>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
            Liga de pronosticuri · Mondial 2026
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-1 font-display text-lg font-bold uppercase">
          <Link href="/clasament" className="text-ink-dim hover:text-lime">
            Clasament
          </Link>
          <Link href="/meciuri" className="text-ink-dim hover:text-lime">
            Meciuri
          </Link>
          <Link href="/scor-corect" className="text-ink-dim hover:text-lime">
            Scor corect
          </Link>
          <Link href="/grupe" className="text-ink-dim hover:text-lime">
            Grupe
          </Link>
          <Link href="/premii" className="text-ink-dim hover:text-lime">
            Premii
          </Link>
        </nav>
      </div>
      <div className="perf-x h-3.5 w-full opacity-40" />
    </footer>
  );
}
