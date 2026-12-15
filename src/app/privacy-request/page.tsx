import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy requests | ${BRAND}` };

const SUBJECT = "Privacy request: stop calls and delete recordings";
const BODY = [
  "Name of the person who was called:",
  "Phone number that was called:",
  "My name and relationship to them (or \"I'm the person who was called\"):",
  "What I'd like (stop the calls / delete recordings and details / both):",
].join("\n");
const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}`;

// Draft for a lawyer's review, alongside /privacy and /terms. Requests come in by email only (no form, nothing stored
// on the site).
export default function PrivacyRequestPage() {
  return (
    <LegalPage title="Privacy requests" updated="December 14, 2026" draft={false}>
      <section>
        <p>
          {BRAND} calls people because a family member set it up. If you were called, or you&rsquo;re asking on behalf of
          someone who was (for example as their family member, caregiver or executor), you can ask us to:
        </p>
        <ul>
          <li>stop calling that phone number;</li>
          <li>delete the recordings, transcripts, summaries and chapters from those calls;</li>
          <li>delete the details we hold about the person, such as their name and phone number.</li>
        </ul>
        <p>You don&rsquo;t need the account holder&rsquo;s permission, and it doesn&rsquo;t cost anything.</p>
      </section>

      <section>
        <h2>How to ask</h2>
        <p>
          Email us at{" "}
          <a className="text-clay underline" href={MAILTO}>
            {CONTACT_EMAIL}
          </a>{" "}
          and tell us:
        </p>
        <ul>
          <li>the name of the person who was called, and the phone number we called;</li>
          <li>your name, and your relationship to them if you&rsquo;re asking for someone else;</li>
          <li>what you&rsquo;d like: stop the calls, delete the recordings and details, or both.</li>
        </ul>
        <p className="mt-5">
          <a
            href={MAILTO}
            className="inline-flex min-h-12 items-center rounded-full bg-clay px-6 font-semibold text-white no-underline hover:bg-clay-dark"
          >
            Email a privacy request
          </a>
        </p>
      </section>

      <section>
        <h2>What happens next</h2>
        <p>
          We&rsquo;ll reply within 2 business days. We may ask a question to make sure the request is genuine, for
          example by checking with the phone number we called. Once we&rsquo;ve confirmed it, we&rsquo;ll stop the calls
          and delete what you asked us to, and we&rsquo;ll let the account holder know the calls have stopped.
        </p>
        <p>
          Anyone we call can also simply hang up at any time. Account holders can delete everything themselves from their
          dashboard. See our{" "}
          <Link className="text-clay underline" href="/privacy">
            Privacy Policy
          </Link>{" "}
          for more.
        </p>
      </section>
    </LegalPage>
  );
}
