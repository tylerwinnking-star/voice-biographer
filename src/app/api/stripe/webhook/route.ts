import type Stripe from "stripe";
import { CALL_PACK_SIZE, getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

// Stripe → us. Keeps users.subscription_status / plan in sync.
// Paid users are sent to /onboarding by Checkout's success_url; this handler records the payment.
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

  const admin = createAdminClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const userId = session.client_reference_id ?? session.metadata?.user_id;
      if (!userId) break;

      if (session.mode === "subscription" && typeof session.subscription === "string") {
        const sub = await stripe.subscriptions.retrieve(session.subscription);
        await admin.from("users").update(subscriptionFields(sub)).eq("id", userId);
      } else if (session.mode === "payment" && session.payment_status === "paid" && session.metadata?.plan === "calls_3") {
        // 3-call pack: one payment, 3 calls, never renews. Setting (not adding) the count keeps Stripe's retried
        // deliveries of this event from granting extra calls. The 1-year expiry is a safety limit.
        const oneYear = new Date();
        oneYear.setFullYear(oneYear.getFullYear() + 1);
        await admin
          .from("users")
          .update({
            subscription_status: "active",
            plan: "calls_3",
            calls_remaining: CALL_PACK_SIZE,
            current_period_end: oneYear.toISOString(),
          })
          .eq("id", userId);
      } else if (session.mode === "payment" && session.payment_status === "paid") {
        // Gift pass: one payment, one year of access, no auto-renew.
        const oneYear = new Date();
        oneYear.setFullYear(oneYear.getFullYear() + 1);
        await admin
          .from("users")
          .update({ subscription_status: "active", plan: "gift_annual", current_period_end: oneYear.toISOString() })
          .eq("id", userId);
      }
      break;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      await admin.from("users").update(subscriptionFields(sub)).eq("stripe_customer_id", customerId);
      break;
    }
  }

  return Response.json({ received: true });
}

function subscriptionFields(sub: Stripe.Subscription) {
  const periodEnd = sub.items.data[0]?.current_period_end;
  return {
    subscription_status: sub.status, // trialing | active | past_due | canceled | ...
    plan: sub.metadata?.plan === "weekly" ? "weekly" : "monthly",
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  };
}
