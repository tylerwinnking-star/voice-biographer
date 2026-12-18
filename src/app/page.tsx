import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";
import Reveal from "@/components/reveal";
import StorySteps from "@/components/story-steps";
import { ArrowDownRight, ArrowUpLeft, HandNote, HandUnderline } from "@/components/hand-drawn";
import SampleCallPlayer from "@/components/sample-call-player";
import ChapterPreview from "@/components/chapter-preview";
import TryCallDemo from "@/components/try-call-demo";
import TestimonialWall, { HAS_TESTIMONIALS } from "@/components/testimonial-wall";
import AccountDeletedNotice from "@/components/account-deleted-notice";
import { ADULTS_ONLY, GIFT_HREF, MONTHLY_TRIAL_DISCLOSURE, ONE_TIME_DISCLOSURE, START_HREF } from "@/lib/site";

const steps = [
  {
    title: "You add their number",
    body: "Pick a day and a daytime hour that suits them. Add a few things you’d like to hear about, like their first job, how they met, or the house they grew up in.",
  },
  {
    title: "Our AI biographer calls",
    body: "It rings the phone they already have, landline or mobile, and talks with them for about ten minutes. On the first call it says it’s an AI and asks if it’s okay to record. Each week it picks up where the last call left off.",
  },
  {
    title: "You get the recording and a chapter",
    body: "After each call, the recording and a written chapter appear in your account. Only you can see them.",
  },
];

// The row under the hero: short, true facts about the product. No numbers.
const facts = [
  "Weekly calls to a landline or mobile",
  "Nothing for them to download",
  "Recorded, transcribed and written up",
  "Your family owns the stories",
];

const receives = [
  {
    title: "The recording",
    body: "Every call, in their own voice. Listen any time from your account.",
  },
  {
    title: "A written chapter",
    body: "Each call becomes a page or two of their story, in their words and the way they tell it.",
  },
  {
    title: "A printed book with the One-Year Pass",
    body: "The One-Year Pass includes a printed book of their chapters. On Monthly and the 3-call pack, the book is an additional purchase.",
  },
];

const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

// ---------- Pricing ----------
// Monthly is $23/month (Stripe STRIPE_PRICE_MONTHLY), after a free first week, and stays $23 for as long as the
// subscriber stays: no coupon, no later increase.
const MONTHLY_PRICE = 23;
const CALL_PACK_PRICE = 25; // 3 calls, one-time
const YEAR_PASS_PRICE = 149; // 52 weekly calls, one-time, printed book included
// The One-Year Pass saving is still measured against 12 months at $23 (left as it was).
const YEAR_PASS_COMPARE_BASE = 23 * 12;

const PACK_PER_CALL = CALL_PACK_PRICE / 3;
const YEAR_SAVING = Math.round((1 - YEAR_PASS_PRICE / YEAR_PASS_COMPARE_BASE) * 100);

function buildFaqs() {
  return [
  {
    q: "Will my parent know it's an AI?",
    a: "Yes. At the start of the first call it says it's an AI and asks whether it's okay to record. If they ask again later, it tells them the truth. Most people simply enjoy talking with someone who wants to hear about their life.",
  },
  {
    q: "Do they need a smartphone or an app?",
    a: "No. We call the phone they already use, landline or mobile. There's nothing to download, log into, or learn. They just answer.",
  },
  {
    q: "What if they miss a call?",
    a: "If they don't pick up, we try once more a little later. You can also start a call from your dashboard during daytime hours (9 AM to 8 PM their time), and pause calls anytime.",
  },
  {
    q: "Who can hear the recordings?",
    a: "Only you, from your account. Recordings and chapters are private and never used for advertising.",
  },
  {
    q: "Can I get a printed book?",
    a: `Yes. A printed book of their chapters is included with the $${YEAR_PASS_PRICE} One-Year Pass. On Monthly and the 3-call pack, the printed book is an additional purchase. Every call also gives you a recording and a written chapter in your account.`,
  },
  {
    q: "How does the One-Year Pass work, and can I cancel?",
    a: `The One-Year Pass is a single $${YEAR_PASS_PRICE} payment for a full year of weekly calls (52), and it makes a lovely gift. It never renews automatically. Monthly is $${MONTHLY_PRICE} a month, your price stays $${MONTHLY_PRICE} for as long as you stay subscribed, and you can cancel anytime from your dashboard (Plan and billing, then Manage billing or cancel). It starts with a 7-day free trial. Or try 3 calls for $${CALL_PACK_PRICE}, paid once, with no subscription.`,
  },
  ];
}


