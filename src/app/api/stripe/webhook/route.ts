import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CALL_PACK_SIZE, getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

// Stripe → us. Keeps users.subscription_status / plan in sync.
// Paid users are sent to /onboarding by Checkout's success_url; this handler records the payment.
//
// Retries: if any database write (or Stripe lookup) fails, we log it and answer 500, so Stripe delivers the event
// again (it retries for up to 3 days). Every handler is safe to run more than once for the same event:
// - one-time payments derive their expiry from the Checkout Session's creation time, not "now", so a re-run writes
//   exactly the same values;
// - the 3-call pack is skipped when this same purchase is already recorded, so a late retry can't refill calls that
//   were already used;
// - subscription events re-read the subscription from Stripe and write its current state, so a re-delivered (or
//   out-of-order) event can't roll a newer state back.
export async function POST(request: Request) {
  const stripe = getStripe();
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    await handleEvent(stripe, createAdminClient(), event);
  } catch (err) {
    // No secrets here: just the event and Stripe/Postgres error details.
    console.error("Stripe webhook failed; returning 500 so Stripe retries", {
      eventId: event.id,
      eventType: event.type,
      error: describeError(err),
    });
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return Response.json({ received: true });
}

async function handleEvent(stripe: Stripe, admin: SupabaseClient, event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const userId = session.client_reference_id ?? session.metadata?.user_id;
      if (!userId) return;

      if (session.mode === "subscription" && typeof session.subscription === "string") {
        const sub = await stripe.subscriptions.retrieve(session.subscription);
        await write("save subscription", admin.from("users").update(subscriptionFields(sub)).eq("id", userId));
      } else if (session.mode === "payment" && session.payment_status === "paid" && session.metadata?.plan === "calls_3") {
        // 3-call pack: one payment, 3 calls, never renews. The 1-year expiry is a safety limit.
        const expiry = oneYearAfter(session.created);
        const { data: current, error } = await admin
          .from("users")
          .select("plan, current_period_end")
          .eq("id", userId)
          .maybeSingle<{ plan: string | null; current_period_end: string | null }>();
        if (error) throw new DbError("read user for 3-call pack", error);
        // Already recorded (same purchase → same expiry)? Then do nothing, so calls already used stay used.
        const alreadyRecorded =
          current?.plan === "calls_3" &&
          current.current_period_end !== null &&
          new Date(current.current_period_end).getTime() === new Date(expiry).getTime();
        if (alreadyRecorded) return;
        await write(
          "save 3-call pack",
          admin
            .from("users")
            .update({
              subscription_status: "active",
              plan: "calls_3",
              calls_remaining: CALL_PACK_SIZE,
              current_period_end: expiry,
            })
            .eq("id", userId),
        );
      } else if (session.mode === "payment" && session.payment_status === "paid") {
        // Gift pass: one payment, one year of access, no auto-renew.
        await write(
          "save One-Year Pass",
          admin
            .from("users")
            .update({ subscription_status: "active", plan: "gift_annual", current_period_end: oneYearAfter(session.created) })
            .eq("id", userId),
        );
      }
      return;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      // Use the subscription as it is now, not the snapshot inside this (possibly old or re-delivered) event.
      const sub = await stripe.subscriptions.retrieve(event.data.object.id);
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      await write("sync subscription", admin.from("users").update(subscriptionFields(sub)).eq("stripe_customer_id", customerId));
      return;
    }
  }
}

function subscriptionFields(sub: Stripe.Subscription) {
  const periodEnd = sub.items.data[0]?.current_period_end;
  return {
    subscription_status: sub.status, // trialing | active | past_due | canceled | ...
    plan: sub.metadata?.plan === "weekly" ? "weekly" : "monthly",
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  };
}

// One year after a Stripe timestamp (seconds), as an ISO string. Same input, same output.
function oneYearAfter(stripeSeconds: number) {
  const d = new Date(stripeSeconds * 1000);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString();
}

type PgError = { message: string; code?: string; details?: string | null; hint?: string | null };

class DbError extends Error {
  constructor(step: string, public pg: PgError) {
    super(`Database write failed (${step}): ${pg.message}`);
  }
}

// Awaits a Supabase query and throws if it failed, so the handler answers 500 and Stripe retries.
async function write(step: string, query: PromiseLike<{ error: PgError | null }>) {
  const { error } = await query;
  if (error) throw new DbError(step, error);
}

function describeError(err: unknown) {
  if (err instanceof DbError) return { message: err.message, code: err.pg.code, details: err.pg.details, hint: err.pg.hint };
  if (err && typeof err === "object" && "type" in err && "message" in err) {
    // Stripe errors: keep the type, code and message only (never the raw request).
    const e = err as { type?: string; code?: string; message?: string; statusCode?: number };
    return { stripeType: e.type, code: e.code, statusCode: e.statusCode, message: e.message };
  }
  return { message: err instanceof Error ? err.message : String(err) };
}
