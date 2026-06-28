/**
 * Supabase is OPTIONAL. The whole site renders from the committed
 * `data/seed.json`; Supabase only stores live/updated match results and
 * powers the admin login. When the env vars are absent we degrade to a
 * read-only, seed-only site (great for local preview before any accounts).
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Accept either the legacy `ANON_KEY` name or Supabase's newer
// `PUBLISHABLE_KEY` name — both are the public client-side key.
export const SUPABASE_ANON =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const SUPABASE_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON);
