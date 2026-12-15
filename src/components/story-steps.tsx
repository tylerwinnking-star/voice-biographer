"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import sampleCall from "./sample-call-segments.json";
import Reveal from "./reveal";

// "How it works" as a three-step story: the call, the conversation, the keepsake.
// Desktop: the text scrolls normally on the left while one picture panel stays in view on the right and changes to
// match the step crossing the middle of the screen (no scroll-jacking; the panel is in view for about one screen).
// Phones: each step is followed by its own picture. Reduced motion: pictures swap without moving (see globals.css).

type Step = { title: string; body: string };

// Real lines from the sample call (the same clip the sample section plays).
const LINES = sampleCall.segments.slice(0, 3).map((s) => ({
  who: s.who,
  text: s.who === "Biographer" ? s.text : s.text.split(". ").slice(0, 3).join(". ") + ".",
}));
const BARS = Array.from({ length: 34 }, (_, i) => Math.round(30 + 70 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * 0.37))));

function TheCall() {
  return (
    <figure>
      <div className="window-light relative aspect-[4/5] overflow-hidden rounded-lg">
        <Image
          src="/media/phone-call.jpg"
          alt="A grandmother in a beaded collar laughing into the phone from her armchair"
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover"
        />
      </div>
      <figcaption className="mt-3 text-[0.9375rem] text-muted">Ten minutes on the phone she already has.</figcaption>
    </figure>
  );
}

function TheConversation() {
  return (
    <div className="rounded-lg bg-espresso p-7 text-cream sm:p-9" aria-hidden>
      <div className="flex h-16 items-center gap-[3px]">
        {BARS.map((h, i) => (
          <span key={i} className="flex-1 rounded-[1px] bg-cream/50" style={{ height: `${h}%` }} />
        ))}
      </div>
      <ol className="mt-7 space-y-4">
        {LINES.map((l, i) => (
          <li key={i} className="step-line text-[1.0625rem] leading-relaxed" style={{ ["--line-delay" as string]: `${200 + i * 450}ms` }}>
            <span className={`mr-2 font-semibold ${l.who === "Biographer" ? "text-ember" : "text-cream"}`}>{l.who}</span>
            <span className="text-cream/90">{l.text}</span>
          </li>
        ))}
      </ol>
      <p className="mt-7 text-sm text-cream/75">From the sample call below. Voices recreated for this demo.</p>
    </div>
  );
}

function TheKeepsake() {
  return (
    <div className="relative" aria-hidden>
      <div className="absolute inset-0 translate-x-2 translate-y-2.5 rotate-[1.2deg] rounded-sm bg-[#f1eadb]" />
      <div className="relative rounded-sm bg-[#fffdf8] px-8 py-10 text-ink shadow-[0_14px_36px_-12px_rgba(30,22,18,0.35)] sm:px-11">
        <p className="border-b border-ink/15 pb-3 font-serif text-sm text-muted">Chapter 4 · From a Tuesday call</p>
        <p className="mt-6 font-serif text-3xl leading-tight font-medium">Two More, Then Supper</p>
        <p className="mt-5 font-serif text-[1.0625rem] leading-[1.7] text-ink/85">
          I was nine when Dad bought me my first glove, a Rawlings, stiff as a board. Every night that winter he worked
          neatsfoot oil into the pocket, tied a ball in with the laces, and slid it under my mattress&hellip;
        </p>
      </div>
    </div>
  );
}

const VISUALS: ReactNode[] = [<TheCall key="call" />, <TheConversation key="talk" />, <TheKeepsake key="keep" />];
const LABELS = ["The call", "The conversation", "The keepsake"];

export default function StorySteps({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="lg:grid lg:grid-cols-[6fr_5fr] lg:gap-20">
      <ol className="border-t border-ink/15">
        {steps.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-step={i}
            className="border-b border-ink/15 py-10 lg:flex lg:min-h-[50vh] lg:flex-col lg:justify-center lg:py-12"
          >
            <p className="flex items-baseline gap-4">
              <span className="font-serif text-4xl leading-none font-medium text-clay-dark sm:text-5xl" aria-hidden>
                {i + 1}
              </span>
              <span className="text-[0.9375rem] font-semibold text-sage">{LABELS[i]}</span>
            </p>
            <h3 className="type-h3 mt-4">
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className="mt-2 max-w-xl text-ink/80">{s.body}</p>
            {/* Phones and tablets: the picture follows its step. */}
            <Reveal className="mt-8 lg:hidden">
              <div data-active="">{VISUALS[i]}</div>
            </Reveal>
          </li>
        ))}
      </ol>
      {/* Desktop: one panel that stays in view while the steps scroll past. */}
      <div className="hidden lg:block">
        <div className="sticky top-[max(5rem,calc(50vh-18rem))] grid">
          {VISUALS.map((v, i) => (
            <div key={i} className="step-visual col-start-1 row-start-1 self-center" data-active={i === active ? "" : undefined} aria-hidden={i !== active || undefined}>
              {v}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
