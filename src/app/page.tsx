import Link from "next/link";

const steps = [
  {
    title: "You add their number",
    body: "Pick a day and time that suits them. Share a few topics you'd love to hear about, like their first job, how they met, or the house they grew up in.",
  },
  {
    title: "We call, once a week",
    body: "A warm, patient interviewer rings their regular phone for about 10 minutes. It remembers last week's stories and asks the follow-up questions you never thought to ask.",
  },
  {
    title: "Your family keeps every story",
    body: "Each call becomes an episode in a private family podcast and a cleanly written chapter. At the end of the year, turn the chapters into a printed book.",
  },
];

const outputs = [
  { title: "Private family podcast", body: "Hear their voice telling their stories, any time, in a feed only your family can access." },
  { title: "Written chapters", body: "Each call is turned into a readable chapter that keeps their words and their way of telling it." },
  { title: "A printed book", body: "If you'd like one, we'll gather the chapters into a hardcover keepsake to pass down." },
];

const faqs = [
  {
    q: "Do they need a smartphone or an app?",
    a: "No. We call the phone they already use, landline or mobile. There's nothing to download, log into, or learn.",
  },
  {
    q: "Who hears the recordings?",
    a: "Only you and the family members you invite. Recordings and chapters are private by default and never used for advertising.",
  },
  {
    q: "What if they'd rather skip a week?",
    a: "They can say so on the call, or you can pause anytime from your account. You can cancel whenever you like.",
  },
];

function PrimaryCta({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/checkout?plan=monthly"
      className={`inline-flex items-center justify-center rounded-full bg-clay px-7 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${className}`}
    >
      Start your parent&rsquo;s first call free, then $29/mo
    </Link>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-serif text-xl font-semibold">Voice Biographer</span>
        <Link href="/login" className="text-sm font-medium text-muted hover:text-ink">
          Sign in
        </Link>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-12 text-center sm:pt-20">
        <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-sage">
          Your family&rsquo;s stories, kept for good
        </p>
        <h1 className="font-serif text-4xl leading-tight font-semibold sm:text-6xl">
          Preserve your parent&rsquo;s life stories with one 10-minute phone call a week.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          A warm, curious interviewer calls them on the phone they already have. No app for them to download, nothing
          to set up. You get their voice, their words, and their stories, saved for your family.
        </p>
        <div className="mt-10 flex flex-col items-center gap-4">
          <PrimaryCta />
          <Link href="/checkout?plan=gift_annual" className="text-sm font-medium text-clay underline-offset-4 hover:underline">
            Or give a one-year gift pass for $129
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-sand py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center font-serif text-3xl font-semibold sm:text-4xl">How it works</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl bg-cream p-8">
                <span className="font-serif text-3xl text-clay">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What you get */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center font-serif text-3xl font-semibold sm:text-4xl">What your family receives</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {outputs.map((o) => (
            <div key={o.title} className="border-t-2 border-clay pt-6">
              <h3 className="text-lg font-semibold">{o.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{o.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-sand py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="text-center font-serif text-3xl font-semibold sm:text-4xl">Simple pricing</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col rounded-2xl bg-cream p-8 ring-2 ring-clay">
              <h3 className="text-lg font-semibold">Monthly</h3>
              <p className="mt-2">
                <span className="font-serif text-4xl font-semibold">$29</span>
                <span className="text-muted">/month</span>
              </p>
              <p className="mt-3 flex-1 leading-relaxed text-muted">
                Weekly calls, the family podcast, and written chapters. The first week is free. Cancel anytime.
              </p>
              <PrimaryCta className="mt-8 text-sm" />
            </div>
            <div className="flex flex-col rounded-2xl bg-cream p-8">
              <h3 className="text-lg font-semibold">Gift pass</h3>
              <p className="mt-2">
                <span className="font-serif text-4xl font-semibold">$129</span>
                <span className="text-muted">/year</span>
              </p>
              <p className="mt-3 flex-1 leading-relaxed text-muted">
                A full year of weekly calls, paid once. A thoughtful gift for a birthday, Mother&rsquo;s Day, or
                Father&rsquo;s Day. It doesn&rsquo;t renew automatically.
              </p>
              <Link
                href="/checkout?plan=gift_annual"
                className="mt-8 inline-flex items-center justify-center rounded-full border-2 border-clay px-7 py-4 text-sm font-semibold text-clay transition hover:bg-clay hover:text-white"
              >
                Give the $129 gift pass
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <h2 className="text-center font-serif text-3xl font-semibold sm:text-4xl">Questions families ask</h2>
        <dl className="mt-10 divide-y divide-ink/10">
          {faqs.map((f) => (
            <div key={f.q} className="py-6">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-12 text-center">
          <PrimaryCta />
        </div>
      </section>

      <footer className="border-t border-ink/10 py-8 text-center text-sm text-muted">
        &copy; Voice Biographer. Every family has stories worth keeping.
      </footer>
    </main>
  );
}
