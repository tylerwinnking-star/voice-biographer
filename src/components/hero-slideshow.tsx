"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Hero background: an 8-second silent looping video of a mother and her adult daughter, then a slow crossfade
// into two warm parent + adult-child photos (CSS, see .hero-slide in globals.css; each slide shows for 7s).
// Decorative: hidden from screen readers, and the headline carries the meaning.
// Motion controls (WCAG 2.2.2): a visible Pause/Play button stops the video and the slideshow; hovering or focusing
// anything in the hero also pauses the slideshow. With "reduce motion" on, the video never plays (its poster image
// shows) and the slides don't change.
// object-position keeps faces in frame on narrow phones and wide desktops.
const PHOTOS = [
  { src: "/images/hero-2.jpg", position: "55% 35%" },
  { src: "/images/hero-1.jpg", position: "34% 35%" },
];

// Each slide is shown for 7s with a 1.5s crossfade; the negative delay makes the first slide visible on load.
const delay = (i: number) => `${i * 7 - 1.5}s`;

export default function HeroSlideshow() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(query.matches);
      if (query.matches) video.current?.pause();
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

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
      <div className="hero-bg absolute inset-0 -z-20 overflow-hidden" data-paused={paused || undefined} aria-hidden>
        <div className="hero-slide absolute inset-0" style={{ animationDelay: delay(0) }}>
          {/* Pexels 7231642 by cottonbro studio, trimmed to 8s, 1280px, no audio track (~0.7 MB) */}
          <video
            ref={video}
            className="h-full w-full object-cover object-[72%_35%] sm:object-[62%_35%]"
            src="/videos/hero-family.mp4"
            poster="/videos/hero-family-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            tabIndex={-1}
          />
        </div>
        {PHOTOS.map((s, i) => (
          <div key={s.src} className="hero-slide absolute inset-0" style={{ animationDelay: delay(i + 1) }}>
            <Image
              src={s.src}
              alt=""
              fill
              sizes="100vw"
              quality={80}
              className="object-cover saturate-[1.05] sepia-[0.12]"
              style={{ objectPosition: s.position }}
            />
          </div>
        ))}
      </div>
      {!reducedMotion && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          className="absolute right-4 bottom-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso/70 px-4 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur-sm hover:bg-espresso/85 sm:right-8 sm:bottom-8"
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
          {paused ? "Play background" : "Pause background"}
        </button>
      )}
    </>
  );
}
