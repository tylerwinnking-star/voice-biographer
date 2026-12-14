import Stripe from "stripe";

export type Plan = "weekly" | "monthly" | "gift_annual" | "calls_3";

// calls_3: $25 one-time for 3 calls (never renews).
// monthly: $23/month sign-up price (STRIPE_PRICE_MONTHLY), held for each visitor for OFFER_WINDOW_HOURS from their
//   first visit (src/lib/offer.ts); after that window, $37/month (STRIPE_PRICE_MONTHLY_FULL). 7-day trial for both.
//   Subscribers keep the price they signed up at.
// gift_annual: $219 one-time One-Year Pass (never auto-renews).
// weekly ($9/week) is retired: no new checkouts, but existing weekly subscribers keep working through the webhook.
export const PLANS: Record<
  Plan,
  { priceEnv: string; fullPriceEnv?: string; mode: "subscription" | "payment"; trialDays?: number; retired?: boolean }
> = {
  weekly: { priceEnv: "STRIPE_PRICE_WEEKLY", mode: "subscription", retired: true },
  monthly: { priceEnv: "STRIPE_PRICE_MONTHLY", fullPriceEnv: "STRIPE_PRICE_MONTHLY_FULL", mode: "subscription", trialDays: 7 },
  gift_annual: { priceEnv: "STRIPE_PRICE_GIFT_ANNUAL", mode: "payment" },
  calls_3: { priceEnv: "STRIPE_PRICE_CALLS_3", mode: "payment" },
};

// Calls included in the one-time 3-call pack.
export const CALL_PACK_SIZE = 3;

export function isPlan(value: unknown): value is Plan {
  return typeof value === "string" && value in PLANS;
}

export function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}
