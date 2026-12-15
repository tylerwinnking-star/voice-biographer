import type { SupabaseClient } from "@supabase/supabase-js";

// Who can receive calls. Used by the weekly scheduler, "Test call now" and the dashboard, so they always agree.
//
// - Monthly: Stripe status "trialing" or "active". After cancelling, Stripe keeps the subscription active until the
//   paid period (or trial) ends, then sends "canceled", so calls stop when the paid time runs out. A short grace
//   period after current_period_end covers the few seconds to minutes before Stripe's renewal webhook arrives.
// - One-Year Pass: active until current_period_end (one year after purchase), never renews.
// - 3-call pack: active while calls_remaining > 0, and at most a year after purchase.
// - Anything else (no plan, inactive, canceled, past_due, unpaid…): no calls.

export type BillingRow = {
  plan: string | null;
  subscription_status: string | null;
  current_period_end: string | null;
  calls_remaining: number | null;
};

export type CallAccess = { allowed: true } | { allowed: false; reason: string };

const RENEWAL_GRACE_MS = 3 * 24 * 60 * 60_000;

export function callAccess(row: BillingRow | null, now = Date.now()): CallAccess {
  const status = row?.subscription_status ?? "inactive";
  if (!row?.plan || (status !== "active" && status !== "trialing")) {
    if (status === "canceled") return { allowed: false, reason: "This plan has been cancelled, so no more calls are scheduled." };
    if (status === "past_due" || status === "unpaid") {
      return { allowed: false, reason: "The last payment didn't go through. Update your card under Manage billing to resume calls." };
    }
    if (row?.plan === "calls_3") return { allowed: false, reason: "This 3-call pack has no calls left." };
    return { allowed: false, reason: "There's no active plan, so calls aren't scheduled. Choose a plan to start calls." };
  }

  const end = row.current_period_end ? new Date(row.current_period_end).getTime() : null;
  const recurring = row.plan === "monthly" || row.plan === "weekly";
  if (end !== null && now > end + (recurring ? RENEWAL_GRACE_MS : 0)) {
    return { allowed: false, reason: row.plan === "gift_annual" ? "This One-Year Pass has ended." : "This plan's paid period has ended." };
  }
  if (row.plan === "calls_3" && !((row.calls_remaining ?? 0) > 0)) {
    return { allowed: false, reason: "This 3-call pack has no calls left." };
  }
  return { allowed: true };
}

// The paying user's billing row. Throws if it can't be read, so a database problem never quietly places a call.
export async function getBilling(admin: SupabaseClient, userId: string): Promise<BillingRow | null> {
  const { data, error } = await admin
    .from("users")
    .select("plan, subscription_status, current_period_end, calls_remaining")
    .eq("id", userId)
    .maybeSingle<BillingRow>();
  if (error) throw new Error(`Couldn't check the plan: ${error.message}`);
  return data;
}

// Thrown by triggerCall when the family has no active plan (cancelled, ended, unpaid or used up).
export class NoCallAccessError extends Error {}
