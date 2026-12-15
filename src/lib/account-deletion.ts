import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { isDryRun } from "@/lib/dry-run";

// Deletes a customer's account and everything tied to it. Safe to run twice: each step treats "already gone" as done.
//
// 1. Stripe: cancel every live subscription immediately, then delete the customer(s). If Stripe can't be reached, stop
//    here and delete nothing, so nobody is left being charged for an account that no longer exists.
// 2. Vapi: delete each call record (with its recording and transcript). Best effort: failures are logged and skipped.
// 3. Free-preview leads tied to this account or email.
// 4. The Supabase auth user. users, parents and calls (and everything on them) cascade from it.

const VAPI_API = "https://api.vapi.ai";

export type DeletionResult = { ok: true; vapiFailed: number } | { ok: false; error: string };

function isMissing(err: unknown) {
  return (err as Stripe.errors.StripeError | undefined)?.code === "resource_missing";
}

async function cancelStripe(userId: string, storedCustomerId: string | null) {
  if (!storedCustomerId) return;
  const stripe = getStripe();
  // The customer on file, plus any other customer Stripe has tagged with this user (e.g. an earlier guest checkout).
  const customers = new Set<string>([storedCustomerId]);
  try {
    const tagged = await stripe.customers.search({ query: `metadata['user_id']:'${userId}'`, limit: 20 });
    for (const c of tagged.data) customers.add(c.id);
  } catch (err) {
    console.warn("Account deletion: couldn't search Stripe customers by user id", { message: (err as Error).message });
  }

  for (const customer of customers) {
    try {
      for await (const sub of stripe.subscriptions.list({ customer, status: "all", limit: 100 })) {
        if (sub.status === "canceled" || sub.status === "incomplete_expired") continue;
        await stripe.subscriptions.cancel(sub.id).catch((err) => {
          if (!isMissing(err)) throw err;
        });
      }
      await stripe.customers.del(customer);
    } catch (err) {
      if (isMissing(err)) continue; // already deleted
      throw err;
    }
  }
}

async function deleteVapiCalls(providerCallIds: string[]) {
  const key = process.env.VAPI_API_KEY;
  const ids = providerCallIds.filter((id) => id && !id.startsWith("dry-run-"));
  if (!ids.length) return 0;
  if (!key || isDryRun()) {
    console.warn("Account deletion: Vapi calls not deleted (no Vapi key or dry run)", { count: ids.length });
    return ids.length;
  }
  let failed = 0;
  // A few at a time, so a long call history doesn't hit Vapi with a burst.
  for (let i = 0; i < ids.length; i += 4) {
    await Promise.all(
      ids.slice(i, i + 4).map(async (id) => {
        try {
          const res = await fetch(`${VAPI_API}/call/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${key}` },
            signal: AbortSignal.timeout(10_000),
          });
          if (res.ok || res.status === 404) return;
          const body = await res.text().catch(() => "");
          if (/not found/i.test(body)) return; // Vapi answers 400 "Call not found" once it's gone
          failed++;
          console.error("Account deletion: couldn't delete a Vapi call", { providerCallId: id, status: res.status });
        } catch (err) {
          failed++;
          console.error("Account deletion: Vapi delete failed", { providerCallId: id, message: (err as Error).message });
        }
      }),
    );
  }
  return failed;
}

export async function deleteAccount(userId: string, email: string | null): Promise<DeletionResult> {
  const admin = createAdminClient();

  const { data: row, error: rowError } = await admin
    .from("users")
    .select("stripe_customer_id")
    .eq("id", userId)
    .maybeSingle<{ stripe_customer_id: string | null }>();
  if (rowError) return { ok: false, error: "We couldn't load your account. Please try again." };

  try {
    await cancelStripe(userId, row?.stripe_customer_id ?? null);
  } catch (err) {
    console.error("Account deletion: Stripe step failed", { message: (err as Error).message });
    return {
      ok: false,
      error: "We couldn't cancel your billing with Stripe, so nothing was deleted. Please try again in a few minutes.",
    };
  }

  const { data: parents } = await admin.from("parents").select("id").eq("user_id", userId);
  const parentIds = (parents ?? []).map((p) => p.id as string);
  let vapiFailed = 0;
  if (parentIds.length) {
    const { data: calls } = await admin
      .from("calls")
      .select("provider_call_id")
      .in("parent_id", parentIds)
      .not("provider_call_id", "is", null);
    vapiFailed = await deleteVapiCalls((calls ?? []).map((c) => c.provider_call_id as string));
  }

  // Free-preview leads: the ones made while signed in, and any made with this email.
  const leads = await admin.from("demo_leads").delete().eq("user_id", userId);
  if (leads.error) console.error("Account deletion: couldn't delete preview leads by user", { message: leads.error.message });
  if (email) {
    const byEmail = await admin.from("demo_leads").delete().eq("email", email.trim().toLowerCase());
    if (byEmail.error) console.error("Account deletion: couldn't delete preview leads by email", { message: byEmail.error.message });
  }

  const { error: authError } = await admin.auth.admin.deleteUser(userId);
  if (authError && !/not found/i.test(authError.message)) {
    console.error("Account deletion: couldn't delete the auth user", { message: authError.message });
    return { ok: false, error: "Your billing was cancelled, but we couldn't finish deleting your account. Please try again." };
  }
  return { ok: true, vapiFailed };
}