type PlanCard = {
  name: string;
  tier: "quiet" | "hero" | "standard";
  kicker: string | null;
  price: string;
  unit: string;
  priceLock?: string;
  priceNote: string | null;
  perCall: string;
  features: string[];
  cta: string;
  href: string;
  badge: string | null;
  disclosure?: string; // small print right under the button (e.g. trial and auto-renewal terms)
};

// Left to right on desktop. On mobile, Monthly (the hero) comes first.
function buildPlans(): PlanCard[] {
  return [
  {
    name: "Individual Calls",
    tier: "quiet",
    kicker: null,
    price: `$${CALL_PACK_PRICE}`,
    unit: " for 3 calls",
    priceNote: "One-time payment, never renews",
    perCall: `About $${PACK_PER_CALL.toFixed(2)} per call`,
    features: ["3 10-minute calls", "A written chapter after each call", "A recording of every call", "No subscription"],
    cta: `Buy 3 calls ($${CALL_PACK_PRICE})`,
    href: "/checkout?plan=calls_3",
    badge: null,
    disclosure: ONE_TIME_DISCLOSURE,
  },
  {
    name: "Monthly",
    tier: "hero",
    kicker: "Our pick for most families",
    price: `$${MONTHLY_PRICE}`,
    unit: "/mo",
    priceLock: "Price locked for as long as you stay",
    priceNote: `Sign up now and keep $${MONTHLY_PRICE}/mo · cancel anytime`,
    perCall: `About $${(MONTHLY_PRICE / 4).toFixed(2)} per call`,
    features: [
      "4 calls a month (one every week)",
      "A written chapter after every call",
      "A recording of every call",
      "Cancel anytime",
    ],
    cta: `Start Monthly: $${MONTHLY_PRICE}/mo`,
    href: "/checkout?plan=monthly",
    badge: null,
    disclosure: MONTHLY_TRIAL_DISCLOSURE,
  },
  {
    name: "One-Year Pass",
    tier: "standard",
    kicker: "Pay once · a lovely gift",
    price: `$${YEAR_PASS_PRICE}`,
    unit: " one time",
    priceNote: "vs. 12 months of Monthly",
    perCall: `About $${(YEAR_PASS_PRICE / 52).toFixed(2)} per call`,
    features: [
      "A full year of weekly calls (52)",
      "A written chapter after every call",
      "A recording of every call",
      "A printed book of their chapters",
      "Paid once, never auto-renews",
    ],
    cta: `Get the $${YEAR_PASS_PRICE} One-Year Pass`,
    href: "/checkout?plan=gift_annual",
    badge: YEAR_SAVING > 0 ? `Save ${YEAR_SAVING}%` : null,
    disclosure: ONE_TIME_DISCLOSURE,
  },
  ];
}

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
      className={`inline-flex min-h-12 items-center justify-center rounded-md bg-clay px-6 py-3 text-center font-semibold text-white hover:bg-clay-dark ${className}`}
    >
      {children ?? <>Start your parent&rsquo;s first call free, then ${MONTHLY_PRICE}/mo</>}
    </Link>
  );
}

// A photo with a short caption underneath, like a print in a family album.
function Photo({
  src,
  alt,
  caption,
  aspect,
  sizes,
}: {
  src: string;
  alt: string;
  caption: string;
  aspect: string;
  sizes: string;
}) {
  return (
    <figure>
      <div className={`window-light relative overflow-hidden rounded-lg ${aspect}`}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
      <figcaption className="mt-3 text-[0.9375rem] text-muted">{caption}</figcaption>
    </figure>
  );
}

