import Stripe from "stripe";

export type Plan = "weekly" | "monthly" | "gift_annual" | "calls_3";

// calls_3: $25 one-time for 3 calls (never renews).
// monthly: $37/month (STRIPE_PRICE_MONTHLY_FULL) with $14 off the first paid month via the coupon in
//   STRIPE_COUPON_FIRST_MONTH (itv_first_month_14: "repeating", 1 month), so the first month is $23. 7-day free trial
//   first. STRIPE_PRICE_MONTHLY (the old $23/month price) is no longer used for new sign-ups; existing subscribers
//   keep the price they signed up at.
// gift_annual: $219 one-time One-Year Pass (never auto-renews).
export const PLANS: Record<
  Plan,
  { priceEnv: string; couponEnv?: string; mode: "subscription" | "payment"; trialDays?: number; retired?: boolean }
> = {
  weekly: { priceEnv: "STRIPE_PRICE_WEEKLY", mode: "subscription", retired: true },
  monthly: { priceEnv: "STRIPE_PRICE_MONTHLY_FULL", couponEnv: "STRIPE_COUPON_FIRST_MONTH", mode: "subscription", trialDays: 7 },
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
