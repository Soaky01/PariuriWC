/**
 * Seed Supabase from src/data/seed.json.
 *
 *   1. create a Supabase project, run supabase/schema.sql in the SQL editor
 *   2. put the keys in .env.local
 *   3. node --env-file=.env.local scripts/seed.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const seed = JSON.parse(
  readFileSync(join(__dirname, "..", "src", "data", "seed.json"), "utf-8")
);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error(
    "Missing env. Run: node --env-file=.env.local scripts/seed.mjs\n" +
      "Need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
  process.exit(1);
}

const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function run() {
  console.log(`Seeding ${seed.players.length} players…`);
  let r = await sb.from("players").upsert(seed.players, { onConflict: "id" });
  if (r.error) throw r.error;

  console.log(`Seeding ${seed.matches.length} matches…`);
  r = await sb.from("matches").upsert(seed.matches, { onConflict: "id" });
  if (r.error) throw r.error;

  console.log(`Seeding ${seed.picks.length} picks…`);
  // chunk to stay well under payload limits
  for (let i = 0; i < seed.picks.length; i += 500) {
    const chunk = seed.picks.slice(i, i + 500);
    r = await sb.from("picks").upsert(chunk, { onConflict: "match_id,player_slug" });
    if (r.error) throw r.error;
  }

  console.log("Done. Supabase is seeded.");
}

run().catch((e) => {
  console.error("Seed failed:", e.message ?? e);
  process.exit(1);
});
