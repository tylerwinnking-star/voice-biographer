import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ParentForm from "@/components/parent-form";
import TestCallButton from "./test-call-button";
import DeleteAccount from "./delete-account";
import CallToggle from "./call-toggle";
import { hasVoiceConsent } from "@/lib/consent";
import { CALLING_HOURS_TEXT, isAllowedScheduleTime } from "@/lib/calling-hours";
import { callAccess, type BillingRow } from "@/lib/access";
import AutoRefresh from "./auto-refresh";
import type { Call, CallStatus, Parent } from "@/lib/types";
import { formatUsPhoneDisplay } from "@/lib/phone";
import { BRAND } from "@/lib/site";
import { loadBookChapters, type BookChapter } from "@/lib/book";

export const metadata: Metadata = { title: `Your family's stories | ${BRAND}` };

// Covers the "Delete account" server action (cancelling billing and deleting call records can take a while).
export const maxDuration = 120;

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const STATUS: Record<CallStatus, { label: string; className: string }> = {
  scheduled: { label: "Dialing", className: "bg-sand text-muted" },
  in_progress: { label: "In progress", className: "bg-sage/15 text-sage" },
  completed: { label: "Completed", className: "bg-sage text-white" },
  no_answer: { label: "No answer", className: "bg-ink/10 text-muted" },
  failed: { label: "Failed", className: "bg-clay/15 text-clay-dark" },
};

export default function DashboardPage({ searchParams }: { searchParams: Promise<{ billing?: string }> }) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6 sm:py-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-serif text-xl font-semibold"
        >
          In Their Voice
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <Suspense fallback={<p className="text-muted">Loading…</p>}>
            <Dashboard searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Dashboard({ searchParams }: { searchParams: Promise<{ billing?: string }> }) {
  const { billing: billingNotice } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: parents } = await supabase
    .from("parents")
    .select("*")
    .order("created_at")
    .returns<Parent[]>();
  if (!parents?.length) redirect("/onboarding");

  // What the storyteller calls this user (optional), and their plan; RLS lets users read their own row.
  const { data: profile } = await supabase
    .from("users")
    .select("display_name, stripe_customer_id, plan, subscription_status, current_period_end, calls_remaining")
    .eq("id", user.id)
    .maybeSingle<BillingRow & { display_name: string | null; stripe_customer_id: string | null }>();
  const displayName = profile?.display_name ?? null;
  const access = callAccess(profile ?? null);

  const { data: calls } = await supabase
    .from("calls")
    .select(
      "id, parent_id, status, scheduled_at, completed_at, audio_url, raw_transcript, cleaned_chapter, summary, follow_ups, ended_reason",
    )
    .in(
      "parent_id",
      parents.map((p) => p.id),
    )
    .order("scheduled_at", { ascending: false })
    .limit(50)
    .returns<Call[]>();

  // Each storyteller's book (completed calls as chapters). The dashboard still works if it can't load.
  let chapters: BookChapter[] = [];
  try {
    chapters = await loadBookChapters(
      supabase,
      parents.map((p) => p.id),
    );
  } catch (err) {
    console.error("Dashboard: couldn't load books", { message: err instanceof Error ? err.message : String(err) });
  }

  const callActive = (calls ?? []).some(
    (c) => c.status === "scheduled" || c.status === "in_progress",
  );

  return (
    <>
      <AutoRefresh active={callActive} />
      <h1 className="font-serif text-3xl font-semibold">
        Your family&rsquo;s storytellers
      </h1>
      {!access.allowed && (
        <p role="status" className="mt-4 rounded-lg bg-sand p-4 text-sm leading-relaxed">
          <strong>Calls are paused.</strong> {access.reason}{" "}
          <Link href="#billing" className="font-semibold text-clay underline underline-offset-2">
            See plan and billing
          </Link>
        </p>
      )}
      <div className="mt-8 flex flex-col gap-10">
        {parents.map((parent) => (
          <ParentCard
            key={parent.id}
            parent={parent}
            displayName={displayName}
            chapters={chapters.filter((c) => c.parentId === parent.id)}
            calls={(calls ?? [])
              .filter((c) => c.parent_id === parent.id)
              .slice(0, 10)}
          />
        ))}
      </div>
      <details className="mt-10 rounded-xl bg-sand p-5 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          + Add another storyteller
        </summary>
        <div className="mt-6">
          <ParentForm displayName={displayName} />
        </div>
      </details>
      <Billing
        row={profile ?? null}
        hasCustomer={Boolean(profile?.stripe_customer_id)}
        callsOn={access.allowed}
        notice={billingNotice}
      />
      <section aria-labelledby="account-heading" className="mt-10">
        <h2 id="account-heading" className="font-serif text-2xl font-semibold">
          Your account
        </h2>
        <p className="mt-2 text-sm text-muted">Signed in as {user.email}</p>
        <div className="mt-4">
          <DeleteAccount />
        </div>
      </section>
    </>
  );
}

