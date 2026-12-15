import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Terms of Service | ${BRAND}` };

// Plain-English DRAFT, written from the plans and features in the code on December 14, 2026. Have it reviewed by a
// lawyer before launch (refunds, liability and dispute terms in particular are not covered yet).
export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 14, 2026">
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
          a conversation of up to about 10 minutes with an AI biographer. Each call is recorded and transcribed, and we
          use AI to write a short summary and a written chapter, which you can see on your dashboard along with the
          recording.
        </p>
      </section>

      <section>
        <h2>The biographer is an AI</h2>
        <p>
          The biographer is an AI, not a person. It says so at the start of every call, along with the fact that the call
          is recorded, and again whenever it&rsquo;s asked. Summaries and chapters are
          written by AI and can contain mistakes, so check anything important before you rely on it or share it.
        </p>
      </section>

      <section>
        <h2>Consent of the person we call</h2>
        <ul>
          <li>
            Only add someone who has agreed to receive these calls and to have them recorded. You confirm this when you add
            them, and again if you change their phone number. Recording laws differ from state to state, and some require
            everyone on a call to agree.
          </li>
          <li>
            If the person tells the biographer they don&rsquo;t want to be called again, we stop their calls. Please only
            resume them if the person tells you they&rsquo;ve changed their mind.
          </li>
          <li>Give us their correct phone number, and only a number you have permission to have us call.</li>
          <li>
            The person we call can hang up at any time, and can ask us to stop calling and to delete their recordings and
            details. See{" "}
            <Link className="text-clay underline" href="/privacy-request">
              privacy requests
            </Link>
            . We&rsquo;ll honor that request even if it doesn&rsquo;t come from you.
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
            <strong>Monthly:</strong> starts with a 7-day free trial. After the trial, it costs $23 a month, charged to
            your card automatically every month until you cancel. Your price stays $23 a month for as long as you stay
            subscribed without a break. If you cancel during the trial, you won&rsquo;t be charged.
          </li>
          <li>
            <strong>One-Year Pass:</strong> $219, paid once, for a year of weekly calls (52) from the date of purchase.
            It never renews, and it can be bought as a gift.
          </li>
        </ul>
        <p>Payments are processed by Stripe. Prices are in US dollars.</p>
      </section>

      <section>
        <h2>Cancelling</h2>
        <ul>
          <li>
            To cancel Monthly, go to your dashboard, open <em>Plan and billing</em>, and choose{" "}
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
