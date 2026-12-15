"use client";

import { useEffect, useRef, useState } from "react";

// The hero's one subject: an 8-second silent loop of a mother and her grown daughter on the sofa, in window light.
// Decorative: hidden from screen readers, and the headline carries the meaning.
// Motion controls (WCAG 2.2.2): a visible Pause/Play button. With "reduce motion" on, the video never plays (its
// poster shows) and the button isn't needed.
export default function HeroVideo() {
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
  }, [paused]);

  function toggle() {
    const v = video.current;
    if (paused) {
      v?.play().catch(() => {});
      setPaused(false);
    } else {
      v?.pause();
      setPaused(true);
    }
  }

  return (
    <>
      <div className="hero-bg window-light absolute inset-0 overflow-hidden" aria-hidden>
        {/* Pexels 7231642 by cottonbro studio, trimmed to 8s, 1280px, no audio track (~0.7 MB) */}
        <video
          ref={video}
          className="h-full w-full object-cover object-[62%_38%]"
          src="/videos/hero-family.mp4"
          poster="/videos/hero-family-poster.jpg"
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
        />
      </div>
      {!reducedMotion && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          className="absolute right-4 bottom-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-md bg-espresso/85 px-4 text-sm font-semibold text-white hover:bg-espresso sm:right-5 sm:bottom-5"
        >
          {paused ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          )}
          {paused ? "Play video" : "Pause video"}
        </button>
      )}
    </>
  );
}
