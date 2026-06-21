import type { Match } from "@/lib/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchFixtures } from "./scores";
import { findFixture, outcomeFromGoals } from "./overlay";

export interface SyncResult {
  ok: boolean;
  message: string;
  fetched?: number;
  matched?: number;
  updated?: number;
  skippedManual?: number;
  unmatched?: string[];
}

/**
 * Pull fixtures from the API into Supabase. Never touches a match whose result
 * was set manually by the admin. Requires Supabase (this is the persisted path);
 * the read-time overlay in the DAL covers the no-database case.
 */
export async function syncResults(): Promise<SyncResult> {
  let sb;
  try {
    sb = createAdminClient();
  } catch {
    return { ok: false, message: "Supabase nu este configurat (lipsesc cheile service-role)." };
  }

  const { data: matches, error } = await sb.from("matches").select("*");
  if (error || !matches) {
    return { ok: false, message: `Eroare la citirea meciurilor: ${error?.message}` };
  }

  const { fixtures, error: apiError } = await fetchFixtures();
  if (apiError) {
    return {
      ok: false,
      message:
        apiError === "disabled"
          ? "Scorurile automate sunt dezactivate (DISABLE_AUTO_SCORES)."
          : `Eroare la sursa de scoruri: ${apiError}`,
    };
  }

  const updates: Partial<Match>[] = [];
  let matched = 0;
  let skippedManual = 0;
  const unmatched: string[] = [];

  for (const m of matches as Match[]) {
    const found = findFixture(m, fixtures);
    if (!found) {
      unmatched.push(`${m.home}–${m.away}`);
      continue;
    }
    matched++;
    if (m.result_source === "manual") {
      skippedManual++;
      continue;
    }
    const { fx, swapped } = found;
    const hg = swapped ? fx.awayGoals : fx.homeGoals;
    const ag = swapped ? fx.homeGoals : fx.awayGoals;
    const outcome =
      fx.status === "finished" && hg !== null && ag !== null ? outcomeFromGoals(hg, ag) : null;

    updates.push({
      id: m.id,
      // Follow ESPN's kickoff time so reschedules / seed typos self-correct.
      ...(fx.kickoff ? { kickoff_at: fx.kickoff } : {}),
      home_goals: hg,
      away_goals: ag,
      status: fx.status,
      outcome,
      result_source: "api",
      provider_fixture_id: fx.fixtureId,
    });
  }

  let updated = 0;
  if (updates.length) {
    const { error: upErr } = await sb
      .from("matches")
      .upsert(
        updates.map((u) => ({ ...u, updated_at: new Date().toISOString() })),
        { onConflict: "id" }
      );
    if (upErr) {
      return { ok: false, message: `Eroare la salvare: ${upErr.message}`, fetched: fixtures.length };
    }
    updated = updates.length;
  }

  return {
    ok: true,
    message: `Sincronizat: ${updated} actualizate, ${matched} potrivite, ${skippedManual} manuale păstrate.`,
    fetched: fixtures.length,
    matched,
    updated,
    skippedManual,
    unmatched,
  };
}
