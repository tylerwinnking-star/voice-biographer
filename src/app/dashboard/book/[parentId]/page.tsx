import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import AutoRefresh from "../../auto-refresh";
import PrintBookButton from "./print-book-button";
import { loadBookChapters, longDate, startMissingChapters, type BookChapter } from "@/lib/book";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = { title: `Your book | ${BRAND}`, robots: { index: false } };

// Chapters that still need writing are written after the page is sent (next/server after()).
export const maxDuration = 120;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Props = { params: Promise<{ parentId: string }>; searchParams: Promise<{ download?: string }> };

export default function BookPage({ params, searchParams }: Props) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-6 print:hidden">
        <Link href="/" className="inline-flex min-h-11 items-center font-serif text-xl font-semibold">
          In Their Voice
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-clay-dark underline underline-offset-4"
        >
          Back to your dashboard
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pb-20 sm:px-6 print:max-w-none print:p-0">
          <Suspense fallback={<p className="text-muted">Loading your book…</p>}>
            <Book params={params} searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Book({ params, searchParams }: Props) {
  const [{ parentId }, { download }] = await Promise.all([params, searchParams]);
  if (!UUID.test(parentId)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Only the account holder who owns this storyteller. RLS already hides other accounts' storytellers; the user_id
  // check makes that explicit. Anyone else gets a plain 404, so it doesn't reveal that the book exists.
  const { data: parent } = await supabase
    .from("parents")
    .select("id, user_id, name")
    .eq("id", parentId)
    .maybeSingle<{ id: string; user_id: string; name: string }>();
  if (!parent || parent.user_id !== user.id) notFound();

  const firstName = parent.name.trim().split(/\s+/)[0] || parent.name;
  const chapters = await loadBookChapters(supabase, [parent.id], { storytellerFirstName: () => firstName });

  // Fill in chapters for calls that have a transcript but no chapter yet (only here, for the signed-in owner).
  const writing = await startMissingChapters(createAdminClient(), chapters, parent.name);

  const range =
    chapters.length === 0
      ? null
      : chapters.length === 1
        ? monthYear(chapters[0].date)
        : `${monthYear(chapters[0].date)} to ${monthYear(chapters[chapters.length - 1].date)}`;

  return (
    <>
      <AutoRefresh active={writing.size > 0} intervalMs={6000} />
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <p className="text-muted">
          {chapters.length === 0
            ? "No chapters yet."
            : `${chapters.length} ${chapters.length === 1 ? "chapter" : "chapters"}, one for each completed call.`}
        </p>
        <PrintBookButton
          fileName={`${parent.name} - ${BRAND}`}
          disabled={chapters.length === 0}
          autoPrint={download === "1" && writing.size === 0}
        />
      </div>
      {writing.size > 0 && (
        <p role="status" className="mt-4 rounded-lg bg-sand p-4 text-sm leading-relaxed print:hidden">
          Writing {writing.size === 1 ? "a chapter" : `${writing.size} chapters`} from the call
          {writing.size === 1 ? "" : "s"}. This page updates by itself, usually within a minute or two.
        </p>
      )}
      <p className="mt-3 text-sm text-muted print:hidden">
        The print window opens. Choose &ldquo;Save as PDF&rdquo; as the destination, and turn off &ldquo;Headers and
        footers&rdquo; for a cleaner book.
      </p>

      <div className="mt-8 flex flex-col gap-10 print:mt-0 print:block">
        {/* Title page */}
        <section aria-labelledby="book-title" className="book-sheet book-title-page">
          <p className="font-serif text-sm tracking-wide text-muted">{BRAND}</p>
          <h1 id="book-title" className="mt-10 font-serif text-5xl leading-tight font-medium text-balance sm:text-6xl">
            {parent.name}
          </h1>
          <p className="mt-5 font-serif text-xl text-ink/80">Stories from our weekly calls</p>
          {range && <p className="mt-2 font-serif text-ink/70">{range}</p>}
          <p className="mt-auto pt-16 text-sm leading-relaxed text-muted">
            Each chapter was written by AI from a recorded call with {firstName}, in {firstName}&rsquo;s own words as
            closely as possible. AI can make mistakes, so check anything that matters against the recording.
          </p>
        </section>

        {chapters.length === 0 ? (
          <p className="text-muted print:hidden">
            Your book starts after the first completed call. Each call becomes a chapter, and they appear here in order.
          </p>
        ) : (
          chapters.map((c) => (
            <Chapter key={c.callId} chapter={c} bookTitle={parent.name} writing={writing.has(c.callId)} />
          ))
        )}
      </div>
    </>
  );
}

function Chapter({ chapter, bookTitle, writing }: { chapter: BookChapter; bookTitle: string; writing: boolean }) {
  const headingId = `chapter-${chapter.number}`;
  return (
    <article aria-labelledby={headingId} className="book-sheet book-chapter">
      <p className="flex justify-between gap-4 border-b border-ink/15 pb-3 font-serif text-sm text-muted">
        <span>
          Chapter {chapter.number} · {longDate(chapter.date)}
        </span>
        <span className="hidden sm:inline print:inline" aria-hidden>
          {bookTitle}
        </span>
      </p>
      <h2 id={headingId} className="mt-8 font-serif text-3xl leading-tight font-medium text-balance sm:text-4xl">
        {chapter.title}
      </h2>
      {chapter.source !== "chapter" && (
        <p className="mt-4 rounded-md bg-sand px-3 py-2 text-sm text-muted print:hidden">
          {writing ? "This chapter is being written. " : "This chapter hasn’t been written yet. "}
          {chapter.source === "summary"
            ? "For now, here is the call’s summary."
            : "For now, here is the call’s transcript."}
        </p>
      )}
      <div
        className={`mt-7 font-serif text-ink/90 ${
          chapter.source === "transcript"
            ? "space-y-2 text-base leading-relaxed"
            : `${chapter.source === "chapter" ? "chapter-body " : ""}space-y-5 text-[1.125rem] leading-[1.7] sm:text-[1.1875rem]`
        }`}
      >
        {chapter.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}

function monthYear(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
