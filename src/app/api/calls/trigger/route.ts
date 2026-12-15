import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { OutsideCallingHoursError, CallInProgressError, triggerCall } from "@/lib/calls";
import { NoCallAccessError } from "@/lib/access";
import { clientIp, tooManyRequests, withinLimits } from "@/lib/rate-limit";
import { dryRunHeaders } from "@/lib/dry-run";
import type { Parent } from "@/lib/types";

export const maxDuration = 60;

// POST /api/calls/trigger { parentId } → place a call right now ("Test Call Now").
// Needs an active plan (src/lib/access.ts), except for accounts in ADMIN_EMAILS, who still get every rate limit.
// Limits: 5 per account and 20 per network every 10 minutes, 3 per storyteller and 10 per account a day, and one call
// in progress at a time (a call stuck for more than 30 minutes no longer counts).

function isAdmin(email: string | undefined) {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return admins.includes(email.toLowerCase());
}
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
  if (parent.opted_out_at) {
    return Response.json({ error: `${parent.name} asked not to be called again.` }, { status: 409, headers: dryRunHeaders() });
  }
  if (!parent.active) {
    return Response.json({ error: "Weekly calls are paused. Resume them to place a call." }, { status: 409, headers: dryRunHeaders() });
  }

  const daily = await withinLimits([
    { name: "trigger:parent-day", id: parent.id, max: 3, windowSeconds: 86_400 },
    { name: "trigger:user-day", id: user.id, max: 10, windowSeconds: 86_400 },
  ]);
  if (!daily) return tooManyRequests("That's the most test calls for today. Please try again tomorrow.", 3600);

  const admin = createAdminClient();
  const { data: active } = await admin
    .from("calls")
    .select("id")
    .eq("parent_id", parent.id)
    .in("status", ["scheduled", "in_progress"])
    .gte("scheduled_at", new Date(Date.now() - 30 * 60_000).toISOString())
    .limit(1);
  if (active?.length) {
    return Response.json({ error: "A call is already in progress." }, { status: 409, headers: dryRunHeaders() });
  }

  try {
    const result = await triggerCall(admin, parent, { skipPlanCheck: isAdmin(user.email) });
    return Response.json(result, { headers: dryRunHeaders() });
  } catch (err) {
    if (err instanceof CallInProgressError) {
      return Response.json({ error: err.message }, { status: 409, headers: dryRunHeaders() });
    }
    if (err instanceof NoCallAccessError) {
      return Response.json({ error: err.message }, { status: 402, headers: dryRunHeaders() });
    }
    if (err instanceof OutsideCallingHoursError) {
      return Response.json({ error: err.message }, { status: 409, headers: dryRunHeaders() });
    }
    // Never show the provider's raw error text to the family; it's in the server log.
    console.error("Test call failed", { error: err instanceof Error ? err.message : String(err) });
    return Response.json({ error: "We couldn't start the call. Please try again in a few minutes." }, { status: 502 });
  }
}
