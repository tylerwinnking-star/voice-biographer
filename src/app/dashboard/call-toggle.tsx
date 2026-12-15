"use client";

import { useActionState } from "react";
import { setParentCalls, type CallToggleState } from "./actions";
import { CONTACT_EMAIL } from "@/lib/site";

// Weekly calls on/off for one storyteller, with the reason calls are off.
// - Opted out (they asked not to be called): no resume here; only support can resume, after hearing from them.
// - Paused because the consent call ended without a clear yes: resume after checking with them (re-confirm permission).
// - Waiting for their yes: calls are on, and the next call opens with the consent question.
export default function CallToggle({
  parentId,
  name,
  active,
  optedOut,
  consentUnclear,
  awaitingConsent,
}: {
  parentId: string;
  name: string;
  active: boolean;
  optedOut: boolean;
  consentUnclear: boolean;
  awaitingConsent: boolean;
}) {
  const [state, action, pending] = useActionState<CallToggleState, FormData>(setParentCalls, {});
  const first = name.trim().split(/\s+/)[0] || "they";
  const on = active && !optedOut;
  const label = optedOut
    ? "Calls paused at your parent's request"
    : consentUnclear && !active
      ? "Paused: waiting for their OK"
      : on
        ? awaitingConsent
          ? "On: next call asks their permission"
          : "Weekly calls on"
        : "Paused";

  return (
    <form action={action} className="flex flex-col gap-2 text-sm">
      <input type="hidden" name="id" value={parentId} />
      <input type="hidden" name="action" value={on ? "pause" : "resume"} />
      <p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${on ? "bg-sage text-white" : "bg-ink/10 text-ink"}`}>
          {label}
        </span>
      </p>
      {optedOut ? (
        <p className="text-muted">
          Calls paused at your parent&rsquo;s request; contact support to resume. On a call, {first} asked not to be
          called again. If they change their mind, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-clay-dark underline underline-offset-2">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      ) : (
        <>
          {on && awaitingConsent && (
            <p className="text-muted">
              {first} hasn&rsquo;t said yes on a call yet. The next call starts by asking if it&rsquo;s okay to record
              and keep calling, and only carries on if they say yes.
            </p>
          )}
          {consentUnclear && !active && (
            <>
              <p className="text-muted">
                The last call ended without a clear yes from {first}, so we paused the calls and didn&rsquo;t keep that
                recording. Have a word with them first.
              </p>
              <label className="flex items-start gap-2">
                <input type="checkbox" name="consent" className="mt-1 h-5 w-5 shrink-0 accent-clay" />
                <span>
                  I&rsquo;ve talked with {first}, and I have their permission for one more call to ask them directly.
                </span>
              </label>
            </>
          )}
          <div>
            <button
              type="submit"
              disabled={pending}
              className="min-h-11 rounded-full border-2 border-clay px-4 font-semibold text-clay-dark hover:bg-clay hover:text-white disabled:opacity-60"
            >
              {pending ? "Saving…" : on ? "Pause weekly calls" : "Resume weekly calls"}
            </button>
          </div>
        </>
      )}
      {state.error && (
        <p role="alert" className="font-medium text-clay-dark">
          <span aria-hidden>⚠ </span>
          {state.error}
        </p>
      )}
    </form>
  );
}
