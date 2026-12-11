import Image from "next/image";

// Slow crossfade between three warm, candid parent + adult-child photos. Pure CSS (see .hero-slide in globals.css);
// with prefers-reduced-motion the first photo simply stays put.
// object-position keeps each photo's faces in frame on narrow phones and wide desktops.
const SLIDES = [
  {
    src: "/images/hero-1.jpg",
    alt: "An adult son laughing with his father outdoors under the trees",
    position: "34% 35%",
  },
  {
    src: "/images/hero-2.jpg",
    alt: "A mother and her adult daughter hugging and laughing in golden light",
    position: "55% 35%",
  },
  {
    src: "/images/hero-3.jpg",
    alt: "A father laughing with his grown son on a sunny afternoon",
    position: "78% 40%",
  },
];

export default function HeroSlideshow() {
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden>
      {SLIDES.map((s, i) => (
        <div
          key={s.src}
          className="hero-slide absolute inset-0"
          // Negative delay on the first slide so it's fully visible on load (no fade-in from black).
          style={{ animationDelay: i === 0 ? "-1.5s" : `${i * 7 - 1.5}s` }}
        >
          <Image
            src={s.src}
            alt={s.alt}
            fill
            priority={i === 0}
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
