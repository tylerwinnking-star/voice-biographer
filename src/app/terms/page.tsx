import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Terms of Service | ${BRAND}` };

// Plain-English DRAFT, written from the plans and features in the code on December 15, 2026. Have it reviewed by a
// lawyer before launch. FOR THE LAWYER: the warranty disclaimer, limitation of liability, governing law (Utah),
// dispute resolution and refund sections below are first drafts written by the business, not legal advice. Open
// questions: One-Year Pass refunds; whether to add arbitration or a class-action waiver; the liability cap amount.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 15, 2026">
      <section>
        <p>
          These terms explain how {BRAND} works and what we each agree to. By creating an account or buying a plan, you
          agree to them and to our{" "}
          <Link className="text-clay underline" href="/privacy">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>Who can use {BRAND}</h2>
        <p>
          You must be 18 or older to create an account or buy a plan. {BRAND} is for adults.
        </p>
      </section>

      <section>
        <h2>The service</h2>
        <p>
          {BRAND} phones the person you choose (we&rsquo;ll call them your storyteller) at the day and time you set, for
          a conversation of up to about 10 minutes with an AI biographer. We only call between 9:00 AM and 8:00 PM in the
          storyteller&rsquo;s time zone. Each call is recorded and transcribed, and we
          use AI to write a short summary and a written chapter, which you can see on your dashboard along with the
          recording.
        </p>
      </section>

      <section>
        <h2>The biographer is an AI</h2>
        <p>
          The biographer is an AI, not a person. It says so at the start of every call, and again whenever it&rsquo;s
          asked. Summaries and chapters are
          written by AI and can contain mistakes, so check anything important before you rely on it or share it.
        </p>
      </section>

      <section>
        <h2>Call consent and recording</h2>
        <ul>
          <li>
            When you add someone, you confirm that you have their permission for us to call their number. That covers
            one thing: a first call on which the biographer asks them directly.
          </li>
          <li>
            On that first call (and on any call until they&rsquo;ve said yes), the biographer says it&rsquo;s an AI and
            asks: &ldquo;Is it okay if I record our conversation and call you for these story sessions?&rdquo; It carries
            on only if they clearly say yes, and we keep a record of their answer, when they gave it, and the number it
            covers. A new phone number means asking again.
          </li>
          <li>
            If they say no, or don&rsquo;t clearly say yes, the biographer says goodbye and ends the call, and we delete
            that call&rsquo;s recording and transcript. After a no, we stop calling them. After an unclear answer, calls
            pause until you check with them and resume.
          </li>
          <li>
            Recording laws differ from state to state, and some require everyone on a call to agree. That&rsquo;s why
            we ask the storyteller themselves before recording anything we keep.
          </li>
          <li>Give us their correct phone number, and only a number you have permission to have us call.</li>
        </ul>
      </section>

      <section>
        <h2>Stopping calls (opt-out)</h2>
        <ul>
          <li>
            The person we call can hang up at any time. If they tell the biographer they don&rsquo;t want to be called
            (for example &ldquo;stop calling&rdquo;, &ldquo;remove me&rdquo; or &ldquo;not interested&rdquo;), we stop
            their calls.
          </li>
          <li>
            Once someone has asked us to stop, you can&rsquo;t restart their calls from your dashboard. If they change
            their mind, contact support and we&rsquo;ll confirm with them first.
          </li>
          <li>
            They can also ask us to stop calling and to delete their recordings and details, even if the request
            doesn&rsquo;t come from you. See{" "}
            <Link className="text-clay underline" href="/privacy-request">
              privacy requests
            </Link>
            .
          </li>
        </ul>
      </section>

      <section>
        <h2>Plans and payment</h2>
        <ul>
          <li>
            <strong>3-call pack:</strong> $25, paid once. It covers three calls, to be used within a year, and never
            renews.
          </li>
          <li>
            <strong>Monthly:</strong> starts with a 7-day free trial for new subscribers (one trial per account). After
            the trial, it costs $23 a month, charged to your card automatically every month until you cancel. Your price
            stays $23 a month for as long as you stay subscribed without a break. If you cancel during the trial, you
            won&rsquo;t be charged.
          </li>
          <li>
            <strong>One-Year Pass:</strong> $219, paid once, for a year of weekly calls (52) from the date of purchase.
            It never renews, and it can be bought as a gift.
          </li>
        </ul>
        <p>Payments are processed by Stripe. Prices are in US dollars.</p>
      </section>

      <section>
        <h2>Automatic renewal and cancelling</h2>
        <ul>
          <li>
            Monthly renews automatically: after the free trial, your card is charged $23 every month until you cancel.
            We show these terms next to the button before you buy and on the checkout page. If we can, we&rsquo;ll also
            email you a reminder a few days before your trial ends.
          </li>
          <li>
            You can cancel online at any time: go to your dashboard, open <em>Plan and billing</em>, and choose{" "}
            <em>Manage billing or cancel</em>. You can also email us and we&rsquo;ll cancel it for you.
          </li>
          <li>
            Cancelling stops all future charges. Calls continue until the end of the period you&rsquo;ve already paid for
            (or the end of your free trial), and then they stop.
          </li>
          <li>The 3-call pack and the One-Year Pass are paid once and never renew, so there&rsquo;s nothing to cancel.</li>
          <li>
            You can delete your account at any time from your dashboard. That cancels any subscription immediately, stops
            all calls, and deletes your family&rsquo;s recordings, transcripts and chapters.
          </li>
        </ul>
      </section>

      <section>
        <h2>Refunds</h2>
        <ul>
          <li>
            <strong>Monthly:</strong> the 7-day free trial is how to try it, and cancelling during the trial costs
            nothing. After that, we don&rsquo;t give refunds or credits for partial months: when you cancel, you keep
            access until the end of the month you&rsquo;ve paid for.
          </li>
          <li>
            <strong>3-call pack:</strong> if you haven&rsquo;t used any of its calls, email us and we&rsquo;ll refund it.
            Once a call has been used, the pack can&rsquo;t be refunded.
          </li>
          <li>
            <strong>One-Year Pass:</strong> if something isn&rsquo;t right, email us and we&rsquo;ll work it out with you.
          </li>
          <li>Nothing here limits any refund rights you have under the law where you live.</li>
        </ul>
      </section>

      <section>
        <h2>Your stories belong to your family</h2>
        <p>
          You and your family own the recordings, transcripts and chapters. You give us permission to store and process
          them only so we can provide {BRAND} to you. We don&rsquo;t sell them or use them for advertising.
        </p>
      </section>

      <section>
        <h2>Using {BRAND} responsibly</h2>
        <ul>
          <li>Keep your sign-in email secure, and give us accurate information.</li>
          <li>Don&rsquo;t use {BRAND} to harass, deceive or record anyone without their agreement, or for anything unlawful.</li>
          <li>An account can have up to 5 storytellers.</li>
          <li>We may pause or close an account that breaks these terms, and we&rsquo;ll tell you if we do.</li>
        </ul>
      </section>

      <section>
        <h2>No warranty</h2>
        <p>
          We work hard to make {BRAND} reliable, but it&rsquo;s provided &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;. Calls can fail or be missed, and AI-written summaries and chapters can contain mistakes. To
          the extent the law allows, we make no promises beyond those in these terms, including any implied warranties of
          merchantability, fitness for a particular purpose or non-infringement.
        </p>
      </section>

      <section>
        <h2>Limitation of liability</h2>
        <p>
          To the extent the law allows, {BRAND} isn&rsquo;t liable for indirect, incidental, special, consequential or
          punitive damages, or for lost data, profits or goodwill. Our total liability for any claim about the service is
          limited to the amount you paid us in the 12 months before the claim arose. Some places don&rsquo;t allow these
          limits, so they may not apply to you.
        </p>
      </section>

      <section>
        <h2>Governing law and disputes</h2>
        <p>
          These terms are governed by the laws of the State of Utah, without regard to its conflict-of-law rules. If you
          have a problem, please email us first: most things can be sorted out quickly, and we&rsquo;ll try in good faith
          to resolve it within 30 days. If we can&rsquo;t, either of us may bring a claim in small claims court, or
          otherwise in the state or federal courts located in Utah, and we both agree to those courts&rsquo;
          jurisdiction. This doesn&rsquo;t take away any rights you have under the consumer laws of the state where you
          live.
        </p>
      </section>

      <section>
        <h2>Changes and contact</h2>
        <p>
          We may update these terms as {BRAND} grows. If we make a meaningful change, we&rsquo;ll update the date above
          and let account holders know before it applies. Questions? Email{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
