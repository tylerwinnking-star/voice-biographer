import type { SupabaseClient } from "@supabase/supabase-js";
import { after } from "next/server";
import { writeChapter } from "@/lib/ai";
import { isDryRun } from "@/lib/dry-run";

// The book: each completed call becomes a written chapter (calls.cleaned_chapter + calls.chapter_title).
//   cleaned_chapter null  → not written yet. The book shows the summary, or the transcript, until it is.
//   cleaned_chapter ""    → the call had no story to write up; it's left out of the book.
//   chapter_attempted_at  → when writing last started. One writer per call at a time; failures retry after 10 minutes.
// Needs migration 20261218000000_book_chapters.sql. Until it has run, chapters aren't written, and the book falls back
// to summaries and transcripts.

export const CHAPTER_RETRY_AFTER_MS = 10 * 60_000;
// A chapter claimed this recently counts as "being written" on the book page.
export const CHAPTER_WRITING_WINDOW_MS = 3 * 60_000;

type BookRow = {
  id: string;
  parent_id: string;
  completed_at: string | null;
  scheduled_at: string;
  raw_transcript: string | null;
  summary: string | null;
  cleaned_chapter: string | null;
  chapter_title: string | null;
  chapter_attempted_at: string | null;
};

export type BookChapter = {
  callId: string;
  parentId: string;
  number: number;
  date: string; // ISO
  title: string;
  paragraphs: string[];
  // "chapter": the written chapter. "summary"/"transcript": shown until the chapter is written.
  source: "chapter" | "summary" | "transcript";
  needsWriting: boolean; // has a transcript but no chapter yet
  attemptedAt: string | null;
};

const BASE_COLUMNS = "id, parent_id, completed_at, scheduled_at, raw_transcript, summary, cleaned_chapter";
const NEW_COLUMNS = "chapter_title, chapter_attempted_at";

// Completed calls for these storytellers, oldest first, numbered per storyteller as chapters. Pass the signed-in
// user's client (RLS limits it to their own calls) after checking they own the storytellers.
export async function loadBookChapters(
  supabase: SupabaseClient,
  parentIds: string[],
  opts: { storytellerFirstName?: (parentId: string) => string } = {},
): Promise<BookChapter[]> {
  if (!parentIds.length) return [];
  const query = (columns: string) =>
    supabase
      .from("calls")
      .select(columns)
      .in("parent_id", parentIds)
      .eq("status", "completed")
      .not("raw_transcript", "is", null) // calls without permission have their transcript removed: never in the book
      .or("cleaned_chapter.is.null,cleaned_chapter.neq.") // "" = no story in this call
      .order("completed_at", { ascending: true, nullsFirst: false })
      .order("scheduled_at", { ascending: true })
      .limit(500);

  let { data, error } = await query(`${BASE_COLUMNS}, ${NEW_COLUMNS}`).returns<BookRow[]>();
  if (error?.code === "42703") {
    // The book migration hasn't run yet: read without the new columns.
    ({ data, error } = await query(BASE_COLUMNS).returns<BookRow[]>());
  }
  if (error) throw new Error(`Couldn't load the book: ${error.message}`);

  const counters = new Map<string, number>();
  return (data ?? []).map((row) => {
    const number = (counters.get(row.parent_id) ?? 0) + 1;
    counters.set(row.parent_id, number);
    const date = row.completed_at ?? row.scheduled_at;
    const firstName = opts.storytellerFirstName?.(row.parent_id) ?? "Storyteller";

    let source: BookChapter["source"] = "chapter";
    let paragraphs: string[];
    if (row.cleaned_chapter?.trim()) {
      paragraphs = toParagraphs(row.cleaned_chapter);
    } else if (row.summary?.trim()) {
      source = "summary";
      paragraphs = toParagraphs(row.summary);
    } else {
      source = "transcript";
      paragraphs = (row.raw_transcript ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) =>
          line.replace(/^(AI|Assistant|Bot):\s*/i, "Biographer: ").replace(/^User:\s*/i, `${firstName}: `),
        );
    }

    return {
      callId: row.id,
      parentId: row.parent_id,
      number,
      date,
      title: (source === "chapter" && row.chapter_title?.trim()) || `The call of ${longDate(date)}`,
      paragraphs,
      source,
      needsWriting: row.cleaned_chapter == null,
      attemptedAt: row.chapter_attempted_at ?? null,
    };
  });
}

function toParagraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

export function longDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

