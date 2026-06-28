/**
 * Check the Supabase connection and that every table the site needs exists.
 *
 *   node scripts/db-check.mjs
 *
 * Robustly reads .env.local itself (no --env-file quirks). Tells you exactly
 * what's missing: keys not filled in, or a table not created yet.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnv() {
  const env = {};
  let raw = "";
  try {
    raw = readFileSync(join(root, ".env.local"), "utf-8");
  } catch {
    return env;
  }
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const svc = env.SUPABASE_SERVICE_ROLE_KEY;

console.log("\n— Supabase config (.env.local) —");
console.log("  URL              :", url ? "✓ set" : "✗ MISSING");
console.log("  anon/public key  :", anon ? "✓ set" : "✗ MISSING");
console.log("  service role key :", svc ? "✓ set" : "✗ MISSING");

if (!url || !anon) {
  console.log(
    "\n⚠ Supabase is NOT connected — picks/bets save only on each device.\n" +
      "  Fill these in .env.local (Dashboard → Project Settings → API):\n" +
      "    NEXT_PUBLIC_SUPABASE_URL=...\n" +
      "    NEXT_PUBLIC_SUPABASE_ANON_KEY=...\n" +
      "    SUPABASE_SERVICE_ROLE_KEY=...\n"
  );
  process.exit(1);
}

const sb = createClient(url, svc || anon, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const TABLES = ["players", "matches", "picks", "score_bets", "ko_picks"];
console.log("\n— Tables —");
let missing = 0;
for (const t of TABLES) {
  const { count, error } = await sb.from(t).select("*", { count: "exact", head: true });
  if (error) {
    missing++;
    console.log(`  ${t.padEnd(12)} ✗ ${error.message}`);
  } else {
    // The newer sb_publishable_ key doesn't always return a count header.
    console.log(`  ${t.padEnd(12)} ✓ exists${count == null ? "" : ` (${count} rows)`}`);
  }
}

if (missing) {
  console.log(
    `\n⚠ ${missing} table(s) missing. Open Supabase → SQL editor and run:\n` +
      "    supabase/setup-all.sql\n"
  );
  process.exit(1);
}
console.log("\n✓ All set — picks and bets are saved to Supabase and shared by everyone.\n");