export default function Home() {
  const plans = buildPlans();
  const faqs = buildFaqs();
  return (
    <>
      <SiteNav />
      <AccountDeletedNotice />
      <main id="main" tabIndex={-1} className="flex-1">
        {/* Hero: one plain headline over the family-table photo, with open space below the buttons so the family shows
            through, then four facts. */}
        <section data-theme="dark" className="grain-dark overflow-hidden bg-espresso pt-16 text-cream lg:pt-24">
          {/* Backdrop: the family-table photo, decorative and static, with the pull quote's treatment but about 25%
              lighter: espresso overlay (phones 0.65 to 0.59 top to bottom; wider screens 0.65 on the left, 0.61 in the
              middle, 0.45 on the right), window light from the top left, faint grain. The text block below adds a soft
              glow behind itself (.text-glow) so the small text stays readable. */}
          <div className="window-light absolute inset-0 -z-10 overflow-hidden" aria-hidden>
            <Image
              src="/media/family-table.jpg"
              alt=""
              fill
              sizes="100vw"
              quality={70}
              className="object-cover object-[62%_30%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,22,18,0.65)_0%,rgba(30,22,18,0.59)_100%)] md:bg-[linear-gradient(90deg,rgba(30,22,18,0.65)_0%,rgba(30,22,18,0.61)_50%,rgba(30,22,18,0.45)_100%)]" />
          </div>
          <div className={WRAP}>
            <div className="hero-in text-glow">
              {/* Three stacked lines, one sentence each. The spaces between the lines keep the heading reading as one
                  sentence run ("We call your parent. They tell their story. You keep it."). */}
              <h1 className="type-hero max-w-5xl [text-wrap:normal]">
                <span className="block">We call your parent.</span>{" "}
                <span className="block sm:whitespace-nowrap">They tell their story.</span>{" "}
                <span className="block">
                  You{" "}
                  <span className="relative inline-block whitespace-nowrap">
                    keep it
                    <HandUnderline className="absolute -bottom-1.5 left-0 h-3 w-full text-clay md:-bottom-2.5 md:h-4" />
                  </span>
                  .
                </span>
              </h1>
              <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <p className="max-w-xl text-cream/85 [text-shadow:0_1px_2px_rgba(30,22,18,0.8),0_0_14px_rgba(30,22,18,0.7)] md:text-xl md:leading-relaxed">
                  An AI biographer calls once a week for about ten minutes. Each call becomes a recording and a
                  written chapter in your account.
                </p>
                <div className="flex shrink-0 flex-col items-start gap-x-7 gap-y-4 sm:flex-row sm:items-center">
                  <PrimaryCta>Start your first free call</PrimaryCta>
                  <a href="#sample" className="inline-flex min-h-11 items-center font-semibold text-cream underline underline-offset-4 [text-shadow:0_1px_2px_rgba(30,22,18,0.8),0_0_14px_rgba(30,22,18,0.7)] hover:text-cream/80">
                    Hear a sample call
                  </a>
                </div>
              </div>
            </div>
            {/* Open space (about the height the video used) so the family in the photo shows through. Nothing in it. */}
            <div className="mt-12 aspect-[4/3] sm:aspect-[16/9] lg:mt-16 lg:aspect-[2/1]" aria-hidden />
            <ul className="grid py-8 text-cream/85 sm:grid-cols-2 lg:grid-cols-4 lg:py-10">
              {facts.map((f) => (
                <li
                  key={f}
                  className="border-t border-cream/20 py-4 text-[0.9375rem] first:border-t-0 sm:nth-2:border-t-0 sm:even:border-l sm:even:pl-6 lg:border-t-0 lg:border-l lg:px-6 lg:py-1 lg:first:border-l-0 lg:first:pl-0"
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Why now */}
        <section id="why-now" className="paper bg-sand py-20 lg:py-28">
          <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
            <div>
              <h2 className="type-h2">Ask while they&rsquo;re here to tell it.</h2>
              <p className="mt-6 text-ink/85">
                We assume there will be another Sunday dinner and another chance to ask about the farm, the Navy, or how
                they met. Then one day the chance is gone.
              </p>
              <p className="mt-4 text-ink/85">
                A photo shows what they looked like. A recording keeps how they sounded: the laugh, the pauses, the
                phrases only they use.
              </p>
            </div>
            <Photo
              src="/media/photo-album.jpg"
              alt="Hands holding open an old family album: kids on a horse, a farmhouse, a 1930s car parked in the yard"
              caption="The album nobody has opened since the move, and one person left who knows all the names."
              aspect="aspect-[3/2]"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>
        </section>

        {/* How it works: three steps; the picture changes as you scroll (components/story-steps.tsx). */}
        <section id="how-it-works" className="paper bg-cream py-24 lg:py-28">
          <div className={WRAP}>
            <h2 className="type-h2 max-w-2xl">One short call a week</h2>
            <div className="mt-12 lg:mt-14">
              <StorySteps steps={steps} />
            </div>
          </div>
        </section>

        {/* Full-width photo band */}
        <figure className="bg-espresso">
          <div className="window-light relative h-[56vw] max-h-[680px] min-h-[300px] overflow-hidden">
            <Image
              src="/media/father-son-laughing.jpg"
              alt="A father and his grown son laughing face to face, the son's hands clasped near his chin"
              fill
              sizes="100vw"
              className="object-cover object-[50%_35%]"
            />
          </div>
          <figcaption className={`${WRAP} py-5 font-serif text-xl text-cream md:text-2xl`}>
            Some stories only come out when someone asks.
          </figcaption>
        </figure>

        {/* Sample call and the chapter it became: the centerpiece */}
        <section id="sample" className="overflow-x-clip bg-sage py-24 text-cream lg:py-32">
          <Reveal className={WRAP}>
            <div className="max-w-2xl">
              <h2 className="type-h2">Hear a call. Read the chapter.</h2>
              <p className="mt-5 text-cream">
                Press play to hear part of a call, then read the page we wrote from it.
              </p>
            </div>
            <div className="mt-14 grid items-start gap-16 lg:grid-cols-[5fr_7fr] lg:gap-14">
              <div>
                <div className="mb-2 flex items-end justify-center gap-1 lg:justify-start lg:pl-4">
                  <HandNote className="text-cream">Press play. This is week 6 with Ray.</HandNote>
                  <ArrowDownRight className="h-14 w-14 shrink-0 translate-y-5 text-cream" />
                </div>
                <SampleCallPlayer />
              </div>
              <div className="lg:pt-20">
                <ChapterPreview />
                <div className="mt-8 flex items-start justify-end gap-1 pr-2">
                  <ArrowUpLeft className="h-14 w-14 shrink-0 -translate-y-4 text-cream" />
                  <HandNote className="text-cream">Written from his own words.</HandNote>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Pull-quote from the sample call, over a darkened family photo (decorative: the quote carries the meaning).
            Overlay: phones 0.86 to 0.78 top to bottom; wider screens 0.86 behind the text column easing to 0.6 at the
            right edge. Window light from the top left (.window-light) and a faint grain (.grain-dark). */}
        <section data-theme="dark" className="grain-dark overflow-hidden bg-espresso py-20 text-cream lg:py-28">
          <div className="quote-photo window-light absolute inset-0 -z-10 overflow-hidden" aria-hidden>
            <Image
              src="/media/family-table.jpg"
              alt=""
              fill
              sizes="100vw"
              quality={70}
              className="object-cover object-[62%_30%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,22,18,0.86)_0%,rgba(30,22,18,0.78)_100%)] md:bg-[linear-gradient(90deg,rgba(30,22,18,0.86)_0%,rgba(30,22,18,0.82)_50%,rgba(30,22,18,0.6)_100%)]" />
          </div>
          <figure className={WRAP}>
            <blockquote className="max-w-5xl font-serif text-[2.25rem] leading-[1.12] font-medium text-balance md:text-6xl lg:text-[4.25rem]">
              &ldquo;I&rsquo;d give anything to lose that ball in the dark one more time.&rdquo;
            </blockquote>
            <figcaption className="mt-8 flex max-w-xl items-center gap-4 text-cream/85">
              <span className="h-px w-10 bg-clay" aria-hidden />
              Ray, near the end of the sample call. Voices recreated for this demo.
            </figcaption>
          </figure>
        </section>

        {/* What your family receives */}
        <section className="paper bg-cream py-20 lg:py-24">
          <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
            <div>
              <h2 className="type-h2">What your family gets</h2>
              <dl className="mt-8 border-t border-ink/15">
                {receives.map((r) => (
                  <div key={r.title} className="border-b border-ink/15 py-6">
                    <dt className="type-h3">{r.title}</dt>
                    <dd className="mt-1.5 text-ink/80">{r.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Photo
              src="/media/keepsake-book.jpg"
              alt="A plain cloth-bound book with a red spine, lying on a wooden table"
              caption="The printed book comes with the One-Year Pass. Every chapter also lives in your account."
              aspect="aspect-[4/5] max-h-[560px]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </section>

        {/* Try it: the free preview call */}
        <section id="try-it" className="paper border-t border-ink/15 bg-sand py-20 lg:py-28">
          <div className={WRAP}>
            <div className="max-w-2xl">
              <h2 className="type-h2">Try it on your own phone</h2>
              <p className="mt-5 text-ink/85">
                Pick a story and see how the biographer would start. Then get a free three-minute preview call.
              </p>
            </div>
            <div className="mt-12">
              <TryCallDemo />
            </div>
          </div>
        </section>

        {/* Stories: only when there are real, permissioned reviews (see src/components/testimonial-wall.tsx). */}
        {HAS_TESTIMONIALS && (
          <section id="stories" className="py-20 lg:py-24">
            <div className={WRAP}>
              <h2 className="type-h2">Stories families have saved</h2>
            </div>
            <div className="mt-10">
              <TestimonialWall />
            </div>
          </section>
        )}

        {/* Pricing */}
        <section id="pricing" className="paper bg-cream py-24 lg:py-32">
          <Reveal className={WRAP}>
            <div className="max-w-2xl">
              <h2 className="type-h2">Plans and prices</h2>
              <p className="mt-5 text-ink/85">Every plan includes the recording and a written chapter after each call.</p>
            </div>
            <div className="mx-auto mt-12 grid max-w-xl items-stretch gap-6 lg:max-w-none lg:grid-cols-3">
              {plans.map((p) => {
                const hero = p.tier === "hero";
                return (
                  <div
                    key={p.name}
                    // Phones: Monthly first, the 3-call pack last.
                    className={`flex h-full flex-col rounded-lg bg-white p-7 ${
                      hero ? "order-first border-2 border-ink lg:order-none" : "border border-ink/25"
                    } ${p.tier === "quiet" ? "order-last lg:order-none" : ""}`}
                  >
                    <p className={`min-h-6 text-[0.9375rem] font-semibold ${hero ? "text-clay-dark" : "text-sage"}`}>{p.kicker}</p>
                    <h3 className="type-h3 mt-1">{p.name}</h3>
                    <p className="mt-4 flex flex-wrap items-baseline gap-x-1">
                      <span className="font-serif text-5xl leading-none font-medium">{p.price}</span>
                      <span className="text-muted">{p.unit}</span>
                    </p>
                    {p.priceLock && <p className="mt-3 font-semibold text-ink">{p.priceLock}</p>}
                    {(p.badge || p.priceNote) && (
                      <p className="mt-2 text-[0.9375rem] leading-snug text-muted">
                        {p.badge && <span className="font-semibold text-ink">{p.badge} </span>}
                        {p.priceNote}
                      </p>
                    )}
                    <p className="mt-2 text-[0.9375rem] text-sage">{p.perCall}</p>
                    <ul className="mt-6 flex-1 space-y-2.5 border-t border-ink/15 pt-6 text-ink/85">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2.5">
                          <span className="text-sage" aria-hidden>
                            ✓
                          </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={p.href}
                      className={`mt-8 inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 text-center font-semibold ${
                        hero ? "bg-clay text-white hover:bg-clay-dark" : "border border-ink/60 text-ink hover:bg-ink/5"
                      }`}
                    >
                      {p.cta}
                    </Link>
                    {p.disclosure && <p className="mt-3 text-sm leading-snug text-muted">{p.disclosure}</p>}
                  </div>
                );
              })}
            </div>
            <p className="mt-10 text-sm text-muted">
              The printed book is included with the ${YEAR_PASS_PRICE} One-Year Pass, and is an additional purchase on
              Monthly and the 3-call pack.
              <span className="mt-1 block">
                {ADULTS_ONLY} By buying, you agree to our{" "}
                <Link href="/terms" className="underline underline-offset-2 hover:text-clay-dark">
                  Terms of Service
                </Link>
                .
              </span>
            </p>
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="paper bg-sand py-16 lg:py-20">
          <div className={`${WRAP} grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-16`}>
            <h2 className="type-h2">Questions families ask</h2>
            <div className="border-t border-ink/20">
              {faqs.map((f) => (
                <details key={f.q} className="group border-b border-ink/20">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="w-5 shrink-0 text-center text-2xl leading-none font-normal text-ink/70" aria-hidden>
                      <span className="group-open:hidden">+</span>
                      <span className="hidden group-open:inline">&minus;</span>
                    </span>
                  </summary>
                  <p className="pr-10 pb-6 text-ink/80">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing call to action: warmer espresso with window light and grain, and a thin line before the footer. */}
        <section data-theme="dark" className="grain-dark espresso-warm border-b border-cream/10 py-20 text-cream lg:py-28">
          <div className={`${WRAP} grid items-end gap-10 lg:grid-cols-2 lg:gap-20`}>
            <div>
              <h2 className="type-h2">Every family has stories worth keeping.</h2>
              <p className="mt-5 max-w-lg text-cream/85">
                Their first call can happen this week. All they have to do is pick up the phone.
              </p>
            </div>
            <div className="flex flex-col items-start gap-4">
              <PrimaryCta />
              <p className="-mt-1 max-w-lg text-sm text-cream/85">
                Monthly: {MONTHLY_TRIAL_DISCLOSURE} {ADULTS_ONLY}
              </p>
              <Link
                href={GIFT_HREF}
                className="inline-flex min-h-11 items-center font-semibold text-cream underline underline-offset-4 hover:text-cream/80"
              >
                Or give the ${YEAR_PASS_PRICE} One-Year Pass
              </Link>
              <p className="-mt-3 text-sm text-cream/85">One-Year Pass: {ONE_TIME_DISCLOSURE}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
