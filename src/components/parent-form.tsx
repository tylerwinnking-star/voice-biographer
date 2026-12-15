"use client";

import { useActionState, useState } from "react";
import { saveParent, type SaveParentState } from "@/app/dashboard/actions";
import type { Parent } from "@/lib/types";
import UsPhoneInput from "@/components/us-phone-input";
import { callPermissionText } from "@/lib/consent";
import { CALL_WINDOW_START, CALLING_HOURS_TEXT, LAST_SCHEDULED_START, timeZoneForPhone } from "@/lib/calling-hours";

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
// Borders are ink/55 so the fields stand out (3:1) against the cream and sand backgrounds.
const input =
  "min-h-12 w-full min-w-0 rounded-lg border border-ink/55 bg-cream px-4 py-2.5 text-base aria-invalid:border-clay-dark aria-invalid:border-2";

const required = <span className="font-normal text-muted">(required)</span>;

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
  const [name, setName] = useState(parent?.name ?? "");
  // Permission for the first (consent) call: needed for a new storyteller, and again only if the phone number changes
  // (checked on the server).
  const consentOnFile = Boolean(parent?.call_permission_at);
  // Time zone: defaults from the phone number's area code until the family picks one themselves.
  const [timezone, setTimezone] = useState(parent?.timezone ?? "America/New_York");
  const [timezoneChosen, setTimezoneChosen] = useState(Boolean(parent));
  function phoneChanged(value: string) {
    if (timezoneChosen || value.replace(/\D/g, "").length < 10) return;
    setTimezone(timeZoneForPhone(value));
  }
  // Props for the field the latest error is about: marked invalid and linked to the error message.
  const errorFor = (field: NonNullable<SaveParentState["field"]>) =>
    state.field === field ? { "aria-invalid": true, "aria-describedby": "parent-form-error" } : {};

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
          <span>Their name {required}</span>
          <input
            name="name"
            required
            autoComplete="off"
            {...errorFor("name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Margaret Lee"
            className={input}
          />
        </label>
        <div className="flex flex-col gap-1.5 text-sm font-medium">
          <label htmlFor="parent-phone">Phone number {required}</label>
          <UsPhoneInput
            id="parent-phone"
            name="phone_number"
            required
            ariaLabel={null}
            describedBy={`parent-phone-hint${state.field === "phone_number" ? " parent-form-error" : ""}`}
            invalid={state.field === "phone_number"}
            defaultValue={parent?.phone_number}
            onValueChange={phoneChanged}
          />
          <p id="parent-phone-hint" className="text-xs font-normal text-muted">
            10-digit US number
          </p>
        </div>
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
            {...errorFor("timezone")}
            value={timezone}
            onChange={(e) => {
              setTimezone(e.target.value);
              setTimezoneChosen(true);
            }}
            aria-describedby="parent-timezone-hint"
            className={input}
          >
            {timezones.map(([tz, label]) => (
              <option key={tz} value={tz}>
                {label}
              </option>
            ))}
          </select>
          <span id="parent-timezone-hint" className="text-xs font-normal text-muted">
            Set from their area code; change it if that&rsquo;s wrong.
          </span>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Call day
          <select
            name="call_day"
            {...errorFor("call_day")}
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
          <span>Call time (their time) {required}</span>
          <input
            name="call_time"
            type="time"
            required
            min={CALL_WINDOW_START}
            max={LAST_SCHEDULED_START}
            step={900}
            {...errorFor("call_time")}
            aria-describedby={`parent-time-hint${state.field === "call_time" ? " parent-form-error" : ""}`}
            defaultValue={parent?.call_time?.slice(0, 5) ?? "10:00"}
            className={input}
          />
          <span id="parent-time-hint" className="text-xs font-normal text-muted">
            {`Any time ${CALLING_HOURS_TEXT}. We only call 9 AM–8 PM.`}
          </span>
        </label>
      </div>

      <fieldset className="flex min-w-0 flex-col gap-2 text-sm font-medium">
        <legend className="mb-2">Stories you&rsquo;d love to hear</legend>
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
        <label htmlFor="parent-topic-draft" className="sr-only">
          Add your own story idea
        </label>
        <div className="flex gap-2">
          <input
            id="parent-topic-draft"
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
            className="min-h-12 shrink-0 rounded-lg border border-ink/55 bg-cream px-4 font-semibold hover:bg-ink/5"
          >
            Add<span className="sr-only"> story idea</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-2 font-normal">
          {SUGGESTED_TOPICS.filter((t) => !topics.includes(t)).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => addTopic(t)}
              className="min-h-11 rounded-full border border-dashed border-ink/55 px-4 py-1 text-ink/80 hover:border-clay hover:text-clay-dark"
            >
              <span aria-hidden>+ </span>
              <span className="sr-only">Add story idea: </span>
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex items-start gap-3 rounded-lg bg-cream/70 p-4 text-sm leading-relaxed">
        <input
          type="checkbox"
          name="consent"
          required={!consentOnFile}
          aria-required={!consentOnFile}
          aria-invalid={state.field === "consent" || undefined}
          aria-describedby={state.field === "consent" ? "parent-form-error" : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 accent-clay"
        />
        <span>
          {callPermissionText(name)}{" "}
          {consentOnFile ? (
            <span className="text-muted">(Only needed again if you change their phone number.)</span>
          ) : (
            <span className="text-muted">(required)</span>
          )}
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 w-full rounded-full bg-clay px-6 py-3 font-semibold text-white hover:bg-clay-dark disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Saving…" : parent ? "Save changes" : "Save and continue"}
        </button>
        {state.error && (
          <p id="parent-form-error" role="alert" className="text-sm font-medium text-clay-dark">
            <span aria-hidden>⚠ </span>
            {state.error}
          </p>
        )}
        <p role="status" className="text-sm text-sage">
          {state.saved ? "Saved." : null}
        </p>
      </div>
    </form>
  );
}
