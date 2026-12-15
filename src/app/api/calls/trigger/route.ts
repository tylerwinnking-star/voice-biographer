import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CallInProgressError, triggerCall } from "@/lib/calls";
import { NoCallAccessError } from "@/lib/access";
import { clientIp, tooManyRequests, withinLimits } from "@/lib/rate-limit";
import { dryRunHeaders } from "@/lib/dry-run";
import type { Parent } from "@/lib/types";

export const maxDuration = 60;

// POST /api/calls/trigger { parentId } → place a call right now ("Test Call Now").
// Limits: 5 per account and 20 per network every 10 minutes (on top of "one call in progress at a time").
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401, headers: dryRunHeaders() });

  const allowed = await withinLimits([
    { name: "trigger:user", id: user.id, max: 5, windowSeconds: 600 },
    { name: "trigger:ip", id: clientIp(request), max: 20, windowSeconds: 600 },
  ]);
  if (!allowed) return tooManyRequests("You've started a lot of test calls. Please wait a few minutes and try again.");

  const { parentId } = (await request.json().catch(() => ({}))) as { parentId?: string };
  if (!parentId) return Response.json({ error: "parentId is required." }, { status: 400 });

  // RLS: this only returns the parent if it belongs to the signed-in user.
  const { data: parent } = await supabase.from("parents").select("*").eq("id", parentId).single<Parent>();
  if (!parent) return Response.json({ error: "Parent not found." }, { status: 404 });

  const admin = createAdminClient();
  const { data: active } = await admin
    .from("calls")
    .select("id")
    .eq("parent_id", parent.id)
    .in("status", ["scheduled", "in_progress"])
    .gte("scheduled_at", new Date(Date.now() - 20 * 60_000).toISOString())
    .limit(1);
  if (active?.length) {
    return Response.json({ error: "A call is already in progress." }, { status: 409, headers: dryRunHeaders() });
  }

  try {
    const result = await triggerCall(admin, parent);
    return Response.json(result, { headers: dryRunHeaders() });
  } catch (err) {
    if (err instanceof CallInProgressError) {
      return Response.json({ error: err.message }, { status: 409, headers: dryRunHeaders() });
    }
    if (err instanceof NoCallAccessError) {
      return Response.json({ error: err.message }, { status: 402, headers: dryRunHeaders() });
    }
    console.error("Test call failed", err);
    return Response.json({ error: err instanceof Error ? err.message : "Call failed." }, { status: 502 });
  }
}
