import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";
import Reveal from "@/components/reveal";
import SampleCallPlayer from "@/components/sample-call-player";
import ChapterPreview from "@/components/chapter-preview";
import TryCallDemo from "@/components/try-call-demo";
import HeroSlideshow from "@/components/hero-slideshow";
import { GIFT_HREF, START_HREF } from "@/lib/site";

const steps = [
  {
    title: "You add their number",
    body: "Pick a day and time that suits them, and share a few stories you'd love to hear: their first job, how they met, the house they grew up in.",
    img: "/media/coffee-together.jpg",
    alt: "A woman laughing with her mother over coffee at a sunny kitchen table",
  },
  {
    title: "We call, once a week",
    body: "A warm, patient biographer rings the phone they already have for about ten minutes. It remembers last week and asks the follow-up you never thought to ask.",
    img: "/media/holding-hands.jpg",
    alt: "Two hands clasped together in warm evening light",
  },
  {
    title: "Your family keeps every story",
    body: "Each call becomes a podcast episode and a written chapter, shared privately with the people you choose.",
    img: "/media/family-table.jpg",
    alt: "Three generations of a family laughing together around a dining table",
  },
];

const outputs = [
  {
    title: "A private family podcast",
    body: "Their real voice, their laugh, the way they pause before the good part. Listen on your commute or share an episode with a cousin.",
    img: "/media/father-son.jpg",
    alt: "An adult son listening closely as his father talks in a sunlit room",
  },
  {
    title: "Written chapters",
    body: "Each call becomes a readable chapter that keeps their words and their way of telling it. No polishing away who they are.",
    img: "/media/photo-album.jpg",
    alt: "Hands turning the pages of an old family photo album",
  },
  {
    title: "A hardcover keepsake",
    body: "When you're ready, gather the chapters into a printed book to pass down. Optional, and ordered separately.",
    img: "/media/keepsake-book.jpg",
    alt: "A cloth-bound hardcover book resting on a wooden table",
  },
];

// PLACEHOLDER QUOTES: illustrative only. Replace with real beta-family testimonials (with permission) before launch.
const testimonials = [
  {
    quote:
      "I gave this to my dad for his 75th. He told our biographer about his time in the Merchant Marines, stories none of us had ever heard. Now I can hear him tell them whenever I want.",
    who: "Placeholder · daughter, gifted it to her dad",
  },
  {
    quote:
      "I listen to Mom's episodes on my drive to work. Hearing her laugh about the time she drove the tractor into the pond gets me every single time.",
    who: "Placeholder · son, listens on his commute",
  },
  {
    quote:
      "My brother, my sister and I each got a copy of Grandpa's book for Christmas. We read it out loud at the table, and he corrected every date.",
    who: "Placeholder · siblings who shared the book",
  },
];

const faqs = [
  {
    q: "Will my parent know it's an AI?",
    a: "Yes. The biographer introduces itself as the story biographer their family set up, and if they ask directly it always tells the truth. Most people simply enjoy having someone who's genuinely curious about their life.",
  },
  {
    q: "Do they need a smartphone or an app?",
    a: "No. We call the phone they already use, landline or mobile. There's nothing to download, log into, or learn. They just answer.",
  },
  {
    q: "What if they miss a call?",
    a: "If they don't pick up, we try again a little later in their call window. You can also start a call anytime from your dashboard, and they can always ask to skip a week.",
  },
  {
    q: "Who can hear the recordings?",
    a: "Only you and the family members you invite. Recordings and chapters are private by default and never used for advertising.",
  },
  {
    q: "How does the printed book work?",
    a: "Once you have chapters you love, you can gather them into a hardcover book. You review every page before it's printed. Books are optional and priced separately from your plan.",
  },
  {
    q: "How does the One-Year Pass work, and can I cancel?",
    a: "The One-Year Pass is a single $129 payment for 52 weekly calls, and it makes a lovely gift. It never renews automatically. Weekly ($9) and monthly ($29) plans can be cancelled anytime from your account.",
  },
];

