import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Terms of Service | ${BRAND}` };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 18, 2026" draft={false}>
      <section>
        <p>
          These terms are an agreement between you (the account holder) and In Their Voice (&ldquo;In Their
          Voice&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), the business that runs tryintheirvoice.com from Syracuse,
          Utah.
        </p>
        <p>
          By creating an account, buying a plan, or asking for a free preview call, you agree to these terms. If you
          don&rsquo;t agree, please don&rsquo;t use In Their Voice.
        </p>
        <p>
          Our{" "}
          <Link className="text-clay underline" href="/privacy">
            Privacy Policy
          </Link>{" "}
          explains how we handle personal information. Please read it.
        </p>
      </section>
      <section>
        <h2>The short version</h2>
        <p>This summary is here to help. The full terms below are what apply.</p>
        <ul>
          <li>An AI, not a person, phones your storyteller, and the calls are recorded.</li>
          <li>
            Your storyteller has to say yes on the phone before any story session, and can stop the calls at any time.
          </li>
          <li>The Monthly plan renews at $23 a month until you cancel. You can cancel online at any time.</li>
          <li>AI-written chapters can contain mistakes. Check them before you rely on them.</li>
          <li>Deleting your account permanently deletes your recordings and chapters. Ask us for copies first.</li>
          <li>Sections 14 and 15 limit what we&rsquo;re responsible for.</li>
        </ul>
      </section>
      <section>
        <h2>1. Who can use In Their Voice</h2>
        <ul>
          <li>You must be at least 18, live in the United States, and be able to enter a binding contract.</li>
          <li>In Their Voice is for personal and family use.</li>
          <li>
            Each storyteller must be an adult (18 or older) with a US phone number, and must be able to understand the
            calls and decide for themselves whether to take part.
          </li>
          <li>
            If someone can&rsquo;t make that decision for themselves (for example, because of advanced dementia), please
            don&rsquo;t set up calls for them.
          </li>
          <li>Don&rsquo;t add someone who has told you they don&rsquo;t want these calls.</li>
        </ul>
      </section>
      <section>
        <h2>2. What In Their Voice does</h2>
        <ul>
          <li>
            We phone the person you choose (your storyteller) on the day and at the time you pick, for a conversation of
            up to about 10 minutes with an AI biographer.
          </li>
          <li>
            We only call between 9:00 AM and 8:00 PM in the storyteller&rsquo;s time zone. If a weekly call isn&rsquo;t
            answered, we may try once more that week (at most two attempts a week).
          </li>
          <li>
            Once your storyteller has agreed (section 4), each call is recorded and transcribed. AI writes a short
            summary and a chapter, which you can see on your dashboard with the recording.
          </li>
          <li>
            A printed book of your storyteller&rsquo;s chapters is included with the One-Year Pass. It isn&rsquo;t
            included with Monthly or the 3-call pack.
          </li>
          <li>
            We may change or improve the service. If a change materially reduces what you&rsquo;ve already paid for, you
            can cancel and we&rsquo;ll refund your unused prepaid time on a pro rata basis.
          </li>
          <li>
            If we stop the whole service, we&rsquo;ll give account holders at least 30 days&rsquo; notice when we can,
            so they can save their content. We&rsquo;ll also refund any unused prepaid time on a pro rata basis.
          </li>
        </ul>
        <p>
          <strong>Free preview call.</strong> A preview is a short sample call from the AI biographer to the phone
          number you give us. Ask for one only to your own number, or to someone who has already agreed to get it. When
          you ask for a preview, you make the promises in section 6 about that number.
        </p>
      </section>
      <section>
        <h2>3. The biographer is an AI, and it has limits</h2>
        <ul>
          <li>
            The biographer is an AI, not a person. It says so at the start of calls and whenever it&rsquo;s asked.
          </li>
          <li>
            It can mishear, misunderstand, repeat itself, ask an awkward question, or end a call early. Calls can fail,
            drop or be missed because of phone networks, voicemail, or our providers.
          </li>
          <li>
            It isn&rsquo;t an emergency, medical, mental-health, legal or financial service. Nothing it says is
            professional advice.
          </li>
          <li>
            Nobody listens to calls live, and the biographer can&rsquo;t call for help or alert you or anyone else
            during a call. If a storyteller is in danger or needs care, call 911 or the right professional.
          </li>
          <li>
            In Their Voice will never ask a storyteller for money, bank or card details, Social Security numbers, or
            passwords. If a caller claiming to be us asks for any of these, hang up and tell us.
          </li>
          <li>Summaries and chapters are written by AI from what was said. See section 11.</li>
        </ul>
      </section>
      <section>
        <h2>4. Permission and recording: how it works</h2>
        <ul>
          <li>
            <strong>Before the first call.</strong> When you add a storyteller, you confirm that they have agreed to get
            calls from our AI biographer at that number, and that they know the calls are recorded.
          </li>
          <li>
            <strong>Asking the storyteller.</strong> On the first call, and on every call until they&rsquo;ve said yes,
            the biographer says it&rsquo;s an AI and asks the storyteller directly whether it&rsquo;s okay to record the
            conversation and to call them for these story sessions. It carries on only after a clear yes.
          </li>
          <li>
            <strong>Our record.</strong> We keep a record of the answer, when it was given, and the number it covers. A
            new phone number means asking again.
          </li>
          <li>
            <strong>If they say no.</strong> The biographer ends the call, we delete that call&rsquo;s recording and
            transcript, and we stop calling them.
          </li>
          <li>
            <strong>If the answer isn&rsquo;t clear.</strong> The biographer ends the call and we delete that
            call&rsquo;s recording and transcript. Calls pause until you check with them and turn calls back on.
          </li>
          <li>
            <strong>Other people on the line.</strong> If someone other than your storyteller usually answers the phone
            or joins calls, tell us. Don&rsquo;t schedule calls to a number where other people are likely to be recorded
            without knowing.
          </li>
          <li>
            <strong>Why we do it this way.</strong> Recording laws differ by state, and some states require everyone on
            a call to agree to be recorded. That&rsquo;s why the biographer asks the storyteller directly and reminds
            them on later calls.
          </li>
        </ul>
      </section>
      <section>
        <h2>5. Stopping calls</h2>
        <ul>
          <li>The storyteller can hang up at any time.</li>
          <li>
            If they tell the biographer they don&rsquo;t want to be called (for example &ldquo;stop calling&rdquo;,
            &ldquo;remove me&rdquo; or &ldquo;not interested&rdquo;), we stop their calls. They can also ask by emailing{" "}
            <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            , and so can you on their behalf.
          </li>
          <li>
            However a stop request reaches us, we act on it as soon as we can, and always within 10 business days.
          </li>
          <li>
            You can&rsquo;t restart their calls from your dashboard. If they change their mind, contact support and
            we&rsquo;ll confirm with them first.
          </li>
          <li>
            Anyone we call can ask us to stop calling and to delete their recordings and details, even if you
            didn&rsquo;t ask us to. We take reasonable steps to confirm the request comes from the person we called.
            Then we honor it and tell you that calls stopped.
          </li>
          <li>
            After a stop or delete request, we may keep the phone number and a record of the request, so that we
            don&rsquo;t call that person again.
          </li>
          <li>
            If your storyteller asks us to stop and you have no other storyteller, we cancel your Monthly subscription
            and refund the unused part of the month you&rsquo;ve paid for. If we miss it, tell us and we&rsquo;ll refund
            any charge made after calls stopped. Section 10 covers the other plans.
          </li>
          <li>You agree not to pressure a storyteller to keep taking calls after they&rsquo;ve said no.</li>
        </ul>
      </section>
      <section>
        <h2>6. Your promises to us</h2>
        <p>When you add a storyteller, request a preview, or otherwise use In Their Voice, you promise that:</p>
        <ul>
          <li>
            the phone number is the storyteller&rsquo;s own, or one they regularly use and have asked you to give us;
          </li>
          <li>they have agreed to get calls from our AI biographer at that number;</li>
          <li>
            you&rsquo;ve told them that an AI will call, that the calls are recorded, and that the recordings and
            written stories are shared with you;
          </li>
          <li>
            you&rsquo;re not using In Their Voice to harass, deceive, impersonate, stalk, or record anyone against their
            wishes, or to call a number whose owner has asked not to be called;
          </li>
          <li>
            the information you give us is accurate, and you&rsquo;ll keep it up to date (for example, if the
            storyteller&rsquo;s number changes or they pass away);
          </li>
          <li>
            you&rsquo;ll keep your login details to yourself, and you&rsquo;re responsible for what happens under your
            account;
          </li>
          <li>
            you won&rsquo;t try to break, overload, reverse-engineer, or get around the limits or security of the
            service, or use it for anything unlawful.
          </li>
        </ul>
      </section>
      <section>
        <h2>7. Responsibility for numbers you weren&rsquo;t allowed to give us (indemnity)</h2>
        <p>
          To the extent the law allows, if someone brings a claim against us because you broke a promise in section 6,
          you agree to cover what it costs us. That means damages, penalties, settlements, and reasonable costs and
          attorneys&rsquo; fees. Examples: you gave us a number without the storyteller&rsquo;s agreement, or added
          someone who had told you not to.
        </p>
        <p>
          This doesn&rsquo;t apply to the extent the claim was caused by our own mistake, negligence, or breach of these
          terms. We&rsquo;ll tell you about the claim promptly. We handle the defense and any settlement and keep you
          informed, and we won&rsquo;t agree to a settlement that requires you to admit fault without your consent.
        </p>
      </section>
      <section>
        <h2>8. Plans and payment</h2>
        <ul>
          <li>
            <strong>3-call pack.</strong> $25, paid once, for three calls, to be used within one year of purchase. It
            never renews.
          </li>
          <li>
            <strong>Monthly.</strong> Weekly story calls. New subscribers get a 7-day free trial (one trial per
            account), then pay $23 a month, charged automatically until they cancel. See section 9.
          </li>
          <li>
            <strong>One-Year Pass.</strong> $149, paid once, for one year of weekly calls from the date of purchase. It
            never renews, and it can be bought as a gift.
          </li>
          <li>
            <strong>Missed weeks.</strong> On Monthly and the One-Year Pass, a weekly call that doesn&rsquo;t happen
            (for example, nobody answers either attempt) doesn&rsquo;t carry over to another week.
          </li>
          <li>
            <strong>How 3-call pack calls are counted.</strong> Each call we place counts as one call. That includes
            attempts that aren&rsquo;t answered or reach voicemail, and a first call that ends because the storyteller
            doesn&rsquo;t say yes. If a pack is used up without a single story conversation, section 10 gives you a full
            refund.
          </li>
          <li>
            <strong>Your first call and the trial.</strong> Depending on the day you pick, your storyteller&rsquo;s
            first call can fall close to the end of the 7-day trial. If you&rsquo;re charged before your storyteller has
            had a first story conversation and you want to cancel, tell us and we&rsquo;ll refund that charge.
          </li>
          <li>
            <strong>Your Monthly price.</strong> It stays $23 a month for as long as you stay subscribed without a
            break. We may change prices for new purchases, and for subscribers who cancel and later come back.
          </li>
          <li>
            <strong>Paying.</strong> Payments are processed by Stripe and are in US dollars. You&rsquo;re responsible
            for any taxes that apply.
          </li>
          <li>
            <strong>Failed payments.</strong> If a Monthly payment fails, we may retry the charge, pause calls, or
            cancel the subscription.
          </li>
        </ul>
      </section>
      <section>
        <h2>9. Automatic renewal and cancelling</h2>
        <ul>
          <li>
            <strong>Monthly renews automatically.</strong> After the 7-day free trial, your card is charged $23 every
            month until you cancel.
          </li>
          <li>
            <strong>Reminder.</strong> We may email you a reminder before your trial ends.
          </li>
          <li>
            <strong>Cancel online anytime.</strong> Go to your dashboard, open Plan and billing, and choose Manage
            billing or cancel. You can also email{" "}
            <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>{" "}
            and we&rsquo;ll cancel it for you. The cancellation takes effect the day we receive your message.
          </li>
          <li>
            <strong>What cancelling does.</strong> It stops all future charges. Calls continue until the end of the
            period you&rsquo;ve already paid for (or the end of your trial), then they stop.
          </li>
          <li>
            <strong>One-time plans.</strong> The 3-call pack and the One-Year Pass are paid once and never renew, so
            there&rsquo;s nothing to cancel.
          </li>
          <li>
            <strong>Deleting your account.</strong> This cancels any subscription immediately.
          </li>
        </ul>
      </section>
      <section>
        <h2>10. Refunds</h2>
        <ul>
          <li>
            <strong>Monthly.</strong> Cancelling during the 7-day free trial costs nothing. After that we don&rsquo;t
            refund partial months, except as this section and sections 5 and 8 say. When you cancel, you keep access
            until the end of the month you&rsquo;ve paid for.
          </li>
          <li>
            <strong>3-call pack.</strong> If no call has been placed yet, email us within one year of purchase for a
            full refund. Once a call has been placed, the pack isn&rsquo;t refundable, except as this section says.
          </li>
          <li>
            <strong>One-Year Pass.</strong> Ask within 14 days of purchase and we refund it in full. After 14 days, ask
            and we refund the unused full months on a pro rata basis ($149 ÷ 12 for each full month left).
          </li>
          <li>
            <strong>If your storyteller never agrees.</strong> If your storyteller declines or never says yes, and no
            story conversation ever takes place, we refund what you paid for that plan in full.
          </li>
          <li>
            <strong>If your storyteller can&rsquo;t continue.</strong> If your storyteller dies, can no longer take
            part, or asks us to stop, you have two choices. You can ask us to move the rest of your plan to another
            storyteller. Or you can ask for a refund of the unused part: unused calls of a 3-call pack, or unused full
            months of a One-Year Pass.
          </li>
          <li>
            <strong>If we can&rsquo;t deliver.</strong> If the service fails on our side and we can&rsquo;t fix it, we
            refund what you paid for the part you couldn&rsquo;t use.
          </li>
          <li>
            <strong>Gifts.</strong> Refunds for a gift go to the person who paid.
          </li>
          <li>
            <strong>How we pay refunds.</strong> To the original payment method. We send refunds within 10 business days
            of agreeing to them.
          </li>
          <li>
            <strong>Deleting your account.</strong> This doesn&rsquo;t by itself refund a one-time plan, so ask us
            first.
          </li>
          <li>
            <strong>Your legal rights.</strong> Nothing here limits refund rights you have under the law where you live.
          </li>
        </ul>
      </section>
      <section>
        <h2>11. Your stories, and what AI-written chapters are</h2>
        <ul>
          <li>
            <strong>We don&rsquo;t claim ownership.</strong> The recordings, transcripts, summaries and chapters belong
            to you and your storyteller, not to us. Your storyteller keeps their own rights in their words and voice. If
            we hold any rights in the summaries and chapters the AI writes, we give them to you.
          </li>
          <li>
            <strong>The permission you give us.</strong> You let us host, store, copy, transcribe, format, and send this
            content to our service providers. We do that only as needed to provide In Their Voice to you and your
            storyteller, keep it secure and working, and meet legal duties. You confirm your storyteller has agreed to
            this too (sections 4 and 6).
          </li>
          <li>
            <strong>What we don&rsquo;t do.</strong> We don&rsquo;t sell this content, use it for advertising, or use it
            to train AI models, and we won&rsquo;t publish it.
          </li>
          <li>
            <strong>When the permission ends.</strong> It ends when the content is deleted, except for copies that
            remain in backups for a limited time or that the law requires us to keep.
          </li>
          <li>
            <strong>Who can listen or read.</strong> Nobody listens to calls live. We may listen to a recording or read
            a transcript when we need to: to give support, to fix problems and keep the biographer working well, to look
            into a safety concern or a breach of these terms, or to meet a legal duty.
          </li>
          <li>
            <strong>AI-written chapters aren&rsquo;t a factual record.</strong> Chapters are retellings written by AI
            from what the storyteller said. We don&rsquo;t check facts. Names, dates, places, relationships and events
            can be wrong, missing or mixed up. Don&rsquo;t treat a chapter or summary as a historical, medical, legal,
            financial or genealogical record, or as evidence of anyone&rsquo;s wishes. Review it before you print, share
            or rely on it.
          </li>
          <li>
            <strong>Other people in the stories.</strong> Stories may mention other people. You&rsquo;re responsible for
            how you share chapters and recordings outside In Their Voice.
          </li>
          <li>
            <strong>Legal demands.</strong> If a court order, subpoena or other valid legal demand requires us to hand
            over content, we may have to. Unless the law forbids it, we&rsquo;ll tell you first.
          </li>
          <li>
            <strong>Our service.</strong> The In Their Voice website, software and name belong to us. You may use them
            only to use the service as these terms allow.
          </li>
          <li>
            <strong>Feedback.</strong> If you send us suggestions, we may use them without owing you anything.
          </li>
        </ul>
      </section>
      <section>
        <h2>12. Keeping your own copies</h2>
        <ul>
          <li>You can play recordings and read chapters on your dashboard while your account is open.</li>
          <li>
            There&rsquo;s no way to download everything at once yet. If you want copies of your recordings and chapters,
            email us and we&rsquo;ll send them, normally within 10 business days.
          </li>
          <li>
            Your content stays in your account after your plan ends. We don&rsquo;t promise to keep it forever, but we
            won&rsquo;t delete it from an open account without emailing you at least 30 days ahead.
          </li>
          <li>
            Content is permanently deleted when you delete your account (section 13), and we can&rsquo;t get it back.
            Ask us for copies first.
          </li>
          <li>
            We work to keep your content safe, but no system is perfect. Please keep your own copies of anything that
            matters.
          </li>
        </ul>
      </section>
      <section>
        <h2>13. Closing accounts, and when someone dies</h2>
        <ul>
          <li>
            <strong>Deleting your account.</strong> You can delete your account anytime from your dashboard. This
            cancels any subscription, stops all calls, and permanently deletes your storytellers and their recordings,
            transcripts and chapters. It can&rsquo;t be undone, so ask us for copies of what you want to keep first.
          </li>
          <li>
            <strong>If we pause or close an account.</strong> We may do this if an account seriously or repeatedly
            breaks these terms, or puts a storyteller at risk. Unless it would be unsafe or unlawful, we&rsquo;ll tell
            you first and give you 30 days to ask for copies of your content. We still refund unused prepaid time,
            unless the account was used to harass, deceive or harm someone.
          </li>
          <li>
            <strong>If we stop serving an account for another reason.</strong> We may do so with at least 30 days&rsquo;
            notice and a pro rata refund of unused prepaid time.
          </li>
          <li>
            <strong>If a storyteller dies.</strong> Please let us know so we stop calls. Their recordings and chapters
            stay in your account. If a person with legal authority over their estate asks us to delete them, we&rsquo;ll
            tell you and give you at least 30 days to get copies before we act, unless a court orders otherwise. Section
            10 covers refunds.
          </li>
          <li>
            <strong>If an account holder dies or is incapacitated.</strong> A person with legal authority (such as an
            executor) can contact us to cancel billing, get a copy of the content, or delete the account. We&rsquo;ll
            ask for reasonable proof and follow applicable law.
          </li>
        </ul>
      </section>
      <section>
        <h2>14. No warranties</h2>
        <p>
          We work hard to make In Their Voice reliable, but to the extent the law allows, it&rsquo;s provided &ldquo;as
          is&rdquo; and &ldquo;as available&rdquo;. We don&rsquo;t promise that every call will connect, that the AI
          will be accurate, or that the service will be uninterrupted or error-free. To the extent the law allows, we
          disclaim implied warranties, including merchantability, fitness for a particular purpose, and
          non-infringement.
        </p>
      </section>
      <section>
        <h2>15. Limits on our liability</h2>
        <ul>
          <li>
            To the extent the law allows, we aren&rsquo;t liable for indirect, incidental, special, consequential or
            punitive damages, or for lost profits, lost data, or emotional distress.
          </li>
          <li>
            To the extent the law allows, our total liability for all claims about the service is limited to the greater
            of (a) what you paid us in the 12 months before the claim arose, or (b) $100.
          </li>
          <li>
            Nothing in these terms limits liability that can&rsquo;t be limited under the law that applies to you.
          </li>
        </ul>
      </section>
      <section>
        <h2>16. Resolving problems</h2>
        <ul>
          <li>
            <strong>Talk to us first.</strong> If you have a problem, email{" "}
            <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>{" "}
            with your name, your account email, and what happened. We&rsquo;ll try in good faith to resolve it within 30
            days. Please give us that chance before starting a formal claim, and we&rsquo;ll do the same for you. This
            doesn&rsquo;t stop either of us from going to small claims court, and it doesn&rsquo;t pause any deadline
            the law gives you.
          </li>
          <li>
            <strong>Small claims.</strong> Either of us may bring an individual claim in small claims court where you
            live or in Utah, if it qualifies.
          </li>
          <li>
            <strong>Other courts.</strong> Otherwise, claims will be brought in the state courts located in Davis
            County, Utah, or in the federal court for the District of Utah, unless the law of your state gives you the
            right to sue where you live.
          </li>
        </ul>
      </section>
      <section>
        <h2>17. Governing law</h2>
        <p>
          These terms are governed by Utah law, without regard to conflict-of-law rules. This doesn&rsquo;t take away
          the protection of mandatory consumer protection, privacy, or other laws of the state where you live that
          can&rsquo;t be waived by contract. If those laws give you more protection, they apply.
        </p>
      </section>
      <section>
        <h2>18. Changes to these terms</h2>
        <p>
          We may update these terms as In Their Voice changes, and we&rsquo;ll update the date at the top. For
          significant changes, we&rsquo;ll email account holders at least 30 days before they take effect.
        </p>
        <p>
          Changes don&rsquo;t apply to disputes that arose before the change, and they don&rsquo;t reduce what
          you&rsquo;ve already paid for. If you don&rsquo;t agree, you can cancel and delete your account before the
          change takes effect, and we&rsquo;ll refund your unused prepaid time. Continuing to use In Their Voice after
          that means you accept the new terms.
        </p>
      </section>
      <section>
        <h2>19. General</h2>
        <ul>
          <li>
            <strong>Whole agreement.</strong> These terms, together with the plan and price shown when you bought, are
            the whole agreement between us about In Their Voice.
          </li>
          <li>
            <strong>Severability.</strong> If a court finds part of these terms unenforceable, that part will be limited
            or removed only as much as needed, and the rest stays in effect.
          </li>
          <li>
            <strong>No waiver.</strong> If we don&rsquo;t enforce a term right away, we can still enforce it later.
          </li>
          <li>
            <strong>Assignment.</strong> You can&rsquo;t transfer this agreement without our consent. We may transfer it
            to a company we set up to run In Their Voice, or as part of a sale or merger of our business. Whoever takes
            over must honor these terms and the privacy commitments we&rsquo;ve made to you.
          </li>
          <li>
            <strong>Events outside our control.</strong> We aren&rsquo;t responsible for delays or failures caused by
            things outside our reasonable control, such as phone network or provider outages, natural disasters, or
            government action.
          </li>
          <li>
            <strong>Electronic notices.</strong> You agree we can send notices by email to your account email, and that
            electronic notices count as &ldquo;in writing&rdquo;.
          </li>
          <li>
            <strong>Survival.</strong> Sections that by their nature should continue after your account ends (such as 7,
            11, 14, 15, 16, 17 and 19) continue.
          </li>
          <li>
            <strong>Storytellers.</strong> These terms are between In Their Voice and the account holder. They
            don&rsquo;t take away any rights a storyteller has, and nothing here means a storyteller has agreed to these
            terms.
          </li>
        </ul>
      </section>
      <section>
        <h2>20. Contact</h2>
        <ul>
          <li>
            <strong>Email:</strong>{" "}
            <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </li>
          <li>
            <strong>Mail:</strong> In Their Voice, Syracuse, Utah
          </li>
        </ul>
      </section>
    </LegalPage>
  );
}
