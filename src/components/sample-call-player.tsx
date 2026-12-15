"use client";

import { useEffect, useRef, useState } from "react";
import sampleCall from "./sample-call-segments.json";

// Audio and transcript timings are produced together by scripts/generate-sample-call.mjs
// (see sample-call-segments.json for which voice engine made the current clip). To use a real recorded call,
// drop the MP3 at public/media/sample-call.mp3 and update the segment start times in that JSON file.
const AUDIO_SRC = "/media/sample-call.mp3";
const { segments: SEGMENTS, duration: CLIP_SECONDS } = sampleCall;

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
  const transcript = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(CLIP_SECONDS);
  // Screen-reader announcement on play, pause and seek (not every tick).
  const [announcement, setAnnouncement] = useState("");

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
      setAnnouncement(`Playing from ${fmt(a.currentTime)}`);
    } else {
      a.pause();
      setPlaying(false);
      setAnnouncement(`Paused at ${fmt(a.currentTime)} of ${fmt(duration)}`);
    }
  }

  function seekTo(seconds: number) {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(duration, seconds));
    setTime(a.currentTime);
  }

  function seek(fraction: number) {
    seekTo(fraction * duration);
  }

  // Slider keys: arrows ±5s, Page Up/Down ±15s, Home/End.
  function onSeekKey(e: React.KeyboardEvent) {
    const steps: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 15, PageDown: -15 };
    let next: number | null = null;
    if (e.key in steps) next = time + steps[e.key];
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = duration;
    if (next === null) return;
    e.preventDefault();
    seekTo(next);
  }

  const progress = Math.min(time / duration, 1);
  const active = SEGMENTS.reduce((acc, s, i) => (time >= s.start ? i : acc), 0);
  const started = playing || time > 0;

  // While it plays, keep the current line in view inside the phone (scrolls the transcript box, never the page).
  useEffect(() => {
    const box = transcript.current;
    const line = box?.querySelectorAll("li")[active] as HTMLElement | undefined;
    if (!box || !line || !playing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: Math.max(0, line.offsetTop - 12), behavior: reduce ? "auto" : "smooth" });
  }, [active, playing]);

  return (
    // A phone, playing the sample call.
    <div className="mx-auto w-full max-w-[21.5rem]">
      <div className="rounded-[2.9rem] bg-[#15100d] p-[11px] shadow-[0_30px_60px_-24px_rgba(20,14,11,0.7)] ring-1 ring-black/50">
        <div className="relative flex h-[40rem] flex-col overflow-hidden rounded-[2.25rem] bg-espresso text-cream">
          <audio ref={audio} src={AUDIO_SRC} preload="metadata" />
          {/* Status bar (decorative) */}
          <div className="flex items-center justify-between px-7 pt-3.5 text-xs font-semibold text-cream/80" aria-hidden>
            <span>9:41</span>
            <span className="h-6 w-24 rounded-full bg-black" />
            <span className="flex items-end gap-[2px]">
              <span className="h-1.5 w-[3px] rounded-sm bg-cream/80" />
              <span className="h-2 w-[3px] rounded-sm bg-cream/80" />
              <span className="h-2.5 w-[3px] rounded-sm bg-cream/80" />
              <span className="h-3 w-[3px] rounded-sm bg-cream/80" />
            </span>
          </div>

          <div className="px-6 pt-6 text-center">
            <p className="text-[0.9375rem] font-semibold text-cream">Sample call · Week 6</p>
            <p className="mt-0.5 text-sm text-cream/75">Voices recreated for this demo</p>
          </div>

          <div className="mt-5 flex flex-col items-center px-6">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause sample call" : "Play sample call"}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-clay text-white hover:bg-clay-dark"
            >
              {playing ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="ml-1" aria-hidden>
                  <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" />
                </svg>
              )}
            </button>

            <div className="mt-4 w-full">
              <div
                role="slider"
                tabIndex={0}
                aria-label="Position in the sample call"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(time)}
                aria-valuetext={`${fmt(time)} of ${fmt(duration)}`}
                className="flex h-11 w-full cursor-pointer items-center gap-[3px] rounded-md"
                onKeyDown={onSeekKey}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  seek((e.clientX - r.left) / r.width);
                }}
              >
                {BARS.slice(0, 40).map((h, i) => {
                  const played = i / 40 < progress;
                  return (
                    <span
                      key={i}
                      aria-hidden
                      className={`flex-1 rounded-[1px] ${played ? "bg-ember" : "bg-cream/45"}`}
                      style={{ height: `${h}%` }}
                    />
                  );
                })}
              </div>
              <div className="mt-1 flex justify-between text-xs tabular-nums text-cream/75" aria-hidden>
                <span>{fmt(time)}</span>
                <span>{fmt(duration)}</span>
              </div>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>

          <h3 className="mt-4 border-t border-cream/15 px-6 pt-4 text-[0.9375rem] font-semibold text-cream">Transcript</h3>
          <div
            ref={transcript}
            tabIndex={0}
            role="region"
            aria-label="Sample call transcript, scrollable"
            className="relative mt-2 min-h-0 flex-1 overflow-y-auto px-6 pb-6"
          >
            <ol className="space-y-3" aria-label="Sample call transcript">
              {SEGMENTS.map((s, i) => (
                <li
                  key={i}
                  aria-current={i === active && started ? "true" : undefined}
                  className={`text-[0.9375rem] leading-relaxed ${i === active && started ? "text-cream" : "text-cream/80"}`}
                >
                  <span className={`mr-2 font-semibold ${s.who === "Biographer" ? "text-ember" : "text-cream"}`}>{s.who}</span>
                  {s.text}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
