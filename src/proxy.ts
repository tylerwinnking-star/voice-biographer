import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { OFFER_COOKIE, offerCookieOptions, offerEnabled, signOffer, verifyOffer } from "@/lib/offer";

// Keeps the Supabase auth session fresh on every page request, and gives each new visitor their Monthly offer
// window (a signed cookie; see src/lib/offer.ts). A valid existing offer cookie is never replaced.
export async function proxy(request: NextRequest) {
  // Set on the request first, so this same page render already sees the new window.
  let newOffer: string | null = null;
  if (offerEnabled() && !(await verifyOffer(request.cookies.get(OFFER_COOKIE)?.value))) {
    newOffer = await signOffer(Date.now());
    request.cookies.set(OFFER_COOKIE, newOffer);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  await supabase.auth.getUser();
  // After getUser(): Supabase's setAll may have replaced `response`, so set the cookie on the final one.
  if (newOffer) response.cookies.set(OFFER_COOKIE, newOffer, offerCookieOptions);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/stripe/webhook|api/vapi/webhook|api/cron|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
