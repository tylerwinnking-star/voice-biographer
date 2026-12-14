import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Supabase magic links land here. Links requested in the browser (/login) carry a one-time code that we exchange for
// a session; links our server sends carry the session in the URL fragment and are finished by /auth/welcome.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/onboarding";
  // Only allow same-site relative redirects.
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/onboarding";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  } else if (!searchParams.get("error")) {
    // No code: a link our server sent (e.g. the welcome link after guest checkout) carries the session in the URL
    // fragment, which only the browser can read. Browsers keep the fragment across this redirect.
    return NextResponse.redirect(new URL(`/auth/welcome?next=${encodeURIComponent(next)}`, origin));
  }

  return NextResponse.redirect(new URL("/login?error=auth", origin));
}
