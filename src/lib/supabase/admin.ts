import { createClient } from "@supabase/supabase-js";

// Server-only client that bypasses RLS. Use only in trusted code (webhooks, checkout).
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
