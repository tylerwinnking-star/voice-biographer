"use client";

import { useEffect, useRef, useState } from "react";

// A short, silent, looping video with a visible Pause/Play button (WCAG 2.2.2). With "reduce motion" on it never
// plays: the poster image shows instead. `description` is the text alternative (the video has no audio, so it
// needs no captions).
export default function LoopingVideo({
  src,
  poster,
  description,
  className = "",
}: {
  src: string;
  poster: string;
  description: string;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(query.matches);
      if (query.matches) video.current?.pause();
      else if (!paused) video.current?.play().catch(() => {});
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
    // Only on mount and when the system setting changes; `paused` is read when that happens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }

  return (
    <div className="relative">
      <video
        ref={video}
        className={className}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        aria-label={description}
      />
      {!reducedMotion && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          aria-label={paused ? "Play video" : "Pause video"}
          className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-espresso/70 text-white ring-1 ring-white/40 backdrop-blur-sm hover:bg-espresso/85"
        >
          {paused ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
