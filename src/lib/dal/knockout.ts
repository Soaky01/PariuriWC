import { cache } from "react";
import type { Pick } from "@/lib/types";
import {
  fetchKnockoutFixtures,
  type KnockoutFixture,
} from "@/lib/providers/espn-knockout";

// Refresh on the read path: 60s keeps scores + the live state reasonably fresh,
// pairing with the client auto-refresh during live matches.
const KO_REVALIDATE = 60;

/** Knockout fixtures from ESPN, deduped per request. Empty array on any error
 *  (the UI then shows the "not available yet" state — never blank/broken). */
export const getKnockoutFixtures = cache(async (): Promise<KnockoutFixture[]> => {
  return fetchKnockoutFixtures({ revalidate: KO_REVALIDATE });
});

/** The AI player's pick for a fixture: the bookmaker favorite at 90', falling
 *  back to the home side when odds are missing (so the AI always has a pick). */
export function aiKoPick(fixture: KnockoutFixture): Pick {
  return fixture.favorite ?? "1";
}

/** The knockout phase is "live" (the site's main focus) once at least one
 *  fixture has both real teams known — i.e. the bracket has started filling in. */
export function knockoutStarted(fixtures: KnockoutFixture[]): boolean {
  return fixtures.some((f) => f.bothReal);
}

export type { KnockoutFixture } from "@/lib/providers/espn-knockout";
