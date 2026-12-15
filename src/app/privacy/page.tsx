import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy Policy | ${BRAND}` };

const mail = (
  <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
    {CONTACT_EMAIL}
  </a>
);

// Plain-English DRAFT, written from what the code does on December 15, 2026. Have it reviewed by a lawyer before
// launch, and update it whenever a new service starts handling personal data.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 15, 2026">
      <section>
        <p>
          {BRAND} helps families save the stories of the people they love. An AI biographer phones someone you choose
          once a week, and the conversation is recorded, transcribed and written up for your family. This policy
          explains, in plain English, what we collect, who handles it, and the choices you have.
        </p>
      </section>

      <section>
        <h2>What we collect</h2>
        <h3>About you (the account holder)</h3>
        <ul>
          <li>Your email address, which you use to sign in.</li>
          <li>What your parent calls you (for example &ldquo;Sarah&rdquo;), if you choose to tell us.</li>
          <li>
            Your plan and its status. Payments are handled by Stripe: we never see or store your full card number.
          </li>
        </ul>
        <h3>About the person we call</h3>
        <ul>
          <li>Their name, phone number, timezone, and the day and time you choose for calls.</li>
          <li>The story topics you suggest.</li>
          <li>
            A record of your permission for the first call: when you gave it, the wording, and the phone number it
            covered.
          </li>
          <li>
            Their own answer when the biographer asks permission to record and keep calling: when they said yes, the
            wording, and the number it covered (or that they said no, or didn&rsquo;t clearly answer).
          </li>
          <li>Whether they&rsquo;ve asked not to be called again, and when.</li>
          <li>
            Their calls: the recording, a transcript, and what we create from it: a short summary, a written chapter and
            a few ideas for the next call. To help the biographer remember earlier conversations, we also keep a
            numerical index of each summary (an &ldquo;embedding&rdquo;).
          </li>
        </ul>
        <h3>Free preview calls</h3>
        <ul>
          <li>
            When you ask for a free 3-minute preview, we save your email address, the first name and story topic you
            entered, scrambled (hashed) versions of the phone number and your internet (IP) address, when you confirmed
            you have permission to have the number called, whether you ticked the box for marketing emails, and whether
            the call went through.
          </li>
          <li>
            We use these to allow one free preview per phone number and email, and a few per network each day. We send
            updates and offers by email only if you ticked that (optional, unticked) box, and you can unsubscribe
            anytime.
          </li>
          <li>
            The preview call starts by asking permission to record. It&rsquo;s recorded and transcribed by our calling
            provider, Vapi. We don&rsquo;t save its recording or transcript, and we delete them at Vapi after 30 days.
          </li>
        </ul>
        <h3>Technical information</h3>
        <ul>
          <li>
            Our hosting provider records basic request details, such as IP address, browser type and the pages
            requested, to run and secure the site.
          </li>
          <li>
            To stop abuse, we briefly keep hashed counters of recent requests (for example, sign-in emails sent). These
            are deleted after two days.
          </li>
        </ul>
      </section>

      <section>
        <h2>Cookies</h2>
        <p>
          We use cookies only to keep you signed in. We don&rsquo;t use analytics, advertising or tracking cookies, and we
          don&rsquo;t follow you around the web. Stripe&rsquo;s checkout page, which is run by Stripe, uses its own cookies
          to process payments and prevent fraud.
        </p>
      </section>

      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To place the calls you schedule, and to help the biographer remember earlier conversations.</li>
          <li>To create summaries and written chapters from each call and show them on your dashboard.</li>
          <li>To run your account, take payments, prevent abuse, and send you emails about your account.</li>
          <li>
            If you opted in, to send you updates and offers about {BRAND} by email. You can unsubscribe anytime.
          </li>
        </ul>
        <p>
          We don&rsquo;t sell personal information, we don&rsquo;t share it for targeted advertising, and we never use your
          family&rsquo;s stories for advertising.
        </p>
      </section>

      <section>
        <h2>Who handles your data (including AI providers)</h2>
        <p>
          Only you can see your dashboard, with its recordings, transcripts and chapters. To run {BRAND}, we use these
          service providers (subprocessors), who may use the data only to provide their service to us. The AI providers
          are Vapi, OpenAI and Anthropic:
        </p>
        <ul>
          <li>
            <strong>Vercel</strong>: hosts the website and runs our servers. It receives request details such as IP
            addresses.
          </li>
          <li>
            <strong>Supabase</strong>: our database and sign-in system. It stores your account, the details of the
            people we call, and call transcripts, summaries and chapters, and it sends sign-in emails.
          </li>
          <li>
            <strong>Stripe</strong>: processes payments and stores your payment details and billing history.
          </li>
          <li>
            <strong>Vapi</strong>: places, records and transcribes the calls, and stores the call recordings. Vapi connects
            calls over the phone network through a telephone carrier (such as Twilio).
          </li>
          <li>
            <strong>OpenAI</strong>: provides the AI voice and conversation model used during calls (through Vapi), and
            creates the embeddings we use to recall past stories.
          </li>
          <li>
            <strong>Anthropic</strong>: its Claude model writes the summaries, chapters and ideas for the next call from
            each transcript.
          </li>
          <li>
            <strong>Google Workspace</strong>: our support email. If you email us, your message is stored there.
          </li>
          <li>
            <strong>An email delivery service (Resend)</strong>, when we use one: to send account emails such as trial
            reminders, and updates if you opted in.
          </li>
          <li>
            <strong>Cloudflare Turnstile</strong>, when it&rsquo;s switched on: a check on the free-preview form that
            helps stop automated abuse. It sees your browser and IP address.
          </li>
        </ul>
        <p>
          We may also share information if the law requires it, to protect someone&rsquo;s safety, or as part of a sale or
          merger of our business, in which case this policy would continue to apply.
        </p>
      </section>

      <section>
        <h2>Call consent and recording</h2>
        <p>
          Calls are recorded so they can become your family&rsquo;s stories. When you add someone, you confirm you have
          their permission for a first call. On that call, and on any call until they&rsquo;ve said yes, the biographer
          says it&rsquo;s an AI and asks them directly whether it&rsquo;s okay to record and keep calling. It carries on
          only after a clear yes, which we record. If they say no or don&rsquo;t clearly say yes, it ends the call and we
          delete that call&rsquo;s recording and transcript. We only call between 9:00 AM and 8:00 PM in their time
          zone.
        </p>
      </section>

      <section>
        <h2>Stopping calls (opt-out)</h2>
        <p>
          Anyone we call can hang up at any time. If they tell the biographer they don&rsquo;t want to be called, or say
          no when it asks permission, we stop their calls, and the family sees this on their dashboard. Only our support
          team can restart them, after confirming with the person. They can also ask us to delete their recordings and
          details (see below).
        </p>
      </section>

      <section>
        <h2>Voice data</h2>
        <p>
          Call recordings contain the voices of the person we call and the AI biographer. We use them only to provide
          {" "}{BRAND}: to make the transcript, summary and chapter, and so your family can listen. We don&rsquo;t create
          voiceprints, we don&rsquo;t use voices to identify or verify anyone, and we don&rsquo;t use recordings to train
          AI models. Recordings are stored by Vapi and played to you through short-lived private links.
        </p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <ul>
          <li>
            Your account, the details of the people we call, and their recordings, transcripts and chapters: for as long
            as your account is open. When you delete your account, they&rsquo;re deleted.
          </li>
          <li>Free-preview details: up to 24 months, then they&rsquo;re deleted automatically.</li>
          <li>Free-preview recordings and transcripts (kept only by Vapi): 30 days, then deleted.</li>
          <li>
            Recordings and transcripts of calls where the person didn&rsquo;t say yes to recording: deleted straight away.
          </li>
          <li>Payment event records we use to avoid processing a payment twice: 30 days.</li>
          <li>Hashed request counters used to prevent abuse: two days.</li>
          <li>
            Payment records: Stripe keeps these for as long as tax and accounting laws require, even after you delete
            your account.
          </li>
          <li>
            Our providers keep server logs and routine backups for a limited time, after which they&rsquo;re deleted.
          </li>
        </ul>
      </section>

      <section>
        <h2>Deleting your data</h2>
        <ul>
          <li>
            <strong>Your account:</strong> go to your dashboard and use <em>Delete account</em>. This cancels any
            subscription right away, stops all calls, and deletes your account, the details of the people you added,
            and their recordings, transcripts, summaries and chapters, including the call records Vapi keeps for us.
          </li>
          <li>
            <strong>If you were called</strong> (or you&rsquo;re asking for someone who was): you can ask us to stop the
            calls and delete the recordings and details. See{" "}
            <Link className="text-clay underline" href="/privacy-request">
              how to make a privacy request
            </Link>
            .
          </li>
        </ul>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>
          You can ask us to tell you what personal information we have about you, to give you a copy, to correct it, or to
          delete it. You can unsubscribe from marketing emails at any time. Depending on where you live (for example,
          California), you may have further rights under your state&rsquo;s law. We won&rsquo;t treat you differently for
          using them. To make a request, email {mail}. We&rsquo;ll reply within 2 business days, and we may need to
          confirm your identity first.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p>
          {BRAND} is for adults. It isn&rsquo;t directed to children under 13, and we don&rsquo;t knowingly collect their
          personal information. If you believe a child has given us information, email us and we&rsquo;ll delete it.
        </p>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          Information is encrypted in transit, and our database only lets each account read its own records. No system
          is perfectly secure, but we work to protect your family&rsquo;s stories.
        </p>
      </section>

      <section>
        <h2>Changes and contact</h2>
        <p>
          If we change this policy in a meaningful way, we&rsquo;ll update the date above and let account holders know.
          Questions about privacy? Email {mail}.
        </p>
      </section>
    </LegalPage>
  );
}
