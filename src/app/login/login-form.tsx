"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");

    // After sign-in, continue to checkout if a plan was chosen, otherwise onboarding.
    const plan = params.get("plan");
    const next = plan ? `/checkout?plan=${encodeURIComponent(plan)}` : "/onboarding";
    const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

    const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo } });
    setState(error ? "error" : "sent");
  }

  if (state === "sent") {
    return <p className="mt-8 rounded-lg bg-cream p-4">Check your inbox at <strong>{email}</strong> for your sign-in link.</p>;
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
          Your email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-ink/20 bg-cream px-4 py-3 text-base outline-none focus:border-clay"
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
        {state === "error" && <p className="text-sm text-clay-dark">Something went wrong. Please try again.</p>}
      </form>
    </>
  );
}
