import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { BRAND, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: `Accessibility | ${BRAND}` };

export default function AccessibilityPage() {
  return (
    <LegalPage title="Accessibility" updated="December 14, 2026" draft={false}>
      <section>
        <h2>Our commitment</h2>
        <p>
          {BRAND} is for families of every age and ability, including the parents and grandparents we call. We aim to
          meet the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA across our website, and we keep working
          on it as the site changes.
        </p>
      </section>
      <section>
        <h2>What we&rsquo;ve done</h2>
        <ul>
          <li>Text and buttons meet WCAG AA color contrast, and every control shows a clear focus outline.</li>
          <li>Everything works with a keyboard, and a &ldquo;Skip to main content&rdquo; link starts every page.</li>
          <li>Pages use headings, landmarks and labels that work with screen readers.</li>
          <li>
            Moving backgrounds and videos have Pause buttons, and they stay still if your device is set to reduce
            motion. Our videos are silent.
          </li>
          <li>The sample call has a full written transcript, and its player works with a keyboard.</li>
          <li>Form fields have visible labels, say which fields are required, and explain errors in words.</li>
          <li>Pages work on small screens and when zoomed to 200%.</li>
          <li>We check our pages with automated accessibility tests (axe-core) as well as by hand.</li>
        </ul>
      </section>
      <section>
        <h2>Known limitations</h2>
        <ul>
          <li>
            Payments happen on Stripe&rsquo;s secure checkout page, which Stripe builds and maintains. If anything there
            gets in your way, contact us and we&rsquo;ll help you finish another way.
          </li>
          <li>
            Our calls are spoken conversations by phone. If phone calls don&rsquo;t work for your family member, tell us
            what would, and we&rsquo;ll see what we can do.
          </li>
          <li>
            Call recordings open in your browser&rsquo;s own audio player in a new tab. Each one has a written summary
            and transcript on your dashboard.
          </li>
        </ul>
      </section>
      <section>
        <h2>Report a problem or get help</h2>
        <p>
          If something on our site is hard to use, or you need information in a different format, email us at{" "}
          <a className="text-clay underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . Tell us the page and what happened. We&rsquo;ll respond within 2 business days.
        </p>
      </section>
    </LegalPage>
  );
}
