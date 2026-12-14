// Monthly sign-up offer: each visitor gets OFFER_WINDOW_HOURS from their first visit to sign up at the offer price.
// The window's start time lives in a signed, httpOnly cookie that only the server can create or verify, so the price
// shown on the page and the price charged at checkout always agree and can't be changed from the browser.
// After the window, the visitor sees and pays the full price. A valid window is never reset or extended.
//
// Server-only (reads OFFER_COOKIE_SECRET). Uses Web Crypto, so it works in proxy, route handlers and server components.

export const OFFER_WINDOW_HOURS = 48;
export const OFFER_COOKIE = "itv_offer";

const WINDOW_MS = OFFER_WINDOW_HOURS * 60 * 60 * 1000;
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

export type OfferState = { enabled: boolean; active: boolean; deadlineMs: number | null };

export const offerCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 400 * 24 * 60 * 60, // 400 days, the longest browsers keep a cookie
};

// The offer system runs only when the full price and the signing secret are both configured. Otherwise Monthly is a
// plain $23/month with no timer, and checkout uses STRIPE_PRICE_MONTHLY as before.
export function offerEnabled(): boolean {
  return Boolean(process.env.STRIPE_PRICE_MONTHLY_FULL && process.env.OFFER_COOKIE_SECRET);
}

function base64url(bytes: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(message: string): Promise<string> {
  const secret = process.env.OFFER_COOKIE_SECRET;
  if (!secret) throw new Error("OFFER_COOKIE_SECRET is not set");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return base64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${OFFER_COOKIE}:${message}`)));
}

// Constant-time string comparison (same length required).
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function signOffer(firstSeenMs: number): Promise<string> {
  const ms = Math.floor(firstSeenMs);
  return `${ms}.${await hmac(String(ms))}`;
}

// Returns the window for a cookie value, or null if it's missing, malformed, wrongly signed, or starts in the future.
export async function verifyOffer(
  value: string | null | undefined,
  nowMs: number = Date.now(),
): Promise<{ firstSeenMs: number; deadlineMs: number } | null> {
  if (!value || !process.env.OFFER_COOKIE_SECRET) return null;
  const match = /^(\d{1,15})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!match) return null;
  const firstSeenMs = Number(match[1]);
  if (!Number.isSafeInteger(firstSeenMs) || firstSeenMs > nowMs + MAX_CLOCK_SKEW_MS) return null;
  if (!safeEqual(match[2], await hmac(match[1]))) return null;
  return { firstSeenMs, deadlineMs: firstSeenMs + WINDOW_MS };
}

// The visitor's offer state. A missing or invalid cookie means a brand-new window starting now (the proxy sets the
// cookie on the first page view, so this only happens when cookies are blocked or the request skipped the proxy).
export async function getOfferState(cookieValue: string | null | undefined, nowMs: number): Promise<OfferState> {
  if (!offerEnabled()) return { enabled: false, active: false, deadlineMs: null };
  const verified = await verifyOffer(cookieValue, nowMs);
  const deadlineMs = verified ? verified.deadlineMs : nowMs + WINDOW_MS;
  return { enabled: true, active: nowMs < deadlineMs, deadlineMs };
}

// The offer state right now (for server components, which shouldn't read the clock directly during render).
export function currentOfferState(cookieValue: string | null | undefined): Promise<OfferState> {
  return getOfferState(cookieValue, Date.now());
}
