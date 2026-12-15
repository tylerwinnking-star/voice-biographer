import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { freshRecordingUrl } from "@/lib/voice/vapi-admin";
import { withinLimits } from "@/lib/rate-limit";

// GET /api/recordings/<callId>: plays a call recording. Signed-in family only, and only their own calls (the calls
// table's RLS returns a row only to its owner). Stored recording addresses can't be opened without a signature, so this
// asks Vapi for a fresh, short-lived (about 30 minutes) signed link and redirects to it. Never cached.
export async function GET(request: NextRequest, ctx: RouteContext<"/api/recordings/[callId]">) {
  const { callId } = await ctx.params;
  const noStore = { "Cache-Control": "private, no-store" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", request.nextUrl.origin), { status: 303, headers: noStore });
  if (!/^[0-9a-f-]{36}$/i.test(callId)) return new Response("Not found", { status: 404, headers: noStore });
  if (!(await withinLimits([{ name: "recording:user", id: user.id, max: 60, windowSeconds: 600 }]))) {
    return new Response("Too many requests. Please wait a few minutes.", { status: 429, headers: noStore });
  }

  const { data: call } = await supabase
    .from("calls")
    .select("provider_call_id, audio_url")
    .eq("id", callId)
    .maybeSingle<{ provider_call_id: string | null; audio_url: string | null }>();
  if (!call?.provider_call_id || !call.audio_url) return new Response("Not found", { status: 404, headers: noStore });

  const url = await freshRecordingUrl(call.provider_call_id).catch(() => null);
  if (!url) return new Response("This recording isn't available right now. Please try again later.", { status: 502, headers: noStore });
  return NextResponse.redirect(url, { status: 302, headers: noStore });
}
