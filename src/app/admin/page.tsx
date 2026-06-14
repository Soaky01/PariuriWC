import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseEnabled } from "@/lib/supabase/env";
import { getMatches } from "@/lib/dal/data";
import { setManualScore, clearResult, signOut } from "@/lib/actions/admin";
import { SyncButton } from "@/components/admin/sync-button";
import { formatDay, formatTime } from "@/lib/utils/format";
import { autoScoresEnabled } from "@/lib/providers/scores";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!supabaseEnabled) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-5xl font-black uppercase">Admin</h1>
        <p className="mt-4 border border-line-strong bg-surface p-4 font-sans text-ink-dim">
          Supabase nu este configurat. Adaugă cheile în <code>.env.local</code>,
          rulează <code>supabase/schema.sql</code> și apoi <code>npm run seed</code>.
        </p>
      </div>
    );
  }

  const sb = await createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");

  const matches = await getMatches();
  const apiReady = autoScoresEnabled();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-strong pb-5">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
            Panou de control
          </p>
          <h1 className="font-display text-5xl font-black uppercase leading-[0.9] tracking-tight">
            Admin
          </h1>
        </div>
        <form action={signOut}>
          <button className="border border-line-strong px-4 py-2 font-display text-base font-bold uppercase tracking-wide text-ink-dim hover:border-red hover:text-red clip-chip">
            Ieși
          </button>
        </form>
      </div>

      <div className="mt-6 border border-line-strong bg-surface p-5 clip-notch">
        <p className="mb-3 font-mono text-sm text-ink-dim">
          {apiReady
            ? "Scoruri automate de la ESPN. Sincronizarea le trage acum; cele setate manual nu se suprascriu."
            : "Scoruri automate dezactivate — setează scorurile manual mai jos."}
        </p>
        {apiReady && <SyncButton />}
      </div>

      <div className="mt-8 space-y-2">
        {matches.map((m) => (
          <div
            key={m.id}
            className="flex flex-col gap-3 border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                {formatDay(m.kickoff_at)} · {formatTime(m.kickoff_at)} ·{" "}
                {m.result_source ? (
                  <span className={m.result_source === "manual" ? "text-amber" : "text-lime"}>
                    {m.result_source}
                  </span>
                ) : (
                  m.status
                )}
              </p>
              <p className="font-display text-lg font-bold uppercase tracking-tight">
                {m.home} – {m.away}
              </p>
            </div>

            <form action={setManualScore} className="flex items-center gap-2">
              <input type="hidden" name="matchId" value={m.id} />
              <input
                type="number"
                name="home_goals"
                min={0}
                defaultValue={m.home_goals ?? ""}
                className="w-12 border border-line-strong bg-bg px-2 py-1.5 text-center font-mono tabular text-ink outline-none focus:border-lime"
              />
              <span className="font-mono text-ink-faint">:</span>
              <input
                type="number"
                name="away_goals"
                min={0}
                defaultValue={m.away_goals ?? ""}
                className="w-12 border border-line-strong bg-bg px-2 py-1.5 text-center font-mono tabular text-ink outline-none focus:border-lime"
              />
              <select
                name="status"
                defaultValue={m.status}
                className="border border-line-strong bg-bg px-2 py-1.5 font-mono text-xs uppercase text-ink outline-none focus:border-lime"
              >
                <option value="finished">Final</option>
                <option value="live">Live</option>
                <option value="scheduled">Programat</option>
              </select>
              <button className="bg-lime px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wide text-on-lime clip-chip">
                Salvează
              </button>
            </form>

            <form action={clearResult}>
              <input type="hidden" name="matchId" value={m.id} />
              <button className="border border-line-strong px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint hover:border-red hover:text-red">
                Reset
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
