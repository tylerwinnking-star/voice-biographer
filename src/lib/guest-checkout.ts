import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";

// Guest checkout: someone paid without being signed in. Both the Stripe webhook and /checkout/success use these
// helpers, in either order or at the same time. Supabase allows one account per email, so they can never create two
// accounts: whichever runs second finds the account the first one created.

export type GuestAccount = {
  userId: string;
  email: string;
  customerId: string | null;
  // True only when the account was created for this exact Checkout Session (not an account that already existed for
  // this email). Only then may /checkout/success sign the buyer in: Stripe doesn't verify that the buyer owns the
  // email they typed, so an existing account must still be reached through its own email (/login).
  createdForThisCheckout: boolean;
};

export function guestEmail(session: Stripe.Checkout.Session): string | null {
  return session.customer_details?.email?.trim().toLowerCase() || null;
}

export function sessionCustomerId(session: Stripe.Checkout.Session): string | null {
  return typeof session.customer === "string" ? session.customer : (session.customer?.id ?? null);
}

// Finds or creates the account for a guest checkout, saves the Stripe customer on it (never replacing one the account
// already has), and stamps user_id onto the Stripe customer and subscription so later subscription events resolve the
// account. Safe to run more than once and concurrently.
export async function resolveGuestAccount(
  stripe: Stripe,
  admin: SupabaseClient,
  session: Stripe.Checkout.Session,
): Promise<GuestAccount | null> {
  const email = guestEmail(session);
  if (!email) return null;
  const customerId = sessionCustomerId(session);

  const userId = await findOrCreateAuthUser(admin, email, session.id);

  const { data: authUser, error: getError } = await admin.auth.admin.getUserById(userId);
  if (getError) throw new Error(`Couldn't read the guest account: ${getError.message}`);
  const createdForThisCheckout = authUser.user?.app_metadata?.created_by_checkout === session.id;

  // The users row normally exists already (a database trigger creates it with the auth user).
  const { data: row, error } = await admin
    .from("users")
    .select("stripe_customer_id")
    .eq("id", userId)
    .maybeSingle<{ stripe_customer_id: string | null }>();
  if (error) throw new Error(`Couldn't read the guest users row: ${error.message}`);
  if (!row) {
    const { error: upsertError } = await admin.from("users").upsert({ id: userId, email, stripe_customer_id: customerId });
    if (upsertError) throw new Error(`Couldn't create the guest users row: ${upsertError.message}`);
  } else if (!row.stripe_customer_id && customerId) {
    const { error: updateError } = await admin.from("users").update({ stripe_customer_id: customerId }).eq("id", userId);
    if (updateError) throw new Error(`Couldn't save the guest Stripe customer: ${updateError.message}`);
  } else if (row.stripe_customer_id && customerId && row.stripe_customer_id !== customerId) {
    console.warn("Guest checkout: account already has a different Stripe customer; keeping the existing one", {
      sessionId: session.id,
    });
  }

  if (customerId) await stripe.customers.update(customerId, { metadata: { user_id: userId } });
  if (typeof session.subscription === "string") {
    await stripe.subscriptions.update(session.subscription, { metadata: { user_id: userId } });
  }
  return { userId, email, customerId, createdForThisCheckout };
}

async function findOrCreateAuthUser(admin: SupabaseClient, email: string, sessionId: string): Promise<string> {
  const existing = await findUserIdByEmail(admin, email);
  if (existing) return existing;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    app_metadata: { created_by_checkout: sessionId },
  });
  if (data?.user) return data.user.id;
  // Created a moment ago by the webhook or the success page running at the same time? Look again.
  const raced = await findUserIdByEmail(admin, email);
  if (raced) return raced;
  throw new Error(`Couldn't create the account for a guest checkout: ${error?.message ?? "unknown error"}`);
}

async function findUserIdByEmail(admin: SupabaseClient, email: string): Promise<string | null> {
  // public.users mirrors every auth user's email (database trigger, stored lowercase), so this is the quick path.
  // Exact match on purpose: a pattern match would treat "_" in an email as a wildcard.
  const { data, error } = await admin.from("users").select("id").eq("email", email).limit(1);
  if (error) throw new Error(`Couldn't look up the account by email: ${error.message}`);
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
