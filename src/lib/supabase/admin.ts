import { createClient as createSbClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_SERVICE } from "./env";

/**
 * Service-role client for trusted server-side writes (sync cron, seeding).
 * Never import this into client components.
 */
export function createAdminClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE) {
    throw new Error("Supabase service-role env vars are not configured.");
  }
  return createSbClient(SUPABASE_URL, SUPABASE_SERVICE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
