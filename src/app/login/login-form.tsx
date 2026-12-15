"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ADULTS_ONLY } from "@/lib/site";

export default function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("Something went wrong. Please try again.");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");

    // After sign-in, continue to checkout if a plan was chosen, otherwise onboarding.
    const plan = params.get("plan");
    const next = plan ? `/checkout?plan=${encodeURIComponent(plan)}` : "/onboarding";
    // The server sends the link (rate-limited per email and per network).
    const res = await fetch("/api/auth/sign-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, next }),
    }).catch(() => null);
    if (res?.ok) return setState("sent");
    const json = (await res?.json().catch(() => ({}))) as { error?: string } | undefined;
    setErrorMessage(json?.error ?? "Something went wrong. Please try again.");
    setState("error");
  }

  if (state === "sent") {
    return <p role="status" className="mt-8 rounded-lg bg-cream p-4">Check your inbox at <strong>{email}</strong> for your sign-in link.</p>;
  }

  // Back from a guest checkout that couldn't sign them in automatically (e.g. the email already had an account).
  const paidNotice = params.get("notice") === "paid";

  return (
    <>
      {paidNotice && (
        <p className="mt-6 rounded-lg bg-cream p-4 text-sm leading-relaxed">
          <strong>You&rsquo;re all set.</strong> Sign in with the email you used at checkout to finish setting up.
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm font-medium">
          <span>
            Your email <span className="font-normal text-muted">(required)</span>
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            aria-invalid={state === "error" || undefined}
            aria-describedby={state === "error" ? "login-error" : undefined}
            className="min-h-12 rounded-lg border border-ink/55 bg-cream px-4 py-3 text-base"
            placeholder="you@example.com"
          />
        </label>
        <button
          type="submit"
          disabled={state === "sending"}
          className="rounded-full bg-clay px-6 py-3 font-semibold text-white transition hover:bg-clay-dark disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Email me a sign-in link"}
        </button>
        <p className="text-xs leading-relaxed text-muted">
          {ADULTS_ONLY} By continuing, you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
        {state === "error" && (
          <p id="login-error" role="alert" className="text-sm font-medium text-clay-dark">
            <span aria-hidden>⚠ </span>
            {errorMessage}
          </p>
        )}
      </form>
    </>
  );
}
