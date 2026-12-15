import { createHash } from "crypto";
import { isProduction } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { dryRunHeaders } from "@/lib/dry-run";

// Small Supabase-backed rate limiter (table public.rate_limits, function public.rate_limit_hit). Fixed windows,
// counted atomically in the database, so it works across all serverless instances with no extra service.
// Keys are salted hashes (DEMO_HASH_SALT), never raw IPs or emails. If the database can't be reached, requests are
// allowed (logged), so a limiter problem never takes the site down.

export type Limit = { name: string; id: string | null | undefined; max: number; windowSeconds: number };

// The visitor's IP. On Vercel, x-vercel-forwarded-for and x-real-ip are set by Vercel itself, so they come first;
// a client can add its own values to x-forwarded-for, so its first value is only the fallback (e.g. locally).
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function hashKey(name: string, id: string): string {
  const salt = process.env.DEMO_HASH_SALT ?? "";
  return `${name}:${createHash("sha256").update(`${salt}:${name}:${id}`).digest("hex").slice(0, 40)}`;
}

// Counts a hit against every limit; false if any is over. All limits are counted, so hammering one doesn't reset another.
export async function withinLimits(limits: Limit[]): Promise<boolean> {
  const admin = createAdminClient();
  const results = await Promise.all(
    limits
      .filter((l) => l.id)
      .map(async (l) => {
        const { data, error } = await admin.rpc("rate_limit_hit", {
          p_key: hashKey(l.name, String(l.id).toLowerCase()),
          p_window_seconds: l.windowSeconds,
          p_max: l.max,
        });
        if (error) {
          // Production fails closed (a broken limiter mustn't open the door to unlimited calls or sign-in emails);
          // elsewhere it allows the request, so local development and previews keep working.
          const allow = !isProduction();
          console.error(`Rate limiter unavailable; ${allow ? "allowing" : "refusing"} request`, { limit: l.name, error: error.message });
          return allow;
        }
        return data !== false;
      }),
  );
  return results.every(Boolean);
}

export function tooManyRequests(message: string, retryAfterSeconds = 600) {
  return Response.json(
    { error: message },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds), ...dryRunHeaders() } },
  );
}
