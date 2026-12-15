"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import UsPhoneInput from "@/components/us-phone-input";
import { createClient } from "@/lib/supabase/client";
import { ADULTS_ONLY, MONTHLY_TRIAL_DISCLOSURE, ONE_TIME_DISCLOSURE } from "@/lib/site";
import { DEMO_CONSENT_TEXT, DEMO_MARKETING_TEXT } from "@/lib/consent";
import TurnstileWidget, { turnstileOn } from "@/components/turnstile-widget";

type Topic = {
  id: string;
  label: string;
  opener: string;
  followUps: [string, string];
};

// Mirrors the tone of the real interviewer prompt (src/lib/prompts.ts). Runs entirely in the browser.
const TOPICS: Topic[] = [
  {
    id: "first-job",
    label: "First job",
    opener:
      "I'd love to hear about your very first job. How old were you when you started?",
    followUps: [
      "What did a regular day there look like?",
      "Was there someone there who took you under their wing?",
    ],
  },
  {
    id: "how-you-met",
    label: "How you met",
    opener:
      "Your family tells me there's a wonderful story about how you two met. Where were you when you first saw each other?",
    followUps: [
      "What was the first thing you noticed about them?",
      "Do you remember what you talked about that day?",
    ],
  },
  {
    id: "childhood-home",
    label: "Childhood home",
    opener:
      "Let's go back to the house you grew up in. When you picture walking through the front door, what do you see?",
    followUps: [
      "Which room did everyone end up in?",
      "What did it smell like when someone was cooking?",
    ],
  },
  {
    id: "proudest-moment",
    label: "Proudest moment",
    opener:
      "If you think back over your whole life, is there a moment you're especially proud of?",
    followUps: [
      "Who was there with you?",
      "How did it change things for you afterward?",
    ],
  },
];

type Line = { who: "biographer" | "parent"; text: string };

function script(name: string, topic: Topic): Line[] {
  const first = name.trim().split(/\s+/)[0] || "Margaret";
  return [
    {
      who: "biographer",
      text: `Hi ${first}, it's your story biographer. It's so nice to talk with you. Is now still a good time to chat for a few minutes?`,
    },
    { who: "parent", text: `${first} says yes, and settles in.` },
    { who: "biographer", text: topic.opener },
    { who: "parent", text: `${first} shares a memory…` },
    { who: "biographer", text: topic.followUps[0] },
    { who: "parent", text: "…and keeps going." },
    { who: "biographer", text: topic.followUps[1] },
  ];
}

