import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { resolveGuestAccount, sessionCustomerId } from "@/lib/guest-checkout";
import { clientIp, withinLimits } from "@/lib/rate-limit";

export const maxDuration = 30;

// GET /checkout/success?session_id=cs_… : where Stripe sends a guest after paying. Creates (or finds) their account
// and signs them in right here, with no email, then continues to onboarding.
//
// Safety rules (otherwise: /login with "You're all set, sign in with your email"):
// - a completed, paid (or trial) guest Checkout Session from our Stripe account;
// - within 1 hour of completing checkout;
// - each session signs in once (recorded on the Stripe customer before signing in);
// - only an account created for this checkout. If the email already had an account, the buyer must sign in through
//   that email: Stripe doesn't verify that the buyer owns the address they typed.
const MAX_AGE_SECONDS = 60 * 60;

export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
  const toLogin = () => NextResponse.redirect(new URL("/login?notice=paid", appUrl));
  const sessionId = request.nextUrl.searchParams.get("session_id") ?? "";
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return toLogin();
  // Signs people in, so cap it per network (20 every 10 minutes). Over the limit: sign in by email instead.
  if (!(await withinLimits([{ name: "checkout-success:ip", id: clientIp(request), max: 20, windowSeconds: 600 }]))) {
    return toLogin();
  }

  const supabase = await createClient();
  const {
    data: { user: signedIn },
  } = await supabase.auth.getUser();
  if (signedIn) return NextResponse.redirect(new URL("/onboarding", appUrl));

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
    if (session.status !== "complete" || !paid || session.metadata?.guest !== "true") return toLogin();

    if (Date.now() / 1000 - (await completedAt(stripe, session)) > MAX_AGE_SECONDS) return toLogin();

    const customerId = sessionCustomerId(session);
    if (!customerId) return toLogin();
    const customer = await stripe.customers.retrieve(customerId);
    if (customer.deleted || customer.metadata?.itv_signin_session === session.id) return toLogin(); // already used

    const admin = createAdminClient();
    const account = await resolveGuestAccount(stripe, admin, session);
    if (!account?.createdForThisCheckout) return toLogin();

    // Use it up before signing in, so the same link can't sign anyone in again.
    await stripe.customers.update(customerId, { metadata: { itv_signin_session: session.id } });

    // Sign in on this request: make a one-time magic-link token (nothing is emailed) and redeem it straight away
    // with the cookie-based client, which sets the session cookies on this response.
    const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email: account.email });
    if (linkError || !link.properties?.hashed_token) throw new Error(`generateLink failed: ${linkError?.message ?? "no token"}`);
    const { error: verifyError } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: link.properties.hashed_token });
    if (verifyError) throw new Error(`verifyOtp failed: ${verifyError.message}`);

    return NextResponse.redirect(new URL("/onboarding", appUrl));
  } catch (err) {
    console.error("Guest checkout sign-in failed; sending to /login", {
      sessionId,
      error: err instanceof Error ? err.message : String(err),
    });
    return toLogin();
  }
}

// When the buyer finished checkout (Unix seconds). Stripe doesn't record this on the session itself, so use the
// subscription or payment it created; fall back to when the session was opened.
async function completedAt(stripe: Stripe, session: Stripe.Checkout.Session): Promise<number> {
  if (typeof session.subscription === "string") return (await stripe.subscriptions.retrieve(session.subscription)).created;
  if (typeof session.payment_intent === "string") return (await stripe.paymentIntents.retrieve(session.payment_intent)).created;
  return session.created;
}
