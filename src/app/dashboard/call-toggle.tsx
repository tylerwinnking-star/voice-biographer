"use client";

import { useActionState } from "react";
import { setParentCalls, type CallToggleState } from "./actions";

// Weekly calls on/off for one storyteller, with the reason calls are off.
export default function CallToggle({
  parentId,
  name,
  active,
  optedOut,
}: {
  parentId: string;
  name: string;
  active: boolean;
  optedOut: boolean;
}) {
  const [state, action, pending] = useActionState<CallToggleState, FormData>(setParentCalls, {});
  const first = name.trim().split(/\s+/)[0] || "they";
  const label = optedOut ? "Asked not to be called" : active ? "Weekly calls on" : "Paused";

  return (
    <form action={action} className="flex flex-col gap-2 text-sm">
      <input type="hidden" name="id" value={parentId} />
      <input type="hidden" name="action" value={active && !optedOut ? "pause" : "resume"} />
      <p>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${active && !optedOut ? "bg-sage text-white" : "bg-ink/10 text-ink"}`}
        >
          {label}
        </span>
      </p>
      {optedOut && (
        <>
          <p className="text-muted">
            On a call, {first} asked not to be called again, so their weekly calls have stopped. Please respect that
            unless they tell you they&rsquo;ve changed their mind.
          </p>
          <label className="flex items-start gap-2">
            <input type="checkbox" name="consent" className="mt-1 h-5 w-5 shrink-0 accent-clay" />
            <span>{first} has told me they want the calls again, and they&rsquo;re happy to be recorded.</span>
          </label>
        </>
      )}
      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-full border-2 border-clay px-4 font-semibold text-clay-dark hover:bg-clay hover:text-white disabled:opacity-60"
        >
          {pending ? "Saving…" : active && !optedOut ? "Pause weekly calls" : "Resume weekly calls"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="font-medium text-clay-dark">
          <span aria-hidden>⚠ </span>
          {state.error}
        </p>
      )}
    </form>
  );
}