const PLANS_DISPLAY = [
  {
    name: "Weekly",
    kicker: "Try it week by week",
    price: "$9",
    unit: "/week",
    perCall: "$9 per call",
    features: [
      "1 weekly 10-minute call",
      "Private family podcast",
      "A written chapter after every call",
      "Cancel anytime",
    ],
    comparison: "1 call/week · Lifetime access to every story you record",
    cta: "Start weekly ($9/wk)",
    href: "/checkout?plan=weekly",
    featured: false,
    badge: null,
  },
  {
    name: "Monthly",
    kicker: "First week free",
    price: "$29",
    unit: "/month",
    perCall: "About $6.70 per call",
    features: [
      "Weekly 10-minute calls",
      "Private family podcast",
      "Written chapters",
      "First week free, cancel anytime",
    ],
    comparison: "4–5 calls/month · Lifetime access to every story you record",
    cta: "Start first call free, then $29/mo",
    href: "/checkout?plan=monthly",
    featured: false,
    badge: null,
  },
  {
    name: "One-Year Pass",
    kicker: "Pay once",
    price: "$129",
    unit: " one time",
    perCall: "$2.48 per call",
    features: [
      "52 weekly 10-minute calls",
      "Private family podcast",
      "Written chapters",
      "Paid once, never auto-renews",
    ],
    comparison:
      "52 calls (1 full year) · Lifetime access to all saved stories forever",
    cta: "Get the $129 One-Year Pass",
    href: "/checkout?plan=gift_annual",
    featured: true,
    badge: "Best Value · 63% off",
  },
];

function PrimaryCta({
  className = "",
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={START_HREF}
      className={`inline-flex items-center justify-center rounded-full bg-clay px-7 py-4 text-center text-base font-semibold text-white shadow-lg shadow-clay/25 transition hover:-translate-y-0.5 hover:bg-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${className}`}
    >
      {children ?? <>Start your parent&rsquo;s first call free, then $29/mo</>}
    </Link>
  );
}

