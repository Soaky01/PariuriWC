import type { Pick } from "@/lib/types";
import { SUPABASE_URL, SUPABASE_ANON } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

export interface KoPick {
  match_id: number;
  player_slug: string;
  pick: Pick;
}

/** Knockout predictions need a shared backend (they count in the clasament, so
 *  the server must read them) — this only works with Supabase configured. */
export const koEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON);

type Client = ReturnType<typeof createClient>;
let _sb: Client | null = null;
function sb(): Client {
  if (!_sb) _sb = createClient();
  return _sb;
}

export async function listKoPicks(): Promise<KoPick[]> {
  if (!koEnabled) return [];
  const { data } = await sb().from("ko_picks").select("match_id, player_slug, pick");
  return (data as KoPick[] | null) ?? [];
}

export async function setKoPick(
  match_id: number,
  player_slug: string,
  pick: Pick
): Promise<boolean> {
  if (!koEnabled) return false;
  const { error } = await sb()
    .from("ko_picks")
    .upsert(
      { match_id, player_slug, pick, updated_at: new Date().toISOString() },
      { onConflict: "match_id,player_slug" }
    );
  return !error;
}

export async function clearKoPick(match_id: number, player_slug: string): Promise<void> {
  if (!koEnabled) return;
  await sb().from("ko_picks").delete().eq("match_id", match_id).eq("player_slug", player_slug);
}
