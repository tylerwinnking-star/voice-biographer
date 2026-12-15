import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";
import { withinLimits } from "@/lib/rate-limit";

// POST /api/billing/portal (the dashboard's "Manage billing or cancel" button) → Stripe's customer portal, where
// subscribers update their card, see invoices and cancel. Needs the portal turned on in the Stripe dashboard
// (Settings → Billing → Customer portal); if it isn't, the dashboard shows a friendly message instead.
export async function POST(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
  const back = (state: string) => NextResponse.redirect(new URL(`/dashboard?billing=${state}#billing`, appUrl), 303);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", appUrl), 303);

  if (!(await withinLimits([{ name: "portal:user", id: user.id, max: 10, windowSeconds: 600 }]))) {
    return back("busy");
  }

  // RLS: users can read only their own row.
  const { data: row } = await supabase
    .from("users")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle<{ stripe_customer_id: string | null }>();
  if (!row?.stripe_customer_id) return back("none");

  try {
    const session = await getStripe().billingPortal.sessions.create({
      customer: row.stripe_customer_id,
      return_url: `${appUrl}/dashboard#billing`,
    });
    return NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error("Billing portal: couldn't create a session", { message: (err as Error).message });
    return back("unavailable");
  }
}
