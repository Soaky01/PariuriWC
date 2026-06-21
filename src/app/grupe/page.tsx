import type { Metadata } from "next";
import Link from "next/link";
import { fetchGroups } from "@/lib/providers/espn-groups";
import { teamSlug, teamNameFromSlug } from "@/lib/utils/teams";
import { Flag } from "@/components/ui/flag";
import { cn } from "@/lib/utils/cn";

export const revalidate = 300;
export const metadata: Metadata = { title: "Grupe — CM 2026 × Ciucu" };

export default async function GrupePage() {
  const groups = await fetchGroups({ revalidate: 300 });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Clasamentele reale
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Grupe
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          Primele 2 (+ cele mai bune locuri 3) merg mai departe
        </p>
      </header>

      {groups.length === 0 ? (
        <p className="mt-10 font-mono text-sm text-ink-faint">
          Clasamentele pe grupe nu sunt disponibile momentan.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <div key={g.name} className="border border-line-strong bg-surface clip-notch">
              <p className="border-b border-line bg-bg-2 px-4 py-2 font-display text-lg font-black uppercase tracking-tight">
                {g.name}
              </p>
              <div className="px-2 py-1.5">
                <div className="grid grid-cols-[1.2rem_1fr_1.6rem_1.8rem_1.6rem] gap-1 px-2 pb-1 font-mono text-[9px] uppercase tracking-wider text-ink-faint">
                  <span>#</span>
                  <span>Echipă</span>
                  <span className="text-center">MJ</span>
                  <span className="text-center">±</span>
                  <span className="text-center">P</span>
                </div>
                {g.teams.map((t, i) => (
                  <div
                    key={t.name}
                    className={cn(
                      "grid grid-cols-[1.2rem_1fr_1.6rem_1.8rem_1.6rem] items-center gap-1 border-t border-line px-2 py-1.5",
                      i < 2 && "bg-lime/[0.05]"
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-xs font-bold tabular",
                        i < 2 ? "text-lime" : "text-ink-faint"
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Flag name={t.name} size="xs" />
                      {teamNameFromSlug(teamSlug(t.name)) ? (
                        <Link
                          href={`/echipa/${teamSlug(t.name)}`}
                          className="truncate font-display text-sm font-bold uppercase tracking-tight transition-colors hover:text-lime"
                        >
                          {t.name}
                        </Link>
                      ) : (
                        <span className="truncate font-display text-sm font-bold uppercase tracking-tight">
                          {t.name}
                        </span>
                      )}
                    </span>
                    <span className="text-center font-mono text-xs tabular text-ink-dim">
                      {t.played}
                    </span>
                    <span className="text-center font-mono text-xs tabular text-ink-dim">
                      {t.gd > 0 ? `+${t.gd}` : t.gd}
                    </span>
                    <span className="text-center font-mono text-sm font-bold tabular">
                      {t.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
