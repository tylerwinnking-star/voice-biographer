import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";
import Reveal from "@/components/reveal";
import HeroSlideshow from "@/components/hero-slideshow";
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
    title: "A printed book, later",
    body: "Printed books aren’t available yet. We’re working on them and will tell you when they are.",
  },
];

const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

// ---------- Pricing ----------
// Monthly is $23/month (Stripe STRIPE_PRICE_MONTHLY), after a free first week, and stays $23 for as long as the
// subscriber stays: no coupon, no later increase.
const MONTHLY_PRICE = 23;
const CALL_PACK_PRICE = 25; // 3 calls, one-time
const YEAR_PASS_PRICE = 219; // 52 weekly calls, one-time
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
    a: "Not yet. Printed books are coming soon. For now, every call gives you a recording and a written chapter in your account.",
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
      <div className={`relative overflow-hidden rounded-lg ${aspect}`}>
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
        {/* Hero: big headline on the left; the slow video and photo slideshow on the right (below the text on phones). */}
        <section className="hero-section paper grid border-b border-ink/15 bg-cream lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2">
          <div className="flex items-center px-5 py-14 sm:px-8 lg:py-20 lg:pr-12 lg:pl-[max(2rem,calc((100vw-1200px)/2+2rem))]">
            <div className="hero-in max-w-[38rem]">
              <h1 className="type-hero">
                Their life stories, in their own{" "}
                <span className="relative inline-block whitespace-nowrap">
                  <em className="font-medium italic">voice</em>.
                  <HandUnderline className="absolute -bottom-1.5 left-0 h-3 w-[calc(100%-0.3em)] text-clay md:-bottom-2.5 md:h-4" />
                </span>
              </h1>
              <p className="mt-8 max-w-lg text-ink/85 md:text-xl md:leading-relaxed">
                Once a week, our AI biographer calls your mom or dad for about ten minutes. They talk. We save the
                recording and turn it into a written chapter you can read.
              </p>
              <div className="mt-9 flex flex-col items-start gap-x-7 gap-y-4 sm:flex-row sm:items-center">
                <PrimaryCta>Start your first free call</PrimaryCta>
                <a href="#sample" className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4 hover:text-clay-dark">
                  Hear a sample call
                </a>
              </div>
              <p className="mt-6 text-[0.9375rem] text-muted">No app to download. They just answer the phone they already have.</p>
            </div>
          </div>
          <div className="relative aspect-[4/3] lg:aspect-auto">
            <HeroSlideshow />
          </div>
        </section>

        {/* Why now */}
        <section id="why-now" className="paper bg-sand py-20 lg:py-28">
          <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
            <div>
              <h2 className="type-h2">Someday you&rsquo;ll wish you&rsquo;d asked. Ask now, while they&rsquo;re here to tell it.</h2>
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

        {/* How it works: a photo beside a numbered list */}
        <section id="how-it-works" className="paper bg-cream py-24 lg:py-32">
          <div className={`${WRAP} grid items-start gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20`}>
            <div className="lg:sticky lg:top-24">
              <Photo
                src="/media/phone-call.jpg"
                alt="A grandmother in a beaded collar laughing into the phone from her armchair"
                caption="Ten minutes on the phone she already has. Nothing new to learn."
                aspect="aspect-[4/5]"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
            <div>
              <p className="text-[0.9375rem] font-semibold text-sage">How it works</p>
              <h2 className="type-h2 mt-3">One short phone call a week</h2>
              <ol className="mt-10 border-t border-ink/15">
                {steps.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-ink/15 py-8 sm:grid-cols-[4rem_1fr]">
                    <span className="font-serif text-4xl leading-none font-medium text-clay-dark sm:text-5xl" aria-hidden>
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="type-h3">
                        <span className="sr-only">Step {i + 1}: </span>
                        {s.title}
                      </h3>
                      <p className="mt-2 text-ink/80">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Full-width photo band */}
        <figure className="bg-espresso">
          <div className="relative h-[56vw] max-h-[680px] min-h-[300px]">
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
              <h2 className="type-h2">A sample call, and the chapter it became</h2>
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

        {/* Pull-quote from the sample call */}
        <section className="bg-clay py-20 text-cream lg:py-28">
          <figure className={WRAP}>
            <blockquote className="max-w-5xl font-serif text-[2.25rem] leading-[1.12] font-medium text-balance md:text-6xl lg:text-[4.25rem]">
              &ldquo;I&rsquo;d give anything to lose that ball in the dark one more time.&rdquo;
            </blockquote>
            <figcaption className="mt-8 text-cream">Ray, near the end of the sample call. Voices recreated for this demo.</figcaption>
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
              caption="Printed books are coming soon. For now, every chapter lives in your account."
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
              Printed books are coming soon.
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

        {/* Closing call to action: a plain espresso band */}
        <section className="bg-espresso py-20 text-cream lg:py-24">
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
