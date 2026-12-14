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
      const knownUserId = session.client_reference_id ?? session.metadata?.user_id;
      if (knownUserId) {
        await fulfillCheckout(stripe, admin, session, knownUserId);
        return;
      }
      // Guest checkout (no account when they paid): find or create the account from the email Stripe collected.
      if (session.metadata?.guest !== "true") return;
      const guest = await resolveGuestAccount(stripe, admin, session);
      if (!guest) return;
      await fulfillCheckout(stripe, admin, session, guest.userId);
      await sendWelcomeLinkOnce(stripe, admin, session, guest);
      return;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      // Use the subscription as it is now, not the snapshot inside this (possibly old or re-delivered) event.
      const sub = await stripe.subscriptions.retrieve(event.data.object.id);
      // Prefer the account stamped on the subscription (set at checkout, including guest checkouts); fall back to
      // the Stripe customer for older subscriptions.
      if (sub.metadata?.user_id) {
        await write("sync subscription", admin.from("users").update(subscriptionFields(sub)).eq("id", sub.metadata.user_id));
        return;
      }
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      await write("sync subscription", admin.from("users").update(subscriptionFields(sub)).eq("stripe_customer_id", customerId));
      return;
    }
  }
}

// Records what a completed Checkout Session bought on the user's row. Safe to run more than once.
async function fulfillCheckout(stripe: Stripe, admin: SupabaseClient, session: Stripe.Checkout.Session, userId: string) {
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
}

type GuestAccount = { userId: string; email: string; customerId: string | null };

// Finds the account for a guest checkout's email, or creates it (email already confirmed: they just used it to pay,
// and the sign-in link goes to that address). Saves the Stripe customer on the row and stamps user_id onto the Stripe
// customer and subscription, so later subscription events find the account. Safe to run more than once: the second
// run finds the account the first one created.
async function resolveGuestAccount(
  stripe: Stripe,
  admin: SupabaseClient,
  session: Stripe.Checkout.Session,
): Promise<GuestAccount | null> {
  const email = session.customer_details?.email?.trim().toLowerCase();
  if (!email) {
    console.error("Guest checkout without an email; nothing to attach it to", { sessionId: session.id });
    return null;
  }
  const customerId = typeof session.customer === "string" ? session.customer : (session.customer?.id ?? null);

  const userId = await findOrCreateAuthUser(admin, email);

  // The users row normally exists already (a database trigger creates it with the auth user). Save the Stripe
  // customer only if the account doesn't have one yet, so an existing customer's billing link is never replaced.
  const { data: row, error } = await admin
    .from("users")
    .select("stripe_customer_id")
    .eq("id", userId)
    .maybeSingle<{ stripe_customer_id: string | null }>();
  if (error) throw new DbError("read guest account", error);
  if (!row) {
    await write("create guest users row", admin.from("users").upsert({ id: userId, email, stripe_customer_id: customerId }));
  } else if (!row.stripe_customer_id && customerId) {
    await write("save guest Stripe customer", admin.from("users").update({ stripe_customer_id: customerId }).eq("id", userId));
  } else if (row.stripe_customer_id && customerId && row.stripe_customer_id !== customerId) {
    console.warn("Guest checkout: account already has a different Stripe customer; keeping the existing one", {
      sessionId: session.id,
    });
  }

  if (customerId) await stripe.customers.update(customerId, { metadata: { user_id: userId } });
  if (typeof session.subscription === "string") {
    await stripe.subscriptions.update(session.subscription, { metadata: { user_id: userId } });
  }
  return { userId, email, customerId };
}

async function findOrCreateAuthUser(admin: SupabaseClient, email: string): Promise<string> {
  const existing = await findUserIdByEmail(admin, email);
  if (existing) return existing;
  const { data, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (data?.user) return data.user.id;
  // Created by a parallel delivery of the same event a moment ago? Look again before giving up.
  const raced = await findUserIdByEmail(admin, email);
  if (raced) return raced;
  throw new Error(`Couldn't create the account for a guest checkout: ${error?.message ?? "unknown error"}`);
}

async function findUserIdByEmail(admin: SupabaseClient, email: string): Promise<string | null> {
  // public.users mirrors every auth user's email (database trigger, stored lowercase), so this is the quick path.
  // Exact match on purpose: a pattern match would treat "_" in an email as a wildcard.
  const { data, error } = await admin.from("users").select("id").eq("email", email).limit(1);
  if (error) throw new DbError("find account by email", error);
  if (data?.[0]?.id) return data[0].id as string;
  // Fallback: search auth users directly (covers rows without an email).
  for (let page = 1; page <= 50; page++) {
    const { data: list, error: listError } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (listError) throw new Error(`Couldn't list accounts: ${listError.message}`);
    const hit = list.users.find((u) => u.email?.toLowerCase() === email);
    if (hit) return hit.id;
    if (list.users.length < 200) break;
  }
  return null;
}

// Emails the guest a sign-in link that lands on onboarding. Sent once per Checkout Session: the session id is recorded
// on the Stripe customer after sending, so Stripe's retries of this event don't send it again.
async function sendWelcomeLinkOnce(
  stripe: Stripe,
  admin: SupabaseClient,
  session: Stripe.Checkout.Session,
  guest: GuestAccount,
) {
  if (guest.customerId) {
    const customer = await stripe.customers.retrieve(guest.customerId);
    if (!customer.deleted && customer.metadata?.itv_welcome_session === session.id) return;
  }
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(session.success_url ?? "https://www.tryintheirvoice.com").origin;
  const { error } = await admin.auth.signInWithOtp({
    email: guest.email,
    options: { shouldCreateUser: false, emailRedirectTo: `${appUrl}/auth/callback?next=/onboarding` },
  });
  if (error) throw new Error(`Couldn't send the welcome sign-in link: ${error.message}`);
  if (guest.customerId) {
    await stripe.customers.update(guest.customerId, { metadata: { itv_welcome_session: session.id } });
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
