import Link from "next/link";
import { BRAND, CONTACT_EMAIL, NAV_LINKS } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="bg-espresso text-cream/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex min-h-11 items-center font-serif text-2xl font-semibold text-cream">
            {BRAND}
          </Link>
          <p className="mt-3 max-w-sm leading-relaxed">
            One warm phone call a week turns your family&rsquo;s stories into a private podcast, written chapters, and a
            book to pass down.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-cream/70">Explore</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-11 items-center hover:text-cream">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-cream/70">Company</h2>
          <ul className="mt-2 text-sm">
            <li>
              <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-cream">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-cream">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/accessibility" className="inline-flex min-h-11 items-center hover:text-cream">
                Accessibility
              </Link>
            </li>
            <li>
              <Link href="/privacy-request" className="inline-flex min-h-11 items-center hover:text-cream">
                Privacy requests
              </Link>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center hover:text-cream">
                Contact us by email
              </a>
            </li>
            <li>
              <Link href="/login" className="inline-flex min-h-11 items-center hover:text-cream">
                Sign in
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-sm text-cream/60 sm:px-8">
          &copy; 2026 {BRAND}. Every family has stories worth keeping.
        </p>
      </div>
    </footer>
  );
}
