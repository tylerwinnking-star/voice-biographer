import { createAdminClient } from "@/lib/supabase/admin";
import { triggerCall } from "@/lib/calls";
import { NoCallAccessError } from "@/lib/access";
import { isDueNow } from "@/lib/schedule";
import { retryStuckProcessing } from "@/lib/call-processing";
import { isDryRun } from "@/lib/dry-run";
import type { Parent } from "@/lib/types";

export const maxDuration = 300;

// Weekly scheduler. Run every 15 minutes with `Authorization: Bearer $CRON_SECRET`.
// (Vercel Cron sends GET with that header automatically, so both methods are accepted.)
// Each run also retries after-call processing that's stuck (see src/lib/call-processing.ts) and deletes old
// rate-limit counters. No separate scheduler needed.
async function run(request: Request) {
  const started = Date.now();
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const admin = createAdminClient();
  const { data: parents, error } = await admin.from("parents").select("*").eq("active", true);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Load-test dry run (never on Vercel): don't create call rows for real customers; only retries and cleanup run.
  const due = isDryRun() ? [] : (parents as Parent[]).filter((p) => isDueNow(p));
  const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60_000).toISOString();
  const results: { parentId: string; status: string; detail?: string }[] = [];

  for (const parent of due) {
    // Skip if this parent was already called this week (any attempt, incl. test calls that connected).
    const { data: recent } = await admin
      .from("calls")
      .select("id")
      .eq("parent_id", parent.id)
      .in("status", ["scheduled", "in_progress", "completed"])
      .gte("scheduled_at", sixDaysAgo)
      .limit(1);
    if (recent?.length) {
      results.push({ parentId: parent.id, status: "skipped", detail: "already called this week" });
      continue;
    }
    try {
      const { callId } = await triggerCall(admin, parent);
      results.push({ parentId: parent.id, status: "started", detail: callId });
    } catch (err) {
      // No active plan (cancelled, ended, unpaid or used up): skipped, not a failure. No call row is created.
      if (err instanceof NoCallAccessError) {
        results.push({ parentId: parent.id, status: "skipped", detail: "no active plan" });
        continue;
      }
      results.push({ parentId: parent.id, status: "failed", detail: err instanceof Error ? err.message : String(err) });
    }
  }

  // Placing calls comes first; retries get what's left of the time budget (leaving a margin before maxDuration).
  const processing = await retryStuckProcessing(admin, Math.max(0, (maxDuration - 60) * 1000 - (Date.now() - started)));

  const { error: cleanupError } = await admin
    .from("rate_limits")
    .delete()
    .lt("window_start", new Date(Date.now() - 2 * 24 * 60 * 60_000).toISOString());
  if (cleanupError) console.error("Cron: couldn't clean up old rate limits", { error: cleanupError.message });

  // Retention: free-preview leads (email, first name, topic, hashed phone/IP) are kept for 24 months, then deleted.
  // Described on /privacy. Deleting them also frees that phone number and email for another free preview.
  const { error: leadsError } = await admin
    .from("demo_leads")
    .delete()
    .lt("created_at", new Date(Date.now() - 730 * 24 * 60 * 60_000).toISOString());
  if (leadsError) console.error("Cron: couldn't delete old preview leads", { error: leadsError.message });

  return Response.json({ checked: parents.length, due: due.length, results, processing });
}

export const GET = run;
export const POST = run;
