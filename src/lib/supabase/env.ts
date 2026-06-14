/**
 * Supabase is OPTIONAL. The whole site renders from the committed
 * `data/seed.json`; Supabase only stores live/updated match results and
 * powers the admin login. When the env vars are absent we degrade to a
 * read-only, seed-only site (great for local preview before any accounts).
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const SUPABASE_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON);
