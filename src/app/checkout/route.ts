import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PLANS, getStripe, isPlan } from "@/lib/stripe";

// GET /checkout?plan=calls_3|monthly|gift_annual → redirects to Stripe Checkout (or to /login first).
// Retired plans (weekly) and unknown plans go back to the pricing section to pick a current plan.
export async function GET(request: NextRequest) {
  const plan = request.nextUrl.searchParams.get("plan");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
  if (!isPlan(plan) || PLANS[plan].retired) return NextResponse.redirect(new URL("/#pricing", appUrl));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL(`/login?plan=${plan}`, appUrl));

  const stripe = getStripe();
  const admin = createAdminClient();

  // Reuse the user's Stripe customer, or create one and save it.
  const { data: profile } = await admin.from("users").select("stripe_customer_id").eq("id", user.id).single();
  let customerId: string | null = profile?.stripe_customer_id ?? null;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
    customerId = customer.id;
    await admin.from("users").upsert({ id: user.id, email: user.email, stripe_customer_id: customerId });
  }

  const { priceEnv, mode, trialDays } = PLANS[plan];
  if (!process.env.STRIPE_SECRET_KEY || !process.env[priceEnv]) {
    return new Response(`Checkout isn't set up yet: add STRIPE_SECRET_KEY and ${priceEnv}.`, { status: 503 });
  }
  const session = await stripe.checkout.sessions.create({
    mode,
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price: process.env[priceEnv]!, quantity: 1 }],
    metadata: { user_id: user.id, plan },
    ...(mode === "subscription" && {
      subscription_data: { ...(trialDays && { trial_period_days: trialDays }), metadata: { user_id: user.id, plan } },
    }),
    success_url: `${appUrl}/onboarding?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/#pricing`,
  });

  return NextResponse.redirect(session.url!, 303);
}
