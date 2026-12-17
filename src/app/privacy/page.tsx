import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy Policy | ${BRAND}` };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 17, 2026" draft={false}>
      <section>
        <p>
          In Their Voice (&ldquo;we&rdquo;, &ldquo;us&rdquo;) runs tryintheirvoice.com from Syracuse, Utah. This policy
          explains what personal information we collect, how we use it, and the choices you have.
        </p>
      </section>
      <section>
        <h2>The short version</h2>
        <ul>
          <li>
            In Their Voice phones a person a customer chooses (the storyteller). An AI biographer talks with them, the
            call is recorded and transcribed, and AI writes a summary and a chapter for the customer&rsquo;s family.
          </li>
          <li>
            The biographer says it is an AI. Until a storyteller has said yes, it asks them directly whether it&rsquo;s
            okay to record and keep calling. If they say no or don&rsquo;t clearly say yes, we end the call, delete our
            copy of that call&rsquo;s recording and transcript, and ask our calling provider to delete its copy.
          </li>
          <li>
            We don&rsquo;t sell personal information. We don&rsquo;t share it for targeted advertising. We don&rsquo;t
            use your family&rsquo;s stories for advertising, and we don&rsquo;t train AI models on recordings ourselves.
            Our calling provider&rsquo;s own policy lets it use call recordings to improve its models (see &ldquo;AI
            providers and training&rdquo; below).
          </li>
          <li>
            We use outside companies (listed below) to place calls, run AI, host the site, store data and take payments.
          </li>
          <li>
            You can ask to see, correct or delete your information. Anyone we&rsquo;ve called can ask us to stop calling
            and delete their recordings, even if they never made an account.
          </li>
        </ul>
      </section>
      <section>
        <h2>Who this policy covers</h2>
        <ul>
          <li>
            <strong>Account holders:</strong> people who create an account or buy a plan.
          </li>
          <li>
            <strong>Storytellers:</strong> people we call because an account holder added them. Most storytellers never
            visit our site or agree to our Terms, so this policy explains what happens to their information too.
          </li>
          <li>
            <strong>Preview visitors:</strong> people who ask for a free preview call on our homepage, and the person
            whose number they enter.
          </li>
          <li>
            <strong>Other people on a call:</strong> anyone else who speaks on a call is recorded along with the
            storyteller.
          </li>
          <li>
            <strong>Site visitors:</strong> anyone who browses tryintheirvoice.com.
          </li>
        </ul>
        <p>In Their Voice is offered only in the United States.</p>
      </section>
      <section>
        <h2>What we collect</h2>
        <h3>About account holders</h3>
        <ul>
          <li>
            Your email address, which you use to sign in. We sign you in with an emailed link; there is no password.
          </li>
          <li>
            What your storyteller calls you (for example &ldquo;Sarah&rdquo;), if you choose to tell us. The biographer
            uses it to introduce the call.
          </li>
          <li>Your plan, its status, when it renews or ends, and how many calls are left on a call pack.</li>
          <li>
            Payment information is collected and held by Stripe. We receive a Stripe customer ID and the status of your
            payments, not your full card number. If you buy without signing in, we use the email you give Stripe to
            create your account.
          </li>
        </ul>
        <h3>About storytellers</h3>
        <ul>
          <li>Name, phone number, time zone, and the day and time chosen for calls.</li>
          <li>Story topics the account holder suggests.</li>
          <li>
            <strong>Permission records:</strong> the account holder&rsquo;s confirmation that they have the
            storyteller&rsquo;s permission for us to call (when it was given, the exact wording shown, and the number it
            covered), and the storyteller&rsquo;s own spoken answer to the recording question (yes, no or unclear, when,
            the wording version, and the number it covered).
          </li>
          <li>
            Whether they&rsquo;ve asked not to be called again, and when, and whether calls were paused because their
            answer was unclear.
          </li>
          <li>
            <strong>Calls:</strong> the audio recording, a transcript, call details (start and end time, length, how the
            call ended, the phone provider&rsquo;s call ID and its cost), and what we create from it: a short summary, a
            written chapter, a few ideas for the next call, and a numerical index of the summary (an
            &ldquo;embedding&rdquo;) that helps the biographer remember earlier calls. Our calling provider may also
            produce its own short call summary and analysis, which we keep with the call.
          </li>
          <li>
            <strong>Missed calls and voicemail:</strong> if a call reaches voicemail, the biographer may speak, and the
            recording and transcript of that attempt are kept with the call record.
          </li>
        </ul>
        <h3>Things people say on calls</h3>
        <p>
          Stories are personal. A storyteller may talk about health, religion, family conflict, finances, or other
          people, including children and people who have died. We don&rsquo;t ask for this kind of information on
          purpose, but it can end up in recordings, transcripts and chapters. We use it only to provide In Their Voice
          to the family, and anyone we called can ask us to delete it.
        </p>
        <h3>Free preview calls</h3>
        <p>Anyone can ask for a free 3-minute preview without an account. When you do, we save:</p>
        <ul>
          <li>your email address;</li>
          <li>
            the storyteller&rsquo;s first name and the story topic you typed (kept to personalize marketing emails if
            you opt in);
          </li>
          <li>
            scrambled (salted and hashed) versions of the phone number and your IP address, not the raw numbers, used
            only to enforce the preview limits;
          </li>
          <li>when you ticked the box confirming you have permission to have the number called;</li>
          <li>whether you ticked the optional, unticked box for marketing emails;</li>
          <li>whether the call went through, and our calling provider&rsquo;s ID for the call.</li>
        </ul>
        <p>
          To place the call, we send the phone number to our calling provider (Vapi). The preview asks permission to
          record, and Vapi records and transcribes it. We don&rsquo;t save the preview&rsquo;s recording or transcript
          ourselves, and our system asks Vapi to delete them after 30 days.
        </p>
        <h3>Technical information</h3>
        <ul>
          <li>
            Our hosting provider (Vercel) logs basic request details, such as IP address, browser type and pages
            requested, to run and secure the site. Our servers also keep error logs that can include account or call
            IDs.
          </li>
          <li>
            To stop abuse, we keep hashed counters of recent requests (for example, sign-in emails sent) for two days.
          </li>
          <li>
            On the preview form, Cloudflare Turnstile checks that you&rsquo;re a person. It sees your browser and IP
            address.
          </li>
          <li>
            We use the phone number&rsquo;s area code (or your browser&rsquo;s time zone) to keep calls inside allowed
            calling hours.
          </li>
        </ul>
      </section>
      <section>
        <h2>Cookies and tracking</h2>
        <ul>
          <li>We use cookies only to keep you signed in.</li>
          <li>
            We don&rsquo;t use analytics, advertising or tracking cookies, and we don&rsquo;t track you across other
            websites.
          </li>
          <li>
            Stripe&rsquo;s checkout page and Cloudflare Turnstile set their own cookies to process payments and stop
            fraud or bots.
          </li>
          <li>
            Because we don&rsquo;t sell or share personal information for advertising, there is nothing for a &ldquo;Do
            Not Track&rdquo; or Global Privacy Control signal to switch off today. If that ever changes, we will honor
            those signals as an opt-out.
          </li>
        </ul>
      </section>
      <section>
        <h2>How we use information</h2>
        <ul>
          <li>
            To place the calls you schedule, at allowed times, and to help the biographer remember earlier
            conversations.
          </li>
          <li>To ask for and record the storyteller&rsquo;s permission, and to honor opt-outs.</li>
          <li>To make summaries and chapters and show them, with the recording, on your dashboard.</li>
          <li>
            To run your account, take payments, send emails about your account (such as sign-in links and trial
            reminders), and give support.
          </li>
          <li>To prevent abuse and fraud, keep the service secure, and fix problems.</li>
          <li>To meet legal obligations and enforce our Terms.</li>
          <li>
            To send updates and offers by email, but only if you ticked the optional box. Every marketing email will
            include an unsubscribe link and our mailing address.
          </li>
        </ul>
      </section>
      <section>
        <h2>What we don&rsquo;t do</h2>
        <ul>
          <li>
            We don&rsquo;t sell personal information, and we don&rsquo;t share it for cross-context behavioral
            (targeted) advertising.
          </li>
          <li>We don&rsquo;t use stories, recordings or transcripts for advertising.</li>
          <li>
            We don&rsquo;t train AI models on recordings or transcripts ourselves. Our calling provider&rsquo;s own
            policy lets it use call recordings to improve its models; see &ldquo;AI providers and training&rdquo; below.
          </li>
          <li>We don&rsquo;t create voiceprints or use voices to identify or verify anyone.</li>
          <li>
            We don&rsquo;t make decisions about people that have legal or similarly significant effects using automated
            processing.
          </li>
        </ul>
      </section>
      <section>
        <h2>Who handles information for us</h2>
        <p>
          Only the account holder can see their dashboard. We share information with these service providers, who
          process it for us to run the service:
        </p>
        <div
          className="mt-4 overflow-x-auto rounded-lg border border-ink/15 bg-white/40"
          role="region"
          aria-label="Service providers and what they receive"
          tabIndex={0}
        >
          <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9375rem] leading-snug">
            <thead className="bg-sand/70">
              <tr>
                <th scope="col" className="border-b border-ink/15 px-4 py-3 font-semibold text-ink">
                  Provider
                </th>
                <th scope="col" className="border-b border-ink/15 px-4 py-3 font-semibold text-ink">
                  What it does
                </th>
                <th scope="col" className="border-b border-ink/15 px-4 py-3 font-semibold text-ink">
                  What it receives
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Vercel
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Hosts the website and runs our servers</td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Request details such as IP address; data passing through our servers
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Supabase
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Database and sign-in system</td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Account details, storyteller details, permission records, transcripts, summaries, chapters,
                  embeddings, preview records; sends sign-in emails
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Stripe
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Payments</td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Name, email, card and billing details, purchase history
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Vapi
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Places, records and transcribes calls and stores the recordings; connects calls through phone carriers
                  (such as Twilio) and the speech and AI services it uses
                </td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Storyteller phone number and name, the call prompt (which can include suggested topics and summaries
                  of earlier calls), call audio, transcripts
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  OpenAI
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  The AI voice and conversation model during calls (through Vapi), and the embeddings we use to recall
                  past stories
                </td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Call audio and conversation (through Vapi); call summaries
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Anthropic
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Writes summaries, chapters and next-call ideas
                </td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Call transcripts</td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Resend
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Sends account emails such as trial reminders, and marketing emails if you opted in
                </td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Your email address and the email content</td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Google Workspace
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Our support email</td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Anything you email us</td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Cloudflare Turnstile
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Bot check on the preview form</td>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Browser details and IP address</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>AI providers and training.</strong> We use OpenAI and Anthropic through business (API) accounts. Their
          published terms for those accounts say they don&rsquo;t use the information to train their models unless the
          customer opts in. Vapi&rsquo;s published privacy policy says it may keep call recordings, transcripts and logs
          to help train and improve its AI models. We will update this list before adding a provider that receives
          recordings or transcripts.
        </p>
        <p>
          <strong>People at In Their Voice.</strong> A small number of people who run In Their Voice can access our
          systems to give support, fix problems and keep the service working, handle privacy requests, look into safety
          concerns or misuse, and meet legal duties. We don&rsquo;t read or listen to your stories for any other reason.
        </p>
        <p>
          <strong>Other disclosures.</strong> We may also share information if the law requires it (for example, a valid
          subpoena or court order), to protect someone&rsquo;s safety, to investigate fraud or abuse, or to enforce our
          Terms. When the law allows, we tell the account holder first. If our business is sold or merged, or moved into
          a company we set up to run In Their Voice, information may transfer to the new owner. The new owner must keep
          honoring this policy for information collected under it, or ask for your agreement to any change.
        </p>
      </section>
      <section>
        <h2>Calls, consent and recording</h2>
        <ul>
          <li>
            <strong>Account holder&rsquo;s permission.</strong> When you add a storyteller, you confirm that they have
            agreed to get calls from our AI biographer at that number, and that they know the calls are recorded.
          </li>
          <li>
            <strong>The storyteller&rsquo;s own answer.</strong> On the first call, and on every call until
            they&rsquo;ve said yes, the biographer says it&rsquo;s an AI and asks them directly whether it&rsquo;s okay
            to record the conversation and to call them for these story sessions. It goes on only after a clear yes. We
            record their answer, when they gave it, and the number it covers. A new phone number means asking again.
          </li>
          <li>
            Recording starts when the call connects, so the question itself is recorded. If the answer is no or unclear,
            we end the call, delete our copy of that call&rsquo;s transcript and recording link, and ask Vapi to delete
            the call. After a no, we stop calling. After an unclear answer, calls pause until the account holder checks
            in and turns them back on.
          </li>
          <li>Later calls open by saying again that the biographer is an AI and that the call is recorded.</li>
          <li>
            <strong>Calling hours:</strong> we only call between 9:00 AM and 8:00 PM in the storyteller&rsquo;s time
            zone, at most two attempts a week.
          </li>
        </ul>
      </section>
      <section>
        <h2>Stopping calls</h2>
        <ul>
          <li>Anyone we call can hang up at any time.</li>
          <li>
            If they tell the biographer they don&rsquo;t want to be called (for example &ldquo;stop calling&rdquo; or
            &ldquo;not interested&rdquo;), or say no to the recording question, we stop their calls. The family sees
            this on their dashboard and can&rsquo;t restart them. Only our support team can, after confirming with the
            person.
          </li>
          <li>
            The biographer listens for these requests, but it can miss unusual wording. If that happens, tell us and
            we&rsquo;ll stop the calls ourselves.
          </li>
          <li>
            Anyone we called can also email{" "}
            <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            , or use our{" "}
            <Link className="text-clay underline" href="/privacy-request">
              privacy request page
            </Link>
            , to stop calls and delete their recordings and details. This works even if the request doesn&rsquo;t come
            from the account holder.
          </li>
          <li>
            However a stop request reaches us, we act on it as soon as we can, and always within 10 business days.
          </li>
        </ul>
      </section>
      <section>
        <h2>How long we keep information</h2>
        <div
          className="mt-4 overflow-x-auto rounded-lg border border-ink/15 bg-white/40"
          role="region"
          aria-label="How long we keep information"
          tabIndex={0}
        >
          <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9375rem] leading-snug">
            <thead className="bg-sand/70">
              <tr>
                <th scope="col" className="border-b border-ink/15 px-4 py-3 font-semibold text-ink">
                  Information
                </th>
                <th scope="col" className="border-b border-ink/15 px-4 py-3 font-semibold text-ink">
                  How long
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Account and storyteller details, permission records, transcripts, summaries and chapters
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  While the account is open. Deleted when you delete the account. We won&rsquo;t remove them from an
                  open account without emailing you at least 30 days ahead.
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Call recordings (the audio)
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Stored by our calling provider, Vapi, for as long as it keeps them for us. When you delete the
                  account, we ask Vapi to delete them.
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Recordings and transcripts of calls where the storyteller didn&rsquo;t say yes
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Our copy is cleared right away, and we ask Vapi to delete its copy at the same time.
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Free-preview records (email, first name, topic, hashed phone and IP)
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Up to 24 months, then deleted automatically. Deleted sooner if you ask.
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Free-preview recordings and transcripts (held only by Vapi)
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  About 30 days, then our system asks Vapi to delete them.
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Payment event records we use to avoid processing a payment twice
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">30 days</td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Hashed request counters used to stop abuse
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">Two days</td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Payment and tax records held by Stripe
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  As long as tax, accounting and anti-fraud laws require, even after you delete your account
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Database backups
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Deleted information can remain in our database provider&rsquo;s backups for a limited time before
                  it&rsquo;s overwritten. We don&rsquo;t restore deleted data from backups except to recover from a
                  system failure, and if we do, we delete it again.
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Server and error logs
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Kept by our providers for their standard periods, then deleted
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Emails you send us
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  Until the request is resolved, and for as long as we need a record of it
                </td>
              </tr>
              <tr>
                <th scope="row" className="border-t border-ink/10 px-4 py-3 align-top font-semibold text-ink">
                  Records of opt-outs
                </th>
                <td className="border-t border-ink/10 px-4 py-3 align-top">
                  We may keep a minimal record (the phone number and the date) after deletion so we don&rsquo;t call
                  that person again.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2>Deleting information</h2>
        <ul>
          <li>
            <strong>Account holders:</strong> use Delete account on your dashboard. It cancels any subscription
            immediately, stops all calls, and deletes your account, your storytellers and their transcripts, summaries
            and chapters. It also asks Vapi to delete its call records, including the recordings. Deletion can&rsquo;t
            be undone, so ask us for copies of anything you want first.
          </li>
          <li>
            <strong>Removing one storyteller or one recording:</strong> there&rsquo;s no button for this yet. Email us
            and we&rsquo;ll do it by hand.
          </li>
          <li>
            <strong>Storytellers and preview recipients:</strong> you can ask us to stop calls and delete your
            recordings and details through our{" "}
            <Link className="text-clay underline" href="/privacy-request">
              privacy request page
            </Link>{" "}
            or by email. We&rsquo;ll tell the account holder that calls were stopped, but not why, unless you tell us we
            may.
          </li>
          <li>
            <strong>Copies before deletion:</strong> you can play recordings and read chapters on your dashboard.
            There&rsquo;s no &ldquo;download everything&rdquo; button yet. If you&rsquo;d like a copy of your recordings
            and chapters, email us and we&rsquo;ll send them, normally within 10 business days.
          </li>
        </ul>
      </section>
      <section>
        <h2>When a storyteller or account holder dies or can&rsquo;t manage their account</h2>
        <ul>
          <li>
            If a storyteller has died, their recordings and chapters stay in the family account that set up the calls.
            If someone with legal authority over their estate asks us to delete them, we&rsquo;ll ask for reasonable
            proof, tell the account holder, and give them at least 30 days to get copies before we act, unless a court
            orders otherwise.
          </li>
          <li>
            If an account holder has died or is incapacitated, an executor, personal representative or other person with
            legal authority can contact us to cancel billing, get a copy of recordings and chapters, or delete the
            account. We&rsquo;ll ask for proof, such as a death certificate and a document showing their authority. We
            follow applicable law, including state digital-assets laws.
          </li>
          <li>
            We aren&rsquo;t able to keep content forever. If an account is deleted, the content is gone, so families
            should keep their own copies of anything important.
          </li>
        </ul>
      </section>
      <section>
        <h2>Your privacy rights</h2>
        <p>Everyone can ask us to:</p>
        <ul>
          <li>tell you what personal information we have about you and how we use it (access or know);</li>
          <li>give you a copy in a usable format (portability);</li>
          <li>correct information that&rsquo;s wrong;</li>
          <li>delete your information;</li>
          <li>stop marketing emails (use the unsubscribe link or email us).</li>
        </ul>
        <p>
          Depending on your state, you may also have the right to opt out of the sale or sharing of personal
          information, targeted advertising, or certain profiling, and to limit the use of sensitive information. We
          don&rsquo;t sell personal information, share it for advertising, show targeted ads, or profile people. So
          there&rsquo;s nothing of that kind to opt out of today, but you can still ask and we&rsquo;ll confirm it in
          writing.
        </p>
        <p>
          <strong>How to ask:</strong> use the{" "}
          <Link className="text-clay underline" href="/privacy-request">
            privacy request page
          </Link>{" "}
          or email{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . An authorized agent can ask for you if they show us your signed permission or a valid power of attorney.
        </p>
        <p>
          <strong>What happens next:</strong> we&rsquo;ll confirm we received your request within 10 business days and
          answer within 45 days. If we need more time, we may take up to 45 more days, and we&rsquo;ll tell you why.
          We&rsquo;ll verify your identity in a reasonable way, usually by email or at the phone number we called,
          before giving out or deleting information. We won&rsquo;t charge you, and we won&rsquo;t treat you differently
          for using your rights.
        </p>
        <p>
          <strong>Appeals:</strong> if we turn down your request, you can appeal by replying to our answer or emailing{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>{" "}
          with &ldquo;Privacy appeal&rdquo; in the subject. We&rsquo;ll answer in writing within 45 days. If
          you&rsquo;re still unhappy, you can contact your state attorney general.
        </p>
        <p>
          <strong>Limits:</strong> we may keep information when the law requires it, to complete a transaction, to
          prevent fraud, or to defend legal claims. We&rsquo;ll tell you if that happens. A request about a
          storyteller&rsquo;s recording may affect the account holder&rsquo;s family archive; we&rsquo;ll explain that
          when we answer.
        </p>
      </section>
      <section>
        <h2>Children</h2>
        <p>
          In Their Voice is for adults. Account holders must be 18 or older, and storytellers must be adults. The
          service isn&rsquo;t directed to children under 13, and we don&rsquo;t knowingly collect information from them.
          If you think a child has given us information or is being called, email us and we&rsquo;ll delete it and stop
          the calls. Storytellers may mention children in their stories; that information is treated like any other
          story content.
        </p>
      </section>
      <section>
        <h2>Security</h2>
        <ul>
          <li>
            Information is encrypted in transit. Our database lets each signed-in account read only its own records, and
            recordings play through private links that expire after about 30 minutes.
          </li>
          <li>We limit who at In Their Voice can access systems, and we keep secrets and keys out of our code.</li>
          <li>
            No system is perfectly secure. If a breach affects your personal information, we&rsquo;ll notify you and
            regulators as the law requires.
          </li>
        </ul>
      </section>
      <section>
        <h2>Emails we send</h2>
        <p>
          We send account emails (sign-in links, receipts and trial reminders) as part of the service. Marketing emails
          go only to people who opted in, and each one includes an unsubscribe link and our mailing address.
        </p>
      </section>
      <section>
        <h2>Changes to this policy</h2>
        <p>
          If we change this policy, we&rsquo;ll update the date at the top. If a change is significant, such as a new
          use of recordings or a new kind of provider, we&rsquo;ll email account holders at least 30 days before it
          takes effect and, where the law requires, ask for consent.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions or requests:{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          , or our{" "}
          <Link className="text-clay underline" href="/privacy-request">
            privacy request page
          </Link>
          .
        </p>
        <p>In Their Voice, Syracuse, Utah</p>
      </section>
    </LegalPage>
  );
}
