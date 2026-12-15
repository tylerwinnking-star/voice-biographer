import Image from "next/image";
import data from "./testimonials.json";

// ONLY REAL, PERMISSIONED REVIEWS GO HERE. Each entry must be a genuine review from a real customer, quoted
// accurately, with their written permission to show it (and, for a photo, permission to show their photo). No made-up,
// example, paraphrased-into-praise, or AI-generated reviews or faces, ever: that breaks the FTC's rule on fake reviews.
// With no entries, the wall and the homepage's Stories section don't render at all.

// One entry per card. rating (1–5) and photo (a path under /images/testimonials/) are optional. Without a photo the
// card shows the person's initial.
type Testimonial = {
  name: string;
  relation: string;
  quote: string;
  rating?: number;
  photo?: string;
};

const testimonials = data as Testimonial[];
export const HAS_TESTIMONIALS = testimonials.length > 0;

const AVATAR_TONES = ["bg-clay/15 text-clay-dark", "bg-sage/20 text-sage", "bg-ink/10 text-ink"];

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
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
    <figure className="flex h-full flex-col rounded-3xl bg-sand p-6 shadow-lg shadow-espresso/5 sm:p-7">
      <figcaption className="flex items-center gap-3">
        {t.photo ? (
          <Image
            src={t.photo}
            alt="" // decorative: the name is shown right next to the photo
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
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
      <blockquote className="mt-4 font-serif text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
      {typeof t.rating === "number" && (
        <div className="mt-auto pt-5">
          <Stars rating={t.rating} />
        </div>
      )}
    </figure>
  );
}

// No motion: on phones the cards sit in one swipeable row (with a peek of the next card); from md up they wrap and
// center (3 + 2 on desktop). Each card appears once in the DOM.
export default function TestimonialWall() {
  if (!HAS_TESTIMONIALS) return null;
  return (
    <div className="mx-auto max-w-6xl md:px-8">
      <ul
        className="flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:snap-none md:flex-wrap md:justify-center md:gap-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        aria-label="Family reviews"
        tabIndex={0}
      >
        {testimonials.map((t, i) => (
          <li
            key={t.name}
            className="w-[85%] max-w-[340px] shrink-0 snap-start md:w-[calc((100%-1.5rem)/2)] md:max-w-none lg:w-[calc((100%-3rem)/3)]"
          >
            <Card t={t} tone={AVATAR_TONES[i % AVATAR_TONES.length]} />
          </li>
        ))}
      </ul>
    </div>
  );
}
