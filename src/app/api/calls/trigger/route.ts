import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { triggerCall } from "@/lib/calls";
import type { Parent } from "@/lib/types";

// POST /api/calls/trigger { parentId } → place a call right now ("Test Call Now").
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });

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
  if (active?.length) return Response.json({ error: "A call is already in progress." }, { status: 409 });

  try {
    const result = await triggerCall(admin, parent);
    return Response.json(result);
  } catch (err) {
    console.error("Test call failed", err);
    return Response.json({ error: err instanceof Error ? err.message : "Call failed." }, { status: 502 });
  }
}
