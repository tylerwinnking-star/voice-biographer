import { isProduction } from "@/lib/env";

// Cloudflare Turnstile bot check for the free preview. Set both keys together: the form shows the widget only when
// NEXT_PUBLIC_TURNSTILE_SITE_KEY is set, and the server requires a passing check whenever TURNSTILE_SECRET_KEY is set.
// Production fails closed: without TURNSTILE_SECRET_KEY on the live site, free previews are switched off.
export function turnstileEnabled() {
  return Boolean(process.env.TURNSTILE_SECRET_KEY);
}

// Free previews can run: Turnstile is set up, or this isn't production.
export function turnstileReady() {
  return turnstileEnabled() || !isProduction();
}

export async function verifyTurnstile(token: string | undefined, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return !isProduction();
  if (!token) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") form.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn("Turnstile check failed", { codes: data["error-codes"] ?? [] });
    return data.success === true;
  } catch (err) {
    console.error("Turnstile check couldn't run", { message: (err as Error).message });
    return false;
  }
}
