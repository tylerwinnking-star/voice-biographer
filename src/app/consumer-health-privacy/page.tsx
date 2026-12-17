import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Consumer Health Data Privacy Policy | ${BRAND}` };

// Washington's My Health My Data Act policy. Linked from the footer on every page, including the homepage.
export default function ConsumerHealthPrivacyPage() {
  return (
    <LegalPage title="Consumer Health Data Privacy Policy" updated="December 17, 2026" draft={false}>
      <section>
        <p>
          This policy is for Washington residents and anyone whose information we collect in Washington. It covers
          consumer health data: personal information that identifies a person&rsquo;s past, present or future physical
          or mental health.
        </p>
      </section>
      <section>
        <h2>What we collect and why</h2>
        <p>
          In Their Voice records phone conversations in which a storyteller talks about their life. We don&rsquo;t ask
          about health on purpose. If a storyteller, or anyone else on the call, talks about a health condition,
          treatment, injury or disability, that information becomes part of:
        </p>
        <ul>
          <li>the call recording and its transcript;</li>
          <li>the summary and written chapter that AI makes from the call;</li>
          <li>the notes and index that help the biographer remember earlier calls.</li>
        </ul>
        <p>An account holder may also mention someone&rsquo;s health in the story topics they suggest.</p>
        <p>
          We collect and use this information only to provide In Their Voice: to record and transcribe the call, write
          the summary and chapter, show them to the account holder who set up the calls, and help the biographer pick up
          where the last call left off.
        </p>
      </section>
      <section>
        <h2>Where it comes from</h2>
        <ul>
          <li>The storyteller, and anyone else who speaks on a call.</li>
          <li>The account holder, in the story topics they suggest.</li>
        </ul>
      </section>
      <section>
        <h2>What we share, and with whom</h2>
        <p>
          We share recordings, transcripts, summaries and chapters, which can include the health information above,
          with:
        </p>
        <ul>
          <li>
            The account holder who set up the calls, usually a family member. They see them on their private dashboard.
          </li>
          <li>
            Our service providers, the companies that place and record calls, run the AI, and host and store our data.
            Our calling provider, Vapi, handles call recordings and transcripts under its own privacy policy, which says
            it may keep them to help train and improve its AI models.
          </li>
        </ul>
        <p>We have no affiliates, and we don&rsquo;t sell consumer health data.</p>
      </section>
      <section>
        <h2>Your rights and how to use them</h2>
        <p>You can ask us to:</p>
        <ul>
          <li>confirm whether we collect, share or sell your consumer health data;</li>
          <li>
            give you a copy of it, with a list of the third parties we&rsquo;ve shared it with and a way to contact
            them;
          </li>
          <li>stop collecting and sharing it (withdraw your consent);</li>
          <li>delete it.</li>
        </ul>
        <p>
          To ask, use our{" "}
          <Link className="text-clay underline" href="/privacy-request">
            privacy request page
          </Link>{" "}
          or email{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . A storyteller can also tell the biographer on any call that they want the calls to stop.
        </p>
        <p>
          We answer within 45 days. If we need more time, we may take up to 45 more days, and we&rsquo;ll tell you why.
          We don&rsquo;t charge for requests.
        </p>
        <p>
          If we turn down your request, you can appeal by replying to our answer or emailing{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>{" "}
          with &ldquo;Privacy appeal&rdquo; in the subject. We&rsquo;ll answer in writing within 45 days. If we deny
          your appeal, you can file a complaint with the Washington State Attorney General at{" "}
          <a
            className="text-clay underline"
            href="https://www.atg.wa.gov/file-complaint"
            target="_blank"
            rel="noreferrer"
          >
            atg.wa.gov/file-complaint
          </a>
          .
        </p>
        <p>In Their Voice, Syracuse, Utah</p>
      </section>
    </LegalPage>
  );
}
