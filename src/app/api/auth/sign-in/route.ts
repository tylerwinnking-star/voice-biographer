import { createClient } from "@/lib/supabase/server";
import { clientIp, tooManyRequests, withinLimits } from "@/lib/rate-limit";
import { dryRunHeaders, isDryRun } from "@/lib/dry-run";

export const maxDuration = 30;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/sign-in { email, next } → emails a sign-in link (Supabase magic link).
// Sent from the server so it can be rate-limited: 3 links per email address and 10 per network every 10 minutes.
// The cookie-based client stores the PKCE code verifier in this browser, and /auth/callback finishes sign-in.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { email?: string; next?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400, headers: dryRunHeaders() });
  }
  const nextParam = String(body.next ?? "/onboarding");
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/onboarding";

  const allowed = await withinLimits([
    { name: "signin:email", id: email, max: 3, windowSeconds: 600 },
    { name: "signin:ip", id: clientIp(request), max: 10, windowSeconds: 600 },
  ]);
  if (!allowed) {
    return tooManyRequests("Too many sign-in links requested. Please wait a few minutes, then check your inbox and try again.");
  }

  // Load-test dry run (never on Vercel): limits checked, no email sent.
  if (isDryRun()) return Response.json({ ok: true, dryRun: true }, { headers: dryRunHeaders() });

  const origin = new URL(request.url).origin;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) {
    console.error("Sign-in link failed", { status: error.status, code: error.code, message: error.message });
    if (error.status === 429) {
      return tooManyRequests("Too many sign-in links requested. Please wait a few minutes and try again.");
    }
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
