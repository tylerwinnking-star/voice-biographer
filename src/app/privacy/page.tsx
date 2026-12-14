import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy Policy | ${BRAND}` };

// Plain-English DRAFT. Have it reviewed by a lawyer before launch.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 11, 2026">
      <section>
        <p>
          {BRAND} helps families save the stories of the people they love. Those stories are personal, and we treat
          them that way. This policy explains, in plain English, what we collect and what we do with it.
        </p>
      </section>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>Your account details: your name, email address, and billing information (handled by our payment processor, Stripe).</li>
          <li>Details about the person we call: their name, phone number, timezone, preferred call time, and the topics you suggest.</li>
          <li>Call recordings and transcripts, plus the summaries and chapters we create from them.</li>
          <li>Basic technical information, such as browser type and pages visited, to keep the site working.</li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To place the weekly calls and help the biographer remember earlier conversations.</li>
          <li>To create your family&rsquo;s podcast episodes, written chapters, and optional printed books.</li>
          <li>To run your account, process payments, and send you service emails.</li>
          <li>To send you updates and offers about {BRAND} by email. You can unsubscribe anytime.</li>
        </ul>
        <p>We never sell your family&rsquo;s stories or personal information, and we never use them for advertising.</p>
      </section>
      <section>
        <h2>Who we share it with</h2>
        <p>
          Recordings and chapters are shared only with the family members you invite. We use a small number of trusted
          service providers to run {BRAND}, such as hosting, telephone calling, payment processing, email, and AI
          services that transcribe and summarize calls. They may process data only to provide those services to us.
        </p>
      </section>
      <section>
        <h2>Consent for calls</h2>
        <p>
          Calls are recorded so they can become your family&rsquo;s stories. When you add someone, you confirm that they
          are happy to receive these calls and to be recorded. The biographer is open about being an AI, and anyone we
          call can ask us to stop at any time.
        </p>
      </section>
      <section>
        <h2>Keeping and deleting your data</h2>
        <p>
          We keep your stories for as long as your account is open. You can download or delete recordings and chapters
          at any time, or ask us to delete your whole account.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about privacy? Email us at <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
