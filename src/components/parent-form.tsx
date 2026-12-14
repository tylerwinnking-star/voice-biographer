"use client";

import { useActionState, useState } from "react";
import { saveParent, type SaveParentState } from "@/app/dashboard/actions";
import type { Parent } from "@/lib/types";
import UsPhoneInput from "@/components/us-phone-input";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const TIMEZONES = [
  ["America/New_York", "Eastern (New York)"],
  ["America/Chicago", "Central (Chicago)"],
  ["America/Denver", "Mountain (Denver)"],
  ["America/Phoenix", "Arizona (Phoenix)"],
  ["America/Los_Angeles", "Pacific (Los Angeles)"],
  ["America/Anchorage", "Alaska (Anchorage)"],
  ["Pacific/Honolulu", "Hawaii (Honolulu)"],
  ["America/Toronto", "Toronto"],
  ["America/Vancouver", "Vancouver"],
  ["Europe/London", "London"],
  ["Europe/Dublin", "Dublin"],
  ["Australia/Sydney", "Sydney"],
];
const SUGGESTED_TOPICS = [
  "Growing up and the house they lived in",
  "How they met their partner",
  "Their first job",
  "Their parents and grandparents",
  "Moving to a new place",
  "Proudest moments",
];

// text-base (16px) stops iOS Safari from zooming in on focus; min-h-12 keeps fields easy to tap.
const input =
  "min-h-12 w-full min-w-0 rounded-lg border border-ink/20 bg-cream px-4 py-2.5 text-base outline-none focus:border-clay";

export default function ParentForm({
  parent,
  redirectTo,
  displayName,
}: {
  parent?: Parent;
  redirectTo?: string;
  displayName?: string | null; // the signed-in user's saved users.display_name
}) {
  const [state, action, pending] = useActionState<SaveParentState, FormData>(
    saveParent,
    {},
  );
  const [topics, setTopics] = useState<string[]>(parent?.starter_topics ?? []);
  const [draft, setDraft] = useState("");

  const timezones =
    parent && !TIMEZONES.some(([tz]) => tz === parent.timezone)
      ? [[parent.timezone, parent.timezone], ...TIMEZONES]
      : TIMEZONES;

  function addTopic(t: string) {
    const v = t.trim();
    if (v && !topics.includes(v)) setTopics([...topics, v]);
    setDraft("");
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      {parent && <input type="hidden" name="id" value={parent.id} />}
      {redirectTo && (
        <input type="hidden" name="redirect_to" value={redirectTo} />
      )}
      <input
        type="hidden"
        name="starter_topics"
        value={JSON.stringify(topics)}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Their name
          <input
            name="name"
            required
            defaultValue={parent?.name}
            placeholder="Margaret Lee"
            className={input}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Phone number
          <UsPhoneInput
            name="phone_number"
            required
            defaultValue={parent?.phone_number}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        What does your parent call you?
        <input
          name="display_name"
          defaultValue={displayName ?? ""}
          maxLength={40}
          autoComplete="given-name"
          placeholder="e.g. Sarah, or Mike"
          className={input}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Timezone
          <select
            name="timezone"
            defaultValue={parent?.timezone ?? "America/New_York"}
            className={input}
          >
            {timezones.map(([tz, label]) => (
              <option key={tz} value={tz}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Call day
          <select
            name="call_day"
            defaultValue={parent?.call_day ?? 0}
            className={input}
          >
            {DAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Call time (their time)
          <input
            name="call_time"
            type="time"
            required
            defaultValue={parent?.call_time?.slice(0, 5) ?? "10:00"}
            className={input}
          />
        </label>
      </div>

      <div className="flex flex-col gap-2 text-sm font-medium">
        Stories you&rsquo;d love to hear
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <span
              key={t}
              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-cream py-1 pr-1 pl-3 font-normal ring-1 ring-ink/15"
            >
              {t}
              <button
                type="button"
                aria-label={`Remove ${t}`}
                onClick={() => setTopics(topics.filter((x) => x !== t))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-clay"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTopic(draft);
              }
            }}
            placeholder="e.g. The summer they drove to California"
            className={input}
          />
          <button
            type="button"
            onClick={() => addTopic(draft)}
            className="min-h-12 shrink-0 rounded-lg bg-ink/5 px-4 font-semibold hover:bg-ink/10"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2 font-normal">
          {SUGGESTED_TOPICS.filter((t) => !topics.includes(t)).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => addTopic(t)}
              className="min-h-11 rounded-full border border-dashed border-ink/25 px-4 py-1 text-muted hover:border-clay hover:text-clay"
            >
              + {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 w-full rounded-full bg-clay px-6 py-3 font-semibold text-white hover:bg-clay-dark disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Saving…" : parent ? "Save changes" : "Save and continue"}
        </button>
        {state.error && <p className="text-sm text-clay-dark">{state.error}</p>}
        {state.saved && <p className="text-sm text-sage">Saved.</p>}
      </div>
    </form>
  );
}
