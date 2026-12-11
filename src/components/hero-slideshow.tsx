import Image from "next/image";

// Hero background: an 8-second looping video of a mother and her adult daughter, then a slow crossfade
// into two warm parent + adult-child photos. Pure CSS (see .hero-slide in globals.css); with
// prefers-reduced-motion the first slide (the video's poster frame if autoplay is blocked) simply stays put.
// object-position keeps faces in frame on narrow phones and wide desktops.
const PHOTOS = [
  {
    src: "/images/hero-2.jpg",
    alt: "A mother and her adult daughter hugging and laughing in golden light",
    position: "55% 35%",
  },
  {
    src: "/images/hero-1.jpg",
    alt: "An adult son laughing with his father outdoors under the trees",
    position: "34% 35%",
  },
];

// Each slide is shown for 7s with a 1.5s crossfade; the negative delay makes the first slide visible on load.
const delay = (i: number) => `${i * 7 - 1.5}s`;

export default function HeroSlideshow() {
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden>
      <div
        className="hero-slide absolute inset-0"
        style={{ animationDelay: delay(0) }}
      >
        {/* Pexels 7231642 by cottonbro studio, trimmed to 8s, 1280px, no audio (~0.7 MB) */}
        <video
          className="h-full w-full object-cover object-[72%_35%] sm:object-[62%_35%]"
          src="/videos/hero-family.mp4"
          poster="/videos/hero-family-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
      </div>
      {PHOTOS.map((s, i) => (
        <div
          key={s.src}
          className="hero-slide absolute inset-0"
          style={{ animationDelay: delay(i + 1) }}
        >
          <Image
            src={s.src}
            alt={s.alt}
            fill
            sizes="100vw"
            quality={80}
            className="object-cover saturate-[1.05] sepia-[0.12]"
            style={{ objectPosition: s.position }}
          />
        </div>
      ))}
    </div>
  );
}