export default function TryCallDemo() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState<Topic | null>(null);
  const [shown, setShown] = useState(0);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false); // optional, unticked: marketing emails only if they tick it
  const [botToken, setBotToken] = useState<string | null>(null);
  const [botReset, setBotReset] = useState(0);
  // Signed-in visitors use their account email (prefilled and locked).
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [call, setCall] = useState<{
    state: "idle" | "pending" | "calling" | "error";
    message?: string;
  }>({ state: "idle" });

  useEffect(() => {
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!cancelled && data.user?.email) {
          setAccountEmail(data.user.email);
          setEmail(data.user.email);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function startPreviewCall(e: React.FormEvent) {
    e.preventDefault();
    setCall({ state: "pending" });
    const res = await fetch("/api/calls/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: accountEmail ?? email,
        phoneNumber: phone,
        firstName: name || "there",
        topic: topic?.id ?? "childhood-home",
        consent,
        marketing,
        // Only used for calling hours when the phone's area code doesn't say where it is.
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        turnstileToken: botToken ?? undefined,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) setCall({ state: "calling" });
    else {
      setCall({
        state: "error",
        message: json.error ?? "Something went wrong. Please try again.",
      });
      // A bot-check token works once; get a fresh one for the next try.
      setBotReset((n) => n + 1);
    }
  }

  const lines = topic ? script(name, topic) : [];

  // Which field an error is about, so it can be linked to that field for screen readers.
  const errorField =
    call.state !== "error"
      ? null
      : /tick the box/i.test(call.message ?? "")
        ? "consent"
        : /email/i.test(call.message ?? "")
        ? "email"
        : /number|phone/i.test(call.message ?? "")
          ? "phone"
          : null;

  function choose(t: Topic) {
    // Show the whole exchange at once if the visitor prefers reduced motion; otherwise reveal line by line.
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setTopic(t);
    setShown(reduce ? script(name, t).length : 1);
  }

  useEffect(() => {
    if (!topic) return;
    const total = script("", topic).length;
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= total) clearInterval(id);
        return Math.min(n + 1, total);
      });
    }, 1400);
    return () => clearInterval(id);
  }, [topic]);

  const scriptDone = topic !== null && shown >= lines.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-8 rounded-3xl bg-cream p-6 shadow-xl shadow-espresso/5 ring-1 ring-ink/5 sm:p-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <label className="block text-sm font-semibold" htmlFor="demo-name">
            Your parent&rsquo;s first name{" "}
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="demo-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Margaret"
            maxLength={30}
            autoComplete="off"
            className="mt-2 w-full rounded-xl border border-ink/55 bg-white px-4 py-3 text-lg"
          />
          <p id="demo-topic-label" className="mt-6 text-sm font-semibold">
            Pick a story to start with
          </p>
          <div
            role="group"
            aria-labelledby="demo-topic-label"
            className="mt-3 flex flex-wrap gap-2"
          >
            {TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => choose(t)}
                aria-pressed={topic?.id === t.id}
                className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition ${
                  topic?.id === t.id
                    ? "bg-clay text-white shadow-md shadow-clay/25"
                    : "bg-sand text-ink hover:bg-dune"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            One question at a time, never rushed. Want to hear it for real? Get
            a free 3-minute preview call below.
          </p>
        </div>

        <div
          className="min-h-80 rounded-2xl bg-sand/70 p-5 sm:p-6"
          aria-live="polite"
        >
          {!topic ? (
            <div className="flex h-full min-h-72 flex-col items-center justify-center text-center text-muted">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-clay"
              >
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
              <p className="mt-4 max-w-xs">
                Choose a topic to hear how the call opens.
              </p>
            </div>
          ) : (
            <ol className="flex flex-col gap-3">
              {lines.slice(0, shown).map((l, i) =>
                l.who === "biographer" ? (
                  <li
                    key={`${topic.id}-${i}`}
                    className="rise max-w-[90%] self-start rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[0.95rem] leading-relaxed shadow-sm"
                  >
                    <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wider text-clay">
                      Biographer
                    </span>
                    {l.text}
                  </li>
                ) : (
                  <li
                    key={`${topic.id}-${i}`}
                    className="rise self-end px-2 text-sm text-muted italic"
                  >
                    {l.text}
                  </li>
                ),
              )}
              {shown < lines.length && (
                <li className="flex gap-1 self-start px-2 py-1" aria-hidden>
                  <span className="typing-dot h-2 w-2 rounded-full bg-clay" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-clay [animation-delay:0.2s]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-clay [animation-delay:0.4s]" />
                </li>
              )}
            </ol>
          )}
        </div>
      </div>

      {/* Free 3-minute preview call (hard cutoff enforced server-side: DEMO_CALL_MAX_SECONDS = 180) */}
      <div className="grid gap-6 rounded-3xl bg-cream p-6 ring-1 ring-ink/5 sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            Free 3-minute preview call
          </p>
          <h3 className="mt-2 font-serif text-2xl font-semibold text-balance sm:text-3xl">
            Hear the biographer on a real phone call.
          </h3>
          <p className="mt-2 leading-relaxed text-muted">
            We&rsquo;ll call the number you enter for a short, warm 3-minute
            preview using the name and story above. One free preview per
            phone number and email. Only enter a number you have permission
            to call.
          </p>
        </div>
        <div>
          {call.state === "calling" ? (
            <p role="status" className="rounded-2xl bg-sand/70 p-5 leading-relaxed">
              <strong>Calling now.</strong> Your phone should ring in a few
              seconds. The preview ends on its own after 3 minutes.
            </p>
          ) : (
            <form onSubmit={startPreviewCall} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label className="text-sm font-semibold" htmlFor="demo-email">
                    Your email <span className="font-normal text-muted">(required)</span>
                  </label>
                  <input
                    id="demo-email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-required="true"
                    aria-invalid={errorField === "email" || undefined}
                    aria-describedby={errorField === "email" ? "demo-error" : undefined}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    readOnly={accountEmail !== null}
                    placeholder="you@example.com"
                    maxLength={254}
                    className="min-h-12 w-full min-w-0 rounded-xl border border-ink/55 bg-white px-4 text-lg text-ink read-only:bg-sand/60 read-only:text-muted"
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label className="text-sm font-semibold" htmlFor="demo-phone">
                    Phone number to call <span className="font-normal text-muted">(required)</span>
                  </label>
                  <UsPhoneInput
                    id="demo-phone"
                    required
                    ariaLabel={null}
                    describedBy={`demo-phone-hint${errorField === "phone" ? " demo-error" : ""}`}
                    invalid={errorField === "phone"}
                    value={phone}
                    onValueChange={setPhone}
                    className="min-w-0 rounded-xl border-ink/55 bg-white"
                    inputClassName="text-lg"
                  />
                  <p id="demo-phone-hint" className="text-xs text-muted">
                    10-digit US number, like (555) 234-5678
                  </p>
                </div>
              </div>
              <label className="flex items-start gap-3 text-sm leading-relaxed">
                <input
                  type="checkbox"
                  required
                  aria-required="true"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  aria-invalid={errorField === "consent" || undefined}
                  aria-describedby={errorField === "consent" ? "demo-error" : undefined}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-clay"
                />
                <span>
                  {DEMO_CONSENT_TEXT} <span className="text-muted">(required)</span>
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm leading-relaxed">
                <input
                  type="checkbox"
                  name="marketing"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-clay"
                />
                <span>
                  {DEMO_MARKETING_TEXT} <span className="text-muted">(optional)</span>
                </span>
              </label>
              <TurnstileWidget onToken={setBotToken} resetKey={botReset} />
              <button
                type="submit"
                disabled={call.state === "pending" || (turnstileOn && !botToken)}
                className="min-h-12 rounded-full bg-clay px-6 font-semibold text-white shadow-md shadow-clay/25 transition hover:bg-clay-dark disabled:opacity-60"
              >
                {call.state === "pending"
                  ? "Starting call…"
                  : "Call me: free 3-min preview"}
              </button>
              <p className="text-xs leading-relaxed text-muted">
                We call between 9 AM and 8 PM. The call starts by asking if it&rsquo;s okay to record, and ends if the
                answer is no.
              </p>
            </form>
          )}
          {call.state === "error" && (
            <p id="demo-error" role="alert" className="mt-3 text-sm font-medium text-clay-dark">
              <span aria-hidden>⚠ </span>
              {call.message}
            </p>
          )}
        </div>

        {(scriptDone || call.state === "calling") && (
          <div className="rise rounded-2xl bg-espresso p-5 text-cream sm:p-6 lg:col-span-2">
            <p className="font-serif text-xl leading-snug">
              Loved how it sounds? Keep their stories coming every week.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/checkout?plan=monthly"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 font-semibold text-white hover:bg-ember"
              >
                Start Monthly ($23/mo)
              </Link>
              <Link
                href="/checkout?plan=gift_annual"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-cream/40 px-6 font-semibold hover:bg-cream/10"
              >
                Get the $219 One-Year Pass
              </Link>
            </div>
            <p className="mt-3 text-xs text-cream/80">
              Monthly: {MONTHLY_TRIAL_DISCLOSURE} One-Year Pass: {ONE_TIME_DISCLOSURE} {ADULTS_ONLY}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
