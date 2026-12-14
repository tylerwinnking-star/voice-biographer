"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Shows how long this visitor's Monthly sign-up price is held. The deadline comes from the server (signed cookie) and
// is the same one checkout enforces, so it never restarts. At zero the page refreshes from the server, which then
// shows the full price.
//
// No layout shift: the strip's space is reserved on the server render (invisible placeholders sized for the widest
// text), and appearing only changes opacity/transform. Time is computed only after mount, so hydration always matches.

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const pad = (n: number) => String(n).padStart(2, "0");

function clockText(ms: number) {
  const total = Math.max(0, Math.floor(ms / SECOND));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return d > 0 ? `${d}d ${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Minute-level wording for reduced motion, e.g. "1 day 4 hours", "4 hours 12 minutes" (after "held for").
function wordsText(ms: number) {
  if (ms <= 0) return "0 minutes";
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / HOUR);
  const m = Math.floor((ms % HOUR) / MINUTE);
  if (d > 0) return `${plural(d, "day")} ${plural(h, "hour")}`;
  if (h > 0) return `${plural(h, "hour")} ${plural(m, "minute")}`;
  if (m > 0) return plural(m, "minute");
  return "under a minute";
}

export default function OfferCountdown({
  deadlineMs,
  offerPrice = 23,
  fullPrice = 37,
}: {
  deadlineMs: number;
  offerPrice?: number;
  fullPrice?: number;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [now, setNow] = useState<number | null>(null); // null until mounted
  const [reduced, setReduced] = useState(false);
  const refreshes = useRef(0);

  // Reveal when scrolled into view (same idea as <Reveal>), once.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Clock: every second (or every minute with reduced motion), paused while the tab is hidden.
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval: ReturnType<typeof setInterval> | undefined;
    let atDeadline: ReturnType<typeof setTimeout> | undefined;

    const stop = () => {
      clearInterval(interval);
      clearTimeout(atDeadline);
    };
    const start = () => {
      stop();
      const isReduced = media.matches;
      setReduced(isReduced);
      setNow(Date.now());
      if (document.hidden) return;
      interval = setInterval(() => setNow(Date.now()), isReduced ? MINUTE : SECOND);
      // Land exactly on the deadline even when ticking once a minute.
      const left = deadlineMs - Date.now();
      if (left > 0 && left < 2 ** 31 - 1) atDeadline = setTimeout(() => setNow(Date.now()), left + 50);
    };

    start();
    document.addEventListener("visibilitychange", start);
    media.addEventListener("change", start);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", start);
      media.removeEventListener("change", start);
    };
  }, [deadlineMs]);

  const remaining = now === null ? null : deadlineMs - now;
  const expired = remaining !== null && remaining <= 0;

  // At zero, ask the server for the page again: it renders the full price. Never restart the countdown. If the
  // server's clock is a little behind ours, try again a few times.
  useEffect(() => {
    if (!expired) return;
    if (refreshes.current === 0) {
      refreshes.current = 1;
      router.refresh();
    }
    const retry = setInterval(() => {
      if (refreshes.current >= 4) return clearInterval(retry);
      refreshes.current += 1;
      router.refresh();
    }, 5 * SECOND);
    return () => clearInterval(retry);
  }, [expired, router]);

  const timeText = remaining === null ? null : reduced ? wordsText(remaining) : clockText(remaining);
  const deadlineText =
    now === null
      ? null
      : new Date(deadlineMs).toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });

  return (
    <div
      ref={ref}
      role="timer"
      aria-live="off"
      aria-atomic="true"
      className={`mt-4 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay-dark ring-1 ring-clay/30 transition duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
        shown && now !== null ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      <p className="flex items-start gap-2 font-semibold">
        <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="10" cy="10" r="7.25" />
          <path d="M10 6v4.25l2.75 1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="min-w-0">Sign up now before this price is gone</span>
      </p>
      <p className="mt-1 pl-6">
        Your ${offerPrice}/mo price is held for{" "}
        {/* Its own line, sized by invisible copies of the widest possible text, so the strip never changes size. */}
        <span className="grid">
          <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold tabular-nums">
            0d 00:00:00
          </span>
          <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
            23 hours 59 minutes
          </span>
          <span className="col-start-1 row-start-1 font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
            {timeText ?? <span className="invisible">--:--:--</span>}
          </span>
        </span>
      </p>
      <p className="mt-1 pl-6 text-xs text-muted">After that, Monthly is ${fullPrice}/mo.</p>
      {deadlineText && <span className="sr-only">Offer held until {deadlineText}.</span>}
    </div>
  );
}
