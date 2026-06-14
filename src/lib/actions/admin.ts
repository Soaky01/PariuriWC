"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { syncResults } from "@/lib/providers/sync";
import type { Pick } from "@/lib/types";

async function requireAdmin() {
  const sb = await createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) throw new Error("Neautorizat");
  return sb;
}

function outcomeFromGoals(h: number, a: number): Pick {
  return h > a ? "1" : h < a ? "2" : "X";
}

function revalidateAll() {
  for (const p of ["/", "/clasament", "/meciuri", "/admin"]) revalidatePath(p);
}

/** Manually set (or correct) a match score. Marks the result as manual so the
 *  API sync will never overwrite it. */
export async function setManualScore(formData: FormData): Promise<void> {
  const sb = await requireAdmin();
  const id = Number(formData.get("matchId"));
  const homeRaw = formData.get("home_goals");
  const awayRaw = formData.get("away_goals");
  const status = String(formData.get("status") || "finished");

  const hg = homeRaw === "" || homeRaw === null ? null : Number(homeRaw);
  const ag = awayRaw === "" || awayRaw === null ? null : Number(awayRaw);

  const outcome =
    status === "finished" && hg !== null && ag !== null ? outcomeFromGoals(hg, ag) : null;

  const { error } = await sb
    .from("matches")
    .update({
      home_goals: hg,
      away_goals: ag,
      status,
      outcome,
      result_source: "manual",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidateAll();
}

/** Reset a match back to scheduled and let the API own it again. */
export async function clearResult(formData: FormData): Promise<void> {
  const sb = await requireAdmin();
  const id = Number(formData.get("matchId"));
  const { error } = await sb
    .from("matches")
    .update({
      home_goals: null,
      away_goals: null,
      status: "scheduled",
      outcome: null,
      result_source: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateAll();
}

export async function runSync() {
  await requireAdmin();
  const result = await syncResults();
  revalidateAll();
  return result;
}

export async function signOut() {
  const sb = await createClient();
  await sb.auth.signOut();
  revalidatePath("/admin");
}