function Eyebrow({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.2em] text-balance ${light ? "text-ember" : "text-clay"}`}
    >
      {children}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <SiteNav overHero />
      <main className="flex-1">
        {/* 1. Hero */}
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-espresso text-white">
          <HeroSlideshow />
          {/* Warm scrim: deep at the bottom-left where the text sits, lighter over the faces */}
          <div
            className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/95 via-espresso/50 to-espresso/10 sm:via-espresso/25 sm:to-espresso/5"
            aria-hidden
          />
          <div
            className="absolute inset-0 -z-10 bg-gradient-to-r from-[#3a1d10]/60 via-transparent to-transparent"
            aria-hidden
          />

          <div className="mx-auto w-full max-w-7xl px-5 pt-32 pb-16 sm:px-8 sm:pb-24">
            <div className="max-w-3xl">
              <div className="rise flex flex-col items-start gap-4">
                {/* Above-the-fold price hook */}
                <a
                  href="#pricing"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/25"
                >
                  <span className="rounded-full bg-ember px-2 py-0.5 text-xs font-bold text-espresso">
                    $9
                  </span>
                  Starts at $9/week · Or $129 for a full year
                </a>
                <Eyebrow light>
                  A private story biographer for your family
                </Eyebrow>
              </div>
              <h1 className="rise mt-5 font-serif text-[2.6rem] leading-[1.05] font-semibold text-balance [animation-delay:120ms] sm:text-6xl lg:text-7xl">
                Their life stories,{" "}
                <em className="font-medium text-ember">in their own voice.</em>
              </h1>
              <p className="rise mt-6 max-w-2xl text-lg leading-relaxed text-white/85 [animation-delay:240ms] sm:text-xl">
                One warm, 10-minute phone call a week, on the phone they already
                have. No app to download. Every call becomes a private family
                podcast and a written chapter you&rsquo;ll keep forever.
              </p>
              <div className="rise mt-9 flex flex-col items-start gap-4 [animation-delay:360ms] sm:flex-row sm:items-center sm:gap-6">
                <PrimaryCta />
                <Link
                  href="#pricing"
                  className="inline-flex min-h-11 items-center text-base font-medium text-white/90 underline-offset-4 hover:text-white hover:underline"
                >
                  Or start at $9/week &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Why now */}
        <section
          id="why-now"
          className="relative overflow-hidden bg-sand py-24 sm:py-32"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <Eyebrow>Capture their voice while you can</Eyebrow>
              <p className="mt-6 font-serif text-4xl leading-[1.1] font-semibold text-balance sm:text-5xl lg:text-6xl">
                10 out of 10 people regret not hearing more of their
                parent&rsquo;s or grandparent&rsquo;s story.
              </p>
            </Reveal>
            <Reveal delay={150}>
              <div className="relative">
                <video
                  className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl shadow-espresso/20"
                  src="/media/story-moment.mp4"
                  poster="/media/story-moment-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label="A daughter listening closely as her mother talks by the sea"
                />
                <div className="absolute -bottom-6 -left-4 hidden rounded-2xl bg-cream px-5 py-4 shadow-xl sm:block">
                  <p className="font-serif text-lg italic">
                    &ldquo;Tell me that one again.&rdquo;
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mx-auto mt-20 grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-3">
            {[
              "We always assume there will be another Sunday dinner, another holiday, another chance to ask. Until, one day, there isn't.",
              "Once a voice is gone, you can't get it back: the laugh, the cadence, the little phrases only they say.",
              "The stories are still there, waiting for someone to ask. Capture them now, while they're here to tell them.",
            ].map((t, i) => (
              <Reveal key={i} delay={i * 120}>
                <p className="border-t-2 border-clay/60 pt-6 text-lg leading-relaxed text-ink/80">
                  {t}
                </p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14 text-center">
            <PrimaryCta>Start their first call free</PrimaryCta>
          </Reveal>
        </section>

        {/* 3. How it works */}
        <section id="how-it-works" className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow>How it works</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                Ten minutes a week. A lifetime of stories.
              </h2>
            </Reveal>
            <ol className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <Reveal delay={i * 140}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
                      <Image
                        src={s.img}
                        alt={s.alt}
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover transition duration-700 hover:scale-105"
                      />
                      <span className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-cream font-serif text-xl font-semibold text-clay shadow">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="mt-6 font-serif text-2xl font-semibold">
                      {s.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4–5. Sample call + written chapter */}
        <section
          id="sample"
          className="bg-gradient-to-b from-sand to-cream py-24 sm:py-32"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow>Hear how a call feels</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                From a Tuesday phone call to a chapter worth keeping.
              </h2>
              <p className="mt-4 text-lg text-muted">
                Press play on a sample call, then read the chapter it became.
              </p>
            </Reveal>
            <div className="mt-14 grid gap-8 lg:grid-cols-2">
              <Reveal>
                <SampleCallPlayer />
              </Reveal>
              <Reveal delay={150}>
                <ChapterPreview />
              </Reveal>
            </div>
          </div>
        </section>

        {/* What your family receives */}
        <section className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="max-w-2xl">
              <Eyebrow>What your family receives</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                Their voice, their words, their stories. Kept.
              </h2>
            </Reveal>
            <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
              {outputs.map((o, i) => (
                <Reveal key={o.title} delay={i * 140}>
                  <div className="relative aspect-[3/2] overflow-hidden rounded-3xl">
                    <Image
                      src={o.img}
                      alt={o.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-semibold">
                    {o.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted">{o.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Try it */}
        <section id="try-it" className="bg-espresso py-24 text-cream sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow light>Try a sample call</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                See how the biographer would open with your parent.
              </h2>
              <p className="mt-4 text-lg text-cream/70">
                Type a name and pick a story to see how it opens, then get a free 3-minute preview call on your own phone.
              </p>
            </Reveal>
            <Reveal delay={120} className="mt-12 text-ink">
              <TryCallDemo />
            </Reveal>
          </div>
        </section>

        {/* 7. Stories */}
        <section id="stories" className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow>Stories families have saved</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                &ldquo;I had no idea he&rsquo;d done that.&rdquo;
              </h2>
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal key={i} delay={i * 120}>
                  <figure className="flex h-full flex-col rounded-3xl bg-sand p-8">
                    <span
                      className="font-serif text-6xl leading-none text-clay"
                      aria-hidden
                    >
                      &ldquo;
                    </span>
                    <blockquote className="mt-2 flex-1 font-serif text-xl leading-relaxed">
                      {t.quote}
                    </blockquote>
                    <figcaption className="mt-6 text-sm font-medium text-muted">
                      {t.who}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Pricing */}
        <section id="pricing" className="bg-sand py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow>Simple pricing</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                Start with one call. Keep every story.
              </h2>
            </Reveal>
            <div className="mx-auto mt-14 grid max-w-xl items-stretch gap-6 lg:max-w-none lg:grid-cols-3">
              {PLANS_DISPLAY.map((p, i) => (
                <Reveal key={p.name} delay={i * 120} className="h-full">
                  <div
                    className={`relative flex h-full flex-col rounded-3xl bg-cream p-7 sm:p-8 ${
                      p.featured
                        ? "shadow-xl shadow-clay/15 ring-2 ring-clay"
                        : "ring-1 ring-ink/10"
                    }`}
                  >
                    {p.badge && (
                      <span className="absolute -top-3.5 left-7 rounded-full bg-clay px-3 py-1 text-xs font-bold tracking-wide text-white uppercase shadow">
                        {p.badge}
                      </span>
                    )}
                    <p
                      className={`text-xs font-semibold tracking-widest uppercase ${p.featured ? "text-clay" : "text-sage"}`}
                    >
                      {p.kicker}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-semibold">
                      {p.name}
                    </h3>
                    <p className="mt-3 flex items-baseline gap-1">
                      <span className="font-serif text-5xl font-semibold">
                        {p.price}
                      </span>
                      <span className="text-muted">{p.unit}</span>
                    </p>
                    <p className="mt-1 text-sm font-medium text-clay">
                      {p.perCall}
                    </p>
                    <ul className="mt-6 flex-1 space-y-2.5 text-ink/80">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2">
                          <span className="text-clay" aria-hidden>
                            ✓
                          </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-6 border-t border-ink/10 pt-4 text-sm leading-relaxed text-muted">
                      {p.comparison}
                    </p>
                    <Link
                      href={p.href}
                      className={`mt-6 inline-flex min-h-12 items-center justify-center rounded-full px-5 py-3 text-center text-sm font-semibold transition ${
                        p.featured
                          ? "bg-clay text-white shadow-lg shadow-clay/25 hover:bg-clay-dark"
                          : "border-2 border-clay text-clay hover:bg-clay hover:text-white"
                      }`}
                    >
                      {p.cta}
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-10 text-center text-sm text-muted">
              Printed hardcover book: optional, and ordered separately whenever
              you&rsquo;re ready.
            </Reveal>
          </div>
        </section>

        {/* 9. FAQ */}
        <section id="faq" className="py-24 sm:py-32">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <Reveal className="text-center">
              <Eyebrow>FAQ</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-balance sm:text-5xl">
                Questions families ask
              </h2>
            </Reveal>
            <div className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
              {faqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 60}>
                  <details className="group py-3">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-3 text-lg font-semibold">
                      {f.q}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-clay transition group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 pr-12 leading-relaxed text-muted">
                      {f.a}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="relative isolate overflow-hidden py-28 text-center text-cream sm:py-36">
          <Image
            src="/media/photo-album.jpg"
            alt=""
            fill
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-espresso/80" />
          <Reveal className="mx-auto max-w-3xl px-5">
            <h2 className="font-serif text-4xl leading-tight font-semibold text-balance sm:text-6xl">
              Every family has stories worth keeping.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-cream/80">
              Their first call can happen this week. All they have to do is pick
              up the phone.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4">
              <PrimaryCta />
              <Link
                href={GIFT_HREF}
                className="inline-flex min-h-11 items-center text-sm font-medium text-cream/85 underline-offset-4 hover:underline"
              >
                Or give the $129 One-Year Pass
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
