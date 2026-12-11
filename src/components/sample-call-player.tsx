"use client";

import { useEffect, useRef, useState } from "react";

// Sample audio: generated locally with Kokoro-82M (Apache-2.0), voices af_heart (biographer) and am_michael (Walter),
// with natural turn gaps and a light phone-line filter on Walter. To use a real call instead, drop a Vapi recording
// MP3 at public/media/sample-call.mp3 and update the SEGMENTS start times.
const AUDIO_SRC = "/media/sample-call.mp3";

const SEGMENTS = [
  {
    start: 0.5,
    who: "Biographer",
    text: "So last week you mentioned your very first car. What was it?",
  },
  {
    start: 4.5,
    who: "Walter",
    text: "Oh, the red Chevy. 1968. Four hundred dollars… every penny of it from bagging groceries that spring.",
  },
  {
    start: 13.4,
    who: "Biographer",
    text: "Four hundred bucks! Where’d you drive it first?",
  },
  {
    start: 16.7,
    who: "Walter",
    text: "Straight to my mother’s house. I honked that horn until she came out on the porch… and she laughed so hard, she had to sit down on the steps.",
  },
  { start: 26.7, who: "Biographer", text: "Ha! What did she say?" },
  {
    start: 28.5,
    who: "Walter",
    text: "She said, “Well, Walter… I guess you’re a grown man now.”",
  },
];

// Deterministic bar heights so server and client render the same waveform.
const BARS = Array.from({ length: 56 }, (_, i) =>
  Math.round(28 + 72 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43))),
);

function fmt(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export default function SampleCallPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(33);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const onTime = () => setTime(a.currentTime);
    const onMeta = () => Number.isFinite(a.duration) && setDuration(a.duration);
    const onEnd = () => setPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("ended", onEnd);
    if (a.readyState >= 1) onMeta();
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("ended", onEnd);
    };
  }, []);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      a.play();
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  function seek(fraction: number) {
    const a = audio.current;
    if (!a) return;
    a.currentTime = fraction * duration;
    setTime(a.currentTime);
  }

  const progress = Math.min(time / duration, 1);
  const active = SEGMENTS.reduce((acc, s, i) => (time >= s.start ? i : acc), 0);

  return (
    <div className="flex h-full flex-col rounded-3xl bg-espresso p-6 text-cream shadow-2xl shadow-espresso/20 sm:p-8">
      <audio ref={audio} src={AUDIO_SRC} preload="metadata" />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-ember">
          Sample call · Week 6
        </p>
        <p className="text-xs text-cream/50">Voices recreated for this demo</p>
      </div>

      <div className="mt-6 flex items-center gap-5">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause sample call" : "Play sample call"}
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-clay text-white shadow-lg shadow-clay/30 transition hover:scale-105 hover:bg-ember active:scale-95"
        >
          {playing ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="ml-1"
            >
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            aria-label="Seek"
            className="flex h-14 w-full items-center gap-[3px]"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              seek((e.clientX - r.left) / r.width);
            }}
          >
            {BARS.map((h, i) => {
              const played = i / BARS.length < progress;
              return (
                <span
                  key={i}
                  className={`flex-1 rounded-full transition-[background-color,transform] duration-300 ${played ? "bg-ember" : "bg-cream/20"}`}
                  style={{
                    height: `${h}%`,
                    transform:
                      playing && played && i / BARS.length > progress - 0.05
                        ? "scaleY(1.15)"
                        : undefined,
                  }}
                />
              );
            })}
          </button>
          <div className="mt-1 flex justify-between text-xs tabular-nums text-cream/50">
            <span>{fmt(time)}</span>
            <span>{fmt(duration)}</span>
          </div>
        </div>
      </div>

      <ol
        className="mt-6 flex-1 space-y-3 border-t border-cream/10 pt-5"
        aria-label="Transcript"
      >
        {SEGMENTS.map((s, i) => (
          <li
            key={i}
            className={`text-sm leading-relaxed transition-opacity duration-500 ${i === active && (playing || time > 0) ? "opacity-100" : "opacity-45"}`}
          >
            <span
              className={`mr-2 text-xs font-semibold uppercase tracking-wider ${s.who === "Biographer" ? "text-ember" : "text-cream/70"}`}
            >
              {s.who}
            </span>
            {s.text}
          </li>
        ))}
      </ol>
    </div>
  );
}
