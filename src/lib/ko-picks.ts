import type { KoPickRow } from "@/lib/types";
import { SUPABASE_URL, SUPABASE_ANON } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

/** When Supabase is configured the knockout picks are shared by everyone;
 *  otherwise they live in this browser's localStorage (per-device only). */
export const koPicksShared = Boolean(SUPABASE_URL && SUPABASE_ANON);

const LS_KEY = "ko_picks_v1";

type Client = ReturnType<typeof createClient>;
let _sb: Client | null = null;
function sb(): Client {
  if (!_sb) _sb = createClient();
  return _sb;
}

function readLocal(): KoPickRow[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || "[]") as KoPickRow[];
  } catch {
    return [];
  }
}
function writeLocal(rows: KoPickRow[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(rows));
}

export async function listKoPicks(): Promise<KoPickRow[]> {
  if (koPicksShared) {
    const { data } = await sb()
      .from("ko_picks")
      .select("match_id, player_slug, pick");
    return (data as KoPickRow[] | null) ?? [];
  }
  return readLocal();
}

/** Add or change a player's pick for a match (one pick per person per game). */
export async function upsertKoPick(
  input: KoPickRow
): Promise<{ ok: boolean; error?: string }> {
  if (koPicksShared) {
    const { error } = await sb()
      .from("ko_picks")
      .upsert(
        { ...input, updated_at: new Date().toISOString() },
        { onConflict: "match_id,player_slug" }
      );
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const all = readLocal().filter(
    (b) => !(b.match_id === input.match_id && b.player_slug === input.player_slug)
  );
  all.push(input);
  writeLocal(all);
  return { ok: true };
}

export async function removeKoPick(matchId: number, playerSlug: string): Promise<void> {
  if (koPicksShared) {
    await sb()
      .from("ko_picks")
      .delete()
      .eq("match_id", matchId)
      .eq("player_slug", playerSlug);
    return;
  }
  writeLocal(
    readLocal().filter(
      (b) => !(b.match_id === matchId && b.player_slug === playerSlug)
    )
  );
}
