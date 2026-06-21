import type { Match, Pick } from "@/lib/types";
import type { ProviderFixture } from "./types";
import { matchKeys, normalizeTeam, RO_TO_EN } from "./team-map";

export function outcomeFromGoals(h: number, a: number): Pick {
  return h > a ? "1" : h < a ? "2" : "X";
}

function keysFor(roName: string): string[] {
  return matchKeys(RO_TO_EN[roName] ?? roName);
}

/** Find the provider fixture that corresponds to one of our matches. */
export function findFixture(
  m: Match,
  fixtures: ProviderFixture[]
): { fx: ProviderFixture; swapped: boolean } | null {
  if (m.provider_fixture_id != null) {
    const byId = fixtures.find((f) => f.fixtureId === m.provider_fixture_id);
    if (byId) return { fx: byId, swapped: false };
  }
  const homeKeys = keysFor(m.home);
  const awayKeys = keysFor(m.away);
  for (const f of fixtures) {
    const fh = normalizeTeam(f.homeName);
    const fa = normalizeTeam(f.awayName);
    if (homeKeys.includes(fh) && awayKeys.includes(fa)) return { fx: f, swapped: false };
    if (homeKeys.includes(fa) && awayKeys.includes(fh)) return { fx: f, swapped: true };
  }
  return null;
}

/** Merge a fixture's score/status onto one match (respecting manual results). */
export function applyFixture(m: Match, fixtures: ProviderFixture[]): Match {
  if (m.result_source === "manual") return m;
  const found = findFixture(m, fixtures);
  if (!found) return m;
  const { fx, swapped } = found;
  const hg = swapped ? fx.awayGoals : fx.homeGoals;
  const ag = swapped ? fx.homeGoals : fx.awayGoals;
  const outcome =
    fx.status === "finished" && hg !== null && ag !== null
      ? outcomeFromGoals(hg, ag)
      : null;
  return {
    ...m,
    // Follow ESPN's kickoff time so reschedules / seed typos self-correct.
    kickoff_at: fx.kickoff ?? m.kickoff_at,
    home_goals: hg,
    away_goals: ag,
    status: fx.status,
    outcome,
    result_source: "api",
    provider_fixture_id: fx.fixtureId,
    minute: fx.status === "live" ? fx.clock : null,
  };
}

/** Overlay all fixtures onto a list of matches. */
export function overlayResults(matches: Match[], fixtures: ProviderFixture[]): Match[] {
  if (!fixtures.length) return matches;
  return matches.map((m) => applyFixture(m, fixtures));
}
