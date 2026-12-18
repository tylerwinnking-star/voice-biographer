import Stripe from "stripe";

export type Plan = "weekly" | "monthly" | "gift_annual" | "calls_3";

// calls_3: $25 one-time for 3 calls (never renews).
// monthly: $23/month (STRIPE_PRICE_MONTHLY, lookup itv_monthly_23) after a 7-day free trial. No coupon, no
//   subscription schedule: subscribers stay at $23 for as long as they're subscribed. (STRIPE_PRICE_MONTHLY_FULL and
//   STRIPE_COUPON_FIRST_MONTH are no longer used.)
// gift_annual: $149 one-time One-Year Pass (never auto-renews; printed book included).
export const PLANS: Record<
  Plan,
  { priceEnv: string; mode: "subscription" | "payment"; trialDays?: number; retired?: boolean }
> = {
  weekly: { priceEnv: "STRIPE_PRICE_WEEKLY", mode: "subscription", retired: true },
  monthly: { priceEnv: "STRIPE_PRICE_MONTHLY", mode: "subscription", trialDays: 7 },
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
