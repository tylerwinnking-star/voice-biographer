import Stripe from "stripe";

export type Plan = "weekly" | "monthly" | "gift_annual";

// weekly: $9/week subscription · monthly: $29/month subscription (7-day free trial) · gift_annual: $129 one-time
export const PLANS: Record<Plan, { priceEnv: string; mode: "subscription" | "payment"; trialDays?: number }> = {
  weekly: { priceEnv: "STRIPE_PRICE_WEEKLY", mode: "subscription" },
  monthly: { priceEnv: "STRIPE_PRICE_MONTHLY", mode: "subscription", trialDays: 7 },
  gift_annual: { priceEnv: "STRIPE_PRICE_GIFT_ANNUAL", mode: "payment" },
};

export function isPlan(value: unknown): value is Plan {
  return typeof value === "string" && value in PLANS;
}

export function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}
