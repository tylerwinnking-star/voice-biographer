import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PLANS, getStripe, isPlan } from "@/lib/stripe";
import { clientIp, withinLimits } from "@/lib/rate-limit";

export const maxDuration = 30;

// GET /checkout?plan=calls_3|monthly|gift_annual → redirects straight to Stripe Checkout.
// Signed-in users check out as their account (their Stripe customer). Visitors who aren't signed in check out as
// guests: Stripe collects their email, and /checkout/success (plus the webhook) creates their account and signs them in.
// Retired plans (weekly) and unknown plans go back to the pricing section to pick a current plan.
export async function GET(request: NextRequest) {
  const plan = request.nextUrl.searchParams.get("plan");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
  if (!isPlan(plan) || PLANS[plan].retired) return NextResponse.redirect(new URL("/#pricing", appUrl));

  // Each visit creates a Stripe Checkout Session, so cap it per network: 30 every 10 minutes.
  if (!(await withinLimits([{ name: "checkout:ip", id: clientIp(request), max: 30, windowSeconds: 600 }]))) {
    return new Response("Too many checkout attempts from this network. Please wait a few minutes and try again.", {
      status: 429,
      headers: { "Retry-After": "600" },
    });
  }

  const { priceEnv, mode, trialDays } = PLANS[plan];
  if (!process.env.STRIPE_SECRET_KEY || !process.env[priceEnv]) {
    return new Response(`Checkout isn't set up yet: add STRIPE_SECRET_KEY and ${priceEnv}.`, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const stripe = getStripe();
  let accountFields: Pick<Stripe.Checkout.SessionCreateParams, "customer" | "client_reference_id" | "customer_creation">;
  let metadata: Record<string, string>;
  let successPath: string;
  let hadSubscription = false;

  if (user) {
    // Reuse the user's Stripe customer, or create one and save it.
    const admin = createAdminClient();
    const { data: profile } = await admin.from("users").select("stripe_customer_id").eq("id", user.id).single();
    let customerId: string | null = profile?.stripe_customer_id ?? null;
    if (!customerId) {
      const customer = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
      customerId = customer.id;
      await admin.from("users").upsert({ id: user.id, email: user.email, stripe_customer_id: customerId });
    }
    accountFields = { customer: customerId, client_reference_id: user.id };
    // One free trial per account: skip it if this customer has ever had a subscription (any status).
    if (mode === "subscription" && trialDays) {
      const past = await stripe.subscriptions.list({ customer: customerId, status: "all", limit: 1 });
      if (past.data.length > 0) hadSubscription = true;
    }
    metadata = { user_id: user.id, plan };
    successPath = "/onboarding";
  } else {
    // Guest: no account yet. Stripe asks for the email; one-time payments still get a Stripe customer.
    accountFields = mode === "payment" ? { customer_creation: "always" } : {};
    metadata = { plan, guest: "true" };
    successPath = "/checkout/success";
  }

  const session = await stripe.checkout.sessions.create({
    mode,
    ...accountFields,
    line_items: [{ price: process.env[priceEnv]!, quantity: 1 }],
    metadata,
    // Renewal terms on Stripe's page too, right above the pay button.
    custom_text: {
      submit: {
        message:
          mode === "subscription"
            ? `${hadSubscription ? "Billed $23 today, then" : "Free for 7 days, then"} renews automatically at $23/month until you cancel. Cancel anytime online from your In Their Voice dashboard (Plan and billing).`
            : "One-time payment. It never renews.",
      },
    },
    // "I agree to the Terms of Service" checkbox on Stripe's page. Needs a Terms of Service URL in the Stripe account
    // (Settings → Public details), or Stripe rejects the session, so it's switched on with STRIPE_TERMS_CONSENT=true.
    ...(process.env.STRIPE_TERMS_CONSENT === "true" && { consent_collection: { terms_of_service: "required" as const } }),
    ...(mode === "subscription" && {
      subscription_data: { ...(trialDays && !hadSubscription && { trial_period_days: trialDays }), metadata },
    }),
    success_url: `${appUrl}${successPath}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/#pricing`,
  });

  return NextResponse.redirect(session.url!, 303);
}
