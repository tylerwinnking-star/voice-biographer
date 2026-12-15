"use client";

import { useActionState } from "react";
import { deleteMyAccount, type DeleteAccountState } from "./account-actions";

export default function DeleteAccount() {
  const [state, action, pending] = useActionState<DeleteAccountState, FormData>(deleteMyAccount, {});

  return (
    <details className="rounded-2xl border border-ink/15 p-5 sm:p-6">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Delete account</summary>
      <div className="mt-4 space-y-4 text-sm leading-relaxed">
        <p>Deleting your account is permanent. It:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>cancels any subscription right away, so you won&rsquo;t be charged again;</li>
          <li>stops all calls;</li>
          <li>
            deletes your storytellers, their recordings, transcripts, summaries and chapters, and your account details.
          </li>
        </ul>
        <p className="text-muted">
          A one-time pass or call pack isn&rsquo;t refunded when you delete your account. Before you delete, open each
          recording&rsquo;s Listen link and copy any transcripts you want to keep.
        </p>
        <form action={action} className="flex flex-col gap-3 sm:max-w-sm">
          <label htmlFor="delete-confirm" className="font-medium">
            Type DELETE to confirm <span className="font-normal text-muted">(required)</span>
          </label>
          <input
            id="delete-confirm"
            name="confirm"
            required
            aria-required="true"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? "delete-error" : undefined}
            className="min-h-12 rounded-lg border border-ink/55 bg-cream px-4 text-base"
          />
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 rounded-full bg-clay-dark px-5 font-semibold text-white hover:bg-ink disabled:opacity-60"
          >
            {pending ? "Deleting…" : "Delete my account permanently"}
          </button>
          {state.error && (
            <p id="delete-error" role="alert" className="font-medium text-clay-dark">
              <span aria-hidden>⚠ </span>
              {state.error}
            </p>
          )}
        </form>
      </div>
    </details>
  );
}
