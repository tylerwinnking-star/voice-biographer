import Image from "next/image";
import data from "./testimonials.json";

// The reviews in testimonials.json are EXAMPLES, not real customer reviews. Keep this note on while any example
// remains. Once the wall holds only real reviews (shared with permission), set it to false.
const SHOW_EXAMPLE_NOTE = true;

// One entry per card. rating (1–5) and photo (a path under /images/testimonials/) are optional: add them only for
// real reviews. Without a photo the card shows the person's initial.
type Testimonial = {
  name: string;
  relation: string;
  quote: string;
  rating?: number;
  photo?: string;
};

const testimonials = data as Testimonial[];
const half = Math.ceil(testimonials.length / 2);
const ROWS = [testimonials.slice(0, half), testimonials.slice(half)];

const AVATAR_TONES = ["bg-clay/15 text-clay-dark", "bg-sage/20 text-sage", "bg-ink/10 text-ink"];

// CSS marquee: each row holds its cards twice and slides left by exactly one copy (-50%), so the loop has no seam.
// Spacing is a right margin on every card (not flex gap), which keeps the two copies exactly the same width.
// Paused on hover and keyboard focus. With reduced motion, rows become normal swipeable rows.
const css = `
.tw-row {
  -webkit-mask-image: linear-gradient(to right, transparent, #000 7%, #000 93%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 7%, #000 93%, transparent);
}
.tw-track { display: flex; width: max-content; animation: tw-scroll 60s linear infinite; }
.tw-row[data-direction="right"] .tw-track { animation-direction: reverse; }
.tw-row:hover .tw-track, .tw-row:focus-within .tw-track { animation-play-state: paused; }
@keyframes tw-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) {
  .tw-track { animation: none; padding-inline: 1.25rem; }
  .tw-row { overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 1.25rem; }
  .tw-copy[aria-hidden="true"] { display: none; }
  .tw-card { scroll-snap-align: start; }
}
`;

function Stars({ rating }: { rating: number }) {
  return (
    <div className="mt-4 flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`h-4 w-4 ${i <= rating ? "text-clay" : "text-ink/15"}`}
          fill="currentColor"
          aria-hidden
        >
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

function Card({ t, tone }: { t: Testimonial; tone: string }) {
  return (
    <figure className="tw-card mr-5 flex w-[280px] shrink-0 flex-col rounded-3xl bg-sand p-6 shadow-lg shadow-espresso/5 sm:w-[320px]">
      <figcaption className="flex items-center gap-3">
        {t.photo ? (
          <Image src={t.photo} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-serif text-xl font-semibold ${tone}`}
          >
            {t.name.charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-medium">{t.name}</span>
          <span className="block text-sm text-muted">{t.relation}</span>
        </span>
      </figcaption>
      {typeof t.rating === "number" && <Stars rating={t.rating} />}
      <blockquote className="mt-4 font-serif text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
    </figure>
  );
}

export default function TestimonialWall() {
  return (
    <div>
      <style>{css}</style>
      {SHOW_EXAMPLE_NOTE && (
        <p className="mx-auto mb-10 w-fit max-w-[calc(100%-2.5rem)] rounded-full bg-sand px-4 py-1.5 text-center text-sm font-medium text-muted">
          Example reviews &ndash; real family stories coming soon.
        </p>
      )}
      <div className="flex flex-col gap-2">
        {ROWS.map((row, r) => (
          <div
            key={r}
            className="tw-row overflow-hidden py-4 outline-none focus-visible:ring-2 focus-visible:ring-clay/40"
            data-direction={r === 0 ? "left" : "right"}
            tabIndex={0}
            role="region"
            aria-label={`${SHOW_EXAMPLE_NOTE ? "Example family reviews" : "Family reviews"}, row ${r + 1} of ${ROWS.length}`}
          >
            <div className="tw-track">
              {[0, 1].map((copy) => (
                <div key={copy} className="tw-copy flex" aria-hidden={copy === 1 ? true : undefined}>
                  {row.map((t, i) => (
                    <Card key={t.name} t={t} tone={AVATAR_TONES[(i + r) % AVATAR_TONES.length]} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
