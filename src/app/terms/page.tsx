import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Terms of Service | ${BRAND}` };

// Plain-English DRAFT. Have it reviewed by a lawyer before launch.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 11, 2026">
      <section>
        <p>
          These terms explain how {BRAND} works and what we each agree to. By creating an account, you agree to them.
        </p>
      </section>
      <section>
        <h2>The service</h2>
        <p>
          {BRAND} places weekly phone calls with an AI biographer to the person you choose, records those conversations,
          and turns them into private podcast episodes and written chapters. Printed books are optional and sold
          separately.
        </p>
      </section>
      <section>
        <h2>Your responsibilities</h2>
        <ul>
          <li>Only add people who have agreed to receive the calls and to be recorded.</li>
          <li>Keep your account login secure, and give accurate information.</li>
          <li>Don&rsquo;t use the service to harass anyone or for any unlawful purpose.</li>
        </ul>
      </section>
      <section>
        <h2>Plans and payment</h2>
        <ul>
          <li>3-call packs cost $25 once and cover three calls. They do not renew.</li>
          <li>Monthly plans cost the price shown when you sign up (currently $23 per month) after a free first week, and renew automatically until cancelled.</li>
          <li>One-Year Passes (also given as gifts) cost $219 once and cover one year of weekly calls. They do not renew automatically.</li>
          <li>You can cancel a monthly plan at any time. You&rsquo;ll keep access until the end of the period you&rsquo;ve paid for.</li>
        </ul>
      </section>
      <section>
        <h2>Your stories belong to your family</h2>
        <p>
          You and your family own the recordings, transcripts, and chapters. You give us permission to store and
          process them only so that we can provide the service to you.
        </p>
      </section>
      <section>
        <h2>About AI</h2>
        <p>
          Summaries and chapters are created with the help of AI and may sometimes contain mistakes. You can review and
          correct them, and you should check anything important before printing or sharing it.
        </p>
      </section>
      <section>
        <h2>Changes and contact</h2>
        <p>
          We may update these terms as the service grows, and we&rsquo;ll let you know about meaningful changes. Questions?
          Email <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