const PLAN_NAMES: Record<string, string> = {
  monthly: "Monthly",
  weekly: "Weekly",
  gift_annual: "One-Year Pass",
  calls_3: "3-call pack",
};

const BILLING_NOTICES: Record<string, string> = {
  unavailable: "Billing management isn't available right now. Please email us and we'll help you cancel or update your card.",
  none: "We couldn't find a billing account for you. If you paid, please email us.",
  busy: "Please wait a few minutes before opening billing again.",
};

function longDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function Billing({
  row,
  hasCustomer,
  callsOn,
  notice,
}: {
  row: BillingRow | null;
  hasCustomer: boolean;
  callsOn: boolean;
  notice?: string;
}) {
  const plan = row?.plan ? (PLAN_NAMES[row.plan] ?? row.plan) : null;
  const status = row?.subscription_status;
  const end = row?.current_period_end ? longDate(row.current_period_end) : null;
  let detail = "No active plan.";
  if (plan && callsOn) {
    if (row?.plan === "calls_3") detail = `${row.calls_remaining ?? 0} of 3 calls left.`;
    else if (row?.plan === "gift_annual") detail = end ? `Weekly calls until ${end}. Never renews.` : "Weekly calls for a year. Never renews.";
    // Stripe keeps a cancelled subscription "active" until its period ends, so don't promise a renewal here.
    else if (status === "trialing") detail = end ? `Free trial until ${end}.` : "Free trial.";
    else detail = end ? `Paid through ${end}.` : "Active.";
  } else if (plan) {
    detail = status === "canceled" ? "Cancelled. No more charges and no more calls." : "Calls are paused.";
  }

  return (
    <section id="billing" aria-labelledby="billing-heading" className="mt-10 scroll-mt-6 rounded-xl bg-sand p-5 sm:p-6">
      <h2 id="billing-heading" className="font-serif text-2xl font-semibold">
        Plan and billing
      </h2>
      <p className="mt-3">
        {plan ? <strong>{plan}. </strong> : null}
        {detail}
      </p>
      {notice && BILLING_NOTICES[notice] && (
        <p role="alert" className="mt-3 text-sm font-medium text-clay-dark">
          <span aria-hidden>⚠ </span>
          {BILLING_NOTICES[notice]}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {hasCustomer && (
          <form action="/api/billing/portal" method="post">
            <button
              type="submit"
              className="min-h-11 rounded-md border-2 border-clay px-5 font-semibold text-clay-dark hover:bg-clay hover:text-white"
            >
              Manage billing or cancel
            </button>
          </form>
        )}
        {!callsOn && (
          <Link href="/#pricing" className="inline-flex min-h-11 items-center font-semibold text-clay underline underline-offset-4">
            Choose a plan
          </Link>
        )}
      </div>
      {hasCustomer && (
        <p className="mt-3 text-sm text-muted">
          Opens Stripe&rsquo;s secure billing page, where you can update your card, see invoices, or cancel. If you cancel
          Monthly, you won&rsquo;t be charged again, and calls continue until the end of the time you&rsquo;ve paid for
          (or your free trial).
        </p>
      )}
    </section>
  );
}

function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function ParentCard({
  parent,
  calls,
  chapters,
  displayName,
}: {
  parent: Parent;
  calls: Call[];
  chapters: BookChapter[];
  displayName: string | null;
}) {
  const busy = calls.some(
    (c) => c.status === "scheduled" || c.status === "in_progress",
  );
  return (
    <section className="rounded-xl bg-sand p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold">{parent.name}</h2>
          <p className="mt-1 text-muted">
            {DAYS[parent.call_day]}s at {formatTime(parent.call_time)} (
            {parent.timezone.replace(/_/g, " ")}) ·{" "}
            {formatUsPhoneDisplay(parent.phone_number)}
          </p>
        </div>
        <TestCallButton parentId={parent.id} disabled={busy || !parent.active || Boolean(parent.opted_out_at)} />
      </div>
      <div className="mt-4">
        <CallToggle
          parentId={parent.id}
          name={parent.name}
          active={parent.active}
          optedOut={Boolean(parent.opted_out_at)}
          consentUnclear={parent.paused_reason === "consent_unclear"}
          awaitingConsent={!hasVoiceConsent(parent)}
        />
        {!isAllowedScheduleTime(parent.call_time.slice(0, 5)) && (
          <p role="status" className="mt-3 text-sm font-medium text-clay-dark">
            Weekly calls are on hold: please choose a call time {CALLING_HOURS_TEXT} under &ldquo;Edit details&rdquo;.
            We only call between 9 AM and 8 PM in their time zone.
          </p>
        )}
      </div>

      <details className="mt-6 rounded-lg bg-cream/60 p-4 sm:p-5">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">
          Edit details &amp; topics
        </summary>
        <div className="mt-5">
          <ParentForm parent={parent} displayName={displayName} />
        </div>
      </details>

      <YourBook parent={parent} chapters={chapters} />

      <h3 className="mt-8 text-[0.9375rem] font-semibold text-muted">
        Recent calls
      </h3>
      {calls.length === 0 ? (
        <p className="mt-3 text-muted">
          No calls yet. Try &ldquo;Test Call Now&rdquo; to hear how it sounds.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-ink/10">
          {calls.map((call) => (
            <CallRow key={call.id} call={call} timezone={parent.timezone} />
          ))}
        </ul>
      )}
    </section>
  );
}

// "Your book": the storyteller's completed calls as chapters, in order, like a table of contents on a printed page.
function YourBook({ parent, chapters }: { parent: Parent; chapters: BookChapter[] }) {
  const headingId = `book-${parent.id}`;
  const bookHref = `/dashboard/book/${parent.id}`;
  return (
    <section aria-labelledby={headingId} className="mt-8 rounded-sm bg-[#fffdf8] p-5 shadow-[0_1px_2px_rgba(30,22,18,0.14),0_8px_24px_-10px_rgba(30,22,18,0.3)] sm:p-7">
      <h3 id={headingId} className="font-serif text-xl font-semibold">
        Your book
      </h3>
      {chapters.length === 0 ? (
        <p className="mt-2 text-[0.9375rem] text-muted">
          Your book starts after the first completed call. Each call becomes a chapter.
        </p>
      ) : (
        <>
          <ol className="mt-3 divide-y divide-ink/10 border-t border-ink/15 font-serif">
            {chapters.map((c) => (
              <li key={c.callId} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
                <span>
                  <span className="text-muted">Chapter {c.number}.</span> {c.title}
                </span>
                <span className="text-sm text-muted">{longDate(c.date)}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href={bookHref} className="inline-flex min-h-11 items-center font-semibold text-clay-dark underline underline-offset-4">
              Read {parent.name.trim().split(/\s+/)[0]}&rsquo;s book
            </Link>
            <Link href={`${bookHref}?download=1`} className="inline-flex min-h-11 items-center font-semibold text-clay-dark underline underline-offset-4">
              Download book (PDF)
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

function CallRow({ call, timezone }: { call: Call; timezone: string }) {
  const s = STATUS[call.status] ?? STATUS.failed;
  const when = new Date(call.completed_at ?? call.scheduled_at).toLocaleString(
    "en-US",
    {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    },
  );
  const hasContent = call.summary || call.raw_transcript;

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.className}`}
        >
          {s.label}
        </span>
        <span className="text-sm">{when}</span>
        {call.audio_url && (
          <a
            href={`/api/recordings/${call.id}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Listen to the ${when} call (opens in a new tab)`}
            className="inline-flex min-h-11 items-center text-sm text-clay hover:underline"
          >
            Listen
          </a>
        )}
        {call.status === "failed" && (
          <span className="text-xs text-muted">The call couldn&rsquo;t be placed. We&rsquo;ll try again at the next scheduled time.</span>
        )}
      </div>
      {hasContent && (
        <details className="mt-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-clay">
            View summary &amp; transcript
          </summary>
          <div className="mt-3 space-y-4 text-sm leading-relaxed">
            {call.summary ? (
              <div>
                <p className="font-semibold">Summary</p>
                <p className="mt-1">{call.summary}</p>
              </div>
            ) : (
              <p className="text-muted">Summary not available yet.</p>
            )}
            {call.follow_ups?.length > 0 && (
              <div>
                <p className="font-semibold">Threads for next time</p>
                <ul className="mt-1 list-disc pl-5">
                  {call.follow_ups.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            {call.raw_transcript && (
              <div>
                <p className="font-semibold">Transcript</p>
                <pre className="mt-1 max-h-96 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-cream p-4 font-sans">
                  {call.raw_transcript}
                </pre>
              </div>
            )}
          </div>
        </details>
      )}
    </li>
  );
}
