/**
 * Run a SQL migration file against Supabase Postgres directly.
 *
 *   node scripts/migrate.mjs                       # runs supabase/setup-all.sql
 *   node scripts/migrate.mjs supabase/ko-picks.sql
 *
 * Reads SUPABASE_DB_URL from .env.local (the direct Postgres connection string,
 * Dashboard → Settings → Database → Connection string → URI). This is the only
 * way to create tables — the public/anon API key can't run DDL.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function envValue(name) {
  const raw = readFileSync(join(root, ".env.local"), "utf-8");
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && m[1] === name) return m[2].replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const dbUrl = envValue("SUPABASE_DB_URL");
if (!dbUrl) {
  console.error("Missing SUPABASE_DB_URL in .env.local (the direct Postgres URI).");
  process.exit(1);
}

const sqlFile = resolve(root, process.argv[2] ?? "supabase/setup-all.sql");
const sql = readFileSync(sqlFile, "utf-8");

const client = new pg.Client({
  connectionString: dbUrl,
  ssl: { rejectUnauthorized: false },
});

try {
  console.log(`Connecting to ${dbUrl.replace(/:[^:@]+@/, ":****@")} …`);
  await client.connect();
  console.log(`Running ${sqlFile.replace(root, ".")} …`);
  await client.query(sql);
  console.log("✓ Migration applied successfully.");
} catch (e) {
  console.error("✗ Migration failed:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
