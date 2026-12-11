import Stripe from "stripe";

export type Plan = "monthly" | "gift_annual";

export const PLANS: Record<Plan, { priceEnv: string; mode: "subscription" | "payment" }> = {
  monthly: { priceEnv: "STRIPE_PRICE_MONTHLY", mode: "subscription" },
  gift_annual: { priceEnv: "STRIPE_PRICE_GIFT_ANNUAL", mode: "payment" },
};

export function isPlan(value: unknown): value is Plan {
  return value === "monthly" || value === "gift_annual";
}

export function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}
