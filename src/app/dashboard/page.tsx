import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ParentForm from "@/components/parent-form";
import TestCallButton from "./test-call-button";
import AutoRefresh from "./auto-refresh";
import type { Call, CallStatus, Parent } from "@/lib/types";
import { formatUsPhoneDisplay } from "@/lib/phone";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = { title: `Your family's stories | ${BRAND}` };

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

export default function DashboardPage() {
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
            <Dashboard />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Dashboard() {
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

  // What the storyteller calls this user (optional); RLS lets users read their own row.
  const { data: profile } = await supabase
    .from("users")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle<{ display_name: string | null }>();
  const displayName = profile?.display_name ?? null;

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

  const callActive = (calls ?? []).some(
    (c) => c.status === "scheduled" || c.status === "in_progress",
  );

  return (
    <>
      <AutoRefresh active={callActive} />
      <h1 className="font-serif text-3xl font-semibold">
        Your family&rsquo;s storytellers
      </h1>
      <div className="mt-8 flex flex-col gap-10">
        {parents.map((parent) => (
          <ParentCard
            key={parent.id}
            parent={parent}
            displayName={displayName}
            calls={(calls ?? [])
              .filter((c) => c.parent_id === parent.id)
              .slice(0, 10)}
          />
        ))}
      </div>
      <details className="mt-10 rounded-2xl bg-sand p-5 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          + Add another storyteller
        </summary>
        <div className="mt-6">
          <ParentForm displayName={displayName} />
        </div>
      </details>
    </>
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
  displayName,
}: {
  parent: Parent;
  calls: Call[];
  displayName: string | null;
}) {
  const busy = calls.some(
    (c) => c.status === "scheduled" || c.status === "in_progress",
  );
  return (
    <section className="rounded-2xl bg-sand p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold">{parent.name}</h2>
          <p className="mt-1 text-muted">
            {DAYS[parent.call_day]}s at {formatTime(parent.call_time)} (
            {parent.timezone.replace(/_/g, " ")}) ·{" "}
            {formatUsPhoneDisplay(parent.phone_number)}
            {!parent.active && " · Paused"}
          </p>
        </div>
        <TestCallButton parentId={parent.id} disabled={busy} />
      </div>

      <details className="mt-6 rounded-xl bg-cream/60 p-4 sm:p-5">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">
          Edit details &amp; topics
        </summary>
        <div className="mt-5">
          <ParentForm parent={parent} displayName={displayName} />
        </div>
      </details>

      <h3 className="mt-8 text-sm font-semibold uppercase tracking-widest text-muted">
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
            href={call.audio_url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Listen to the ${when} call (opens in a new tab)`}
            className="inline-flex min-h-11 items-center text-sm text-clay hover:underline"
          >
            Listen
          </a>
        )}
        {call.status === "failed" && call.ended_reason && (
          <span className="text-xs text-muted">{call.ended_reason}</span>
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