// Whether chapters can be written right now (Claude configured, not a load-test dry run).
export function chapterWritingAvailable() {
  return Boolean(process.env.ANTHROPIC_API_KEY) && !isDryRun();
}

// Claims a call for chapter writing: succeeds only if it has no chapter and nobody started one in the last
// CHAPTER_RETRY_AFTER_MS. Returns false if someone else holds it, or the book migration hasn't run.
export async function claimChapter(admin: SupabaseClient, callId: string): Promise<boolean> {
  const cutoff = new Date(Date.now() - CHAPTER_RETRY_AFTER_MS).toISOString();
  const { data, error } = await admin
    .from("calls")
    .update({ chapter_attempted_at: new Date().toISOString() })
    .eq("id", callId)
    .is("cleaned_chapter", null)
    .or(`chapter_attempted_at.is.null,chapter_attempted_at.lt.${cutoff}`)
    .select("id");
  if (error) {
    if (error.code !== "42703") console.error("Couldn't claim a chapter", { callId, error: error.message });
    return false;
  }
  return Boolean(data?.length);
}

export type ChapterResult = "written" | "no_story" | "unavailable" | "failed";

// Writes and saves the chapter for a call that has already been claimed. Never throws.
export async function writeClaimedChapter(
  admin: SupabaseClient,
  call: { id: string; storyteller: string; transcript: string },
): Promise<ChapterResult> {
  try {
    const written = await writeChapter(call.storyteller, call.transcript);
    if (!written) return "unavailable";
    const { error } = await admin
      .from("calls")
      .update(
        written.hasStory
          ? { cleaned_chapter: written.chapter, chapter_title: written.title }
          : { cleaned_chapter: "", chapter_title: null },
      )
      .eq("id", call.id)
      .is("cleaned_chapter", null); // never overwrite a chapter that's already there
    if (error) throw new Error(error.message);
    return written.hasStory ? "written" : "no_story";
  } catch (err) {
    const message = (err instanceof Error ? err.message : String(err)).slice(0, 300);
    console.error("Chapter writing failed", { callId: call.id, message });
    return "failed";
  }
}

// Claim, then write. Used by call processing right after the summary.
export async function writeChapterForCall(
  admin: SupabaseClient,
  call: { id: string; storyteller: string; transcript: string },
): Promise<ChapterResult | "skipped"> {
  if (!chapterWritingAvailable() || !call.transcript.trim()) return "unavailable";
  if (!(await claimChapter(admin, call.id))) return "skipped";
  return writeClaimedChapter(admin, call);
}

// At most this many chapters are started per book visit, to keep each visit's work (and cost) small.
const MAX_CHAPTERS_PER_VISIT = 4;

// Book page: claims up to MAX_CHAPTERS_PER_VISIT calls that have a transcript but no chapter, and writes them after the
// page has been sent (next/server after()). Claiming first means a refresh or a second tab doesn't write the same
// chapter twice; a failed attempt is retried on a visit 10+ minutes later. Returns the ids of calls whose chapter is
// being written now (claimed here, or started by someone else in the last few minutes).
// Call it only after checking that the signed-in user owns these chapters.
export async function startMissingChapters(
  admin: SupabaseClient,
  chapters: BookChapter[],
  storyteller: string,
): Promise<Set<string>> {
  const writing = new Set<string>();
  if (!chapterWritingAvailable()) return writing;
  const now = Date.now();
  const due = chapters
    .filter((c) => c.needsWriting && (!c.attemptedAt || now - Date.parse(c.attemptedAt) >= CHAPTER_RETRY_AFTER_MS))
    .slice(0, MAX_CHAPTERS_PER_VISIT);
  const claimed: string[] = [];
  for (const c of due) if (await claimChapter(admin, c.callId)) claimed.push(c.callId);
  for (const c of chapters) {
    if (claimed.includes(c.callId)) writing.add(c.callId);
    else if (c.needsWriting && c.attemptedAt && now - Date.parse(c.attemptedAt) < CHAPTER_WRITING_WINDOW_MS)
      writing.add(c.callId);
  }
  if (claimed.length) {
    after(async () => {
      const { data } = await admin
        .from("calls")
        .select("id, raw_transcript")
        .in("id", claimed)
        .returns<{ id: string; raw_transcript: string | null }[]>();
      await Promise.all(
        (data ?? []).map((r) =>
          writeClaimedChapter(admin, { id: r.id, storyteller, transcript: r.raw_transcript ?? "" }),
        ),
      );
    });
  }
  return writing;
}
