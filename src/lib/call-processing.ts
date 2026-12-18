import type { SupabaseClient } from "@supabase/supabase-js";
import { digestTranscript, embed } from "@/lib/ai";
import { writeChapterForCall } from "@/lib/book";

// After-call AI work: summary + follow-up threads (Claude) and the summary embedding (OpenAI) used to recall past
// stories, then the call's written chapter for the book (Claude, src/lib/book.ts). Runs after the Vapi webhook has answered (Next.js after()), and again from the cron route for anything
// stuck. calls.processing_status tracks it: pending → processing → done | failed.
//
// Only one run can hold a call at a time: a run first "claims" the call with a conditional update that only succeeds
// if the status and attempt count are still what it read. A second webhook delivery or an overlapping cron run loses
// that race and does nothing.

export const MAX_PROCESSING_ATTEMPTS = 3;
export const PROCESSING_RETRY_AFTER_MS = 15 * 60_000;

type Row = {
  id: string;
  status: string;
  raw_transcript: string | null;
  summary: string | null;
  cleaned_chapter: string | null;
  processing_status: string | null;
  processing_attempts: number;
  processing_updated_at: string | null;
  parents: { name: string } | null;
};

export type ProcessResult = "done" | "failed" | "skipped";

// Claims and processes one call. `retry` lets the cron route pick up calls stuck in processing/failed, but only once
// they've been untouched for PROCESSING_RETRY_AFTER_MS.
export async function processCall(admin: SupabaseClient, callId: string, opts: { retry?: boolean } = {}): Promise<ProcessResult> {
  const { data: row, error } = await admin
    .from("calls")
    .select("id, status, raw_transcript, summary, cleaned_chapter, processing_status, processing_attempts, processing_updated_at, parents(name)")
    .eq("id", callId)
    .maybeSingle<Row>();
  if (error || !row) return "skipped";

  const stale =
    !row.processing_updated_at || Date.now() - new Date(row.processing_updated_at).getTime() >= PROCESSING_RETRY_AFTER_MS;
  const claimable =
    row.processing_status === "pending" ||
    (opts.retry && stale && (row.processing_status === "processing" || row.processing_status === "failed"));
  if (!claimable || row.processing_attempts >= MAX_PROCESSING_ATTEMPTS) return "skipped";

  const attempt = row.processing_attempts + 1;
  const { data: claimed } = await admin
    .from("calls")
    .update({ processing_status: "processing", processing_attempts: attempt, processing_updated_at: new Date().toISOString() })
    .eq("id", row.id)
    .eq("processing_status", row.processing_status)
    .eq("processing_attempts", row.processing_attempts)
    .select("id");
  if (!claimed?.length) return "skipped"; // someone else got it

  const transcript = row.raw_transcript ?? "";
  try {
    const update: Record<string, unknown> = {};
    // Already summarised (it's saved together with its embedding): don't pay for Claude or OpenAI again.
    if (row.status === "completed" && transcript.trim() && !row.summary) {
      const digest = await digestTranscript(row.parents?.name ?? "the storyteller", transcript);
      const embedding = await embed(digest?.summary ?? transcript);
      if (digest) Object.assign(update, { summary: digest.summary, follow_ups: digest.follow_ups });
      if (embedding) update.embedding = embedding;
    }
    const { error: saveError } = await admin
      .from("calls")
      .update({ ...update, processing_status: "done", processing_updated_at: new Date().toISOString(), processing_error: null })
      .eq("id", row.id);
    if (saveError) throw new Error(`Couldn't save results: ${saveError.message}`);
  } catch (err) {
    const message = (err instanceof Error ? err.message : String(err)).slice(0, 300);
    console.error(`Call processing failed (attempt ${attempt}/${MAX_PROCESSING_ATTEMPTS})`, { callId: row.id, message });
    await admin
      .from("calls")
      .update({ processing_status: "failed", processing_updated_at: new Date().toISOString(), processing_error: message })
      .eq("id", row.id);
    return "failed";
  }

  // The written chapter comes last, once the summary is safely saved. It never fails call processing: if it doesn't
  // work now, it's written when the owner next opens their book.
  if (row.status === "completed" && transcript.trim() && row.cleaned_chapter == null) {
    await writeChapterForCall(admin, { id: row.id, storyteller: row.parents?.name ?? "the storyteller", transcript });
  }
  return "done";
}

// Cron: retry calls whose processing is pending, failed or stuck for 15+ minutes, with attempts left. Stops when the
// time budget runs out so the cron request itself finishes in time.
export async function retryStuckProcessing(admin: SupabaseClient, budgetMs: number) {
  const started = Date.now();
  const cutoff = new Date(Date.now() - PROCESSING_RETRY_AFTER_MS).toISOString();
  const { data: stuck, error } = await admin
    .from("calls")
    .select("id")
    .in("processing_status", ["pending", "processing", "failed"])
    .lt("processing_attempts", MAX_PROCESSING_ATTEMPTS)
    .lt("processing_updated_at", cutoff)
    .order("processing_updated_at")
    .limit(10);
  if (error) return { error: error.message };

  const results: { callId: string; result: ProcessResult }[] = [];
  for (const { id } of stuck ?? []) {
    if (Date.now() - started > budgetMs) break;
    results.push({ callId: id, result: await processCall(admin, id, { retry: true }) });
  }
  return { found: stuck?.length ?? 0, results };
}
