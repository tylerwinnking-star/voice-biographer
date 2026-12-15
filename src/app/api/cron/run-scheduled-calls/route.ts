import { createAdminClient } from "@/lib/supabase/admin";
import { OutsideCallingHoursError, triggerCall } from "@/lib/calls";
import { isAllowedScheduleTime } from "@/lib/calling-hours";
import { timingSafeEqual } from "crypto";
import { deleteVapiCall } from "@/lib/voice/vapi-admin";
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
// Constant-time comparison, so the secret can't be guessed from response timing.
function secretMatches(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function run(request: Request) {
  const started = Date.now();
  const secret = process.env.CRON_SECRET;
  if (!secret || !secretMatches(request.headers.get("authorization"), `Bearer ${secret}`)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const admin = createAdminClient();
  // Never people who asked not to be called (they're also inactive; this is a second guard).
  const { data: parents, error } = await admin.from("parents").select("*").eq("active", true).is("opted_out_at", null);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Load-test dry run (never on Vercel): don't create call rows for real customers; only retries and cleanup run.
  const due = isDryRun() ? [] : (parents as Parent[]).filter((p) => isDueNow(p));
  const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60_000).toISOString();
  const results: { parentId: string; status: string; detail?: string }[] = [];

  for (const parent of due) {
    // Only scheduled times inside calling hours (9:00 AM–7:45 PM); older rows with another time wait until it's changed.
    if (!isAllowedScheduleTime(parent.call_time.slice(0, 5))) {
      results.push({ parentId: parent.id, status: "skipped", detail: "scheduled time outside calling hours" });
      continue;
    }
    // Every attempt in the last 6 days counts, including failed and no-answer ones (and test calls). A call that
    // connected (or is under way) means done for the week; otherwise one retry is allowed, so at most 2 attempts a
    // week and never more than 2 in the hour-long calling window.
    const { data: recent } = await admin
      .from("calls")
      .select("status")
      .eq("parent_id", parent.id)
      .gte("scheduled_at", sixDaysAgo)
      .limit(10);
    const attempts = recent ?? [];
    if (attempts.some((c) => ["scheduled", "in_progress", "completed"].includes(c.status))) {
      results.push({ parentId: parent.id, status: "skipped", detail: "already called this week" });
      continue;
    }
    if (attempts.length >= 2) {
      results.push({ parentId: parent.id, status: "skipped", detail: "already tried twice this week" });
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
      if (err instanceof OutsideCallingHoursError) {
        results.push({ parentId: parent.id, status: "skipped", detail: "outside calling hours" });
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

  // Free previews: delete the recording and transcript at Vapi after 30 days (we never stored them ourselves). Up to
  // 25 a run, oldest first; a failure is retried next run. Described on /privacy.
  const { data: oldDemos, error: demosError } = await admin
    .from("demo_leads")
    .select("id, provider_call_id")
    .not("provider_call_id", "is", null)
    .is("vapi_deleted_at", null)
    .lt("created_at", new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString())
    .order("created_at", { ascending: true })
    .limit(25);
  if (demosError) console.error("Cron: couldn't list old preview calls", { error: demosError.message });
  let demoRecordingsDeleted = 0;
  for (const d of oldDemos ?? []) {
    if (!(await deleteVapiCall(d.provider_call_id as string))) continue;
    const { error: markError } = await admin.from("demo_leads").update({ vapi_deleted_at: new Date().toISOString() }).eq("id", d.id);
    if (!markError) demoRecordingsDeleted++;
  }

  // The Stripe event log only needs to outlast Stripe's 3-day retry window; keep 30 days.
  const { error: eventsError } = await admin
    .from("stripe_events")
    .delete()
    .lt("processed_at", new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString());
  if (eventsError) console.error("Cron: couldn't clean up the Stripe event log", { error: eventsError.message });

  return Response.json({ checked: parents.length, due: due.length, results, processing, demoRecordingsDeleted });
}

export const GET = run;
export const POST = run;
