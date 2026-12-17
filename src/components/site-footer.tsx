import Link from "next/link";
import { BRAND, CONTACT_EMAIL, NAV_LINKS } from "@/lib/site";
import BrandMark from "@/components/brand-mark";

export default function SiteFooter() {
  return (
    <footer className="grain-dark bg-espresso text-cream/80">
      <div className="mx-auto grid max-w-[1200px] gap-10 border-t border-cream/15 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-serif text-2xl font-semibold text-cream">
            <BrandMark className="h-8 w-8 text-ember" />
            {BRAND}
          </Link>
          <p className="mt-4 max-w-sm font-serif text-xl leading-snug text-cream">
            For the stories you keep meaning to ask about.
          </p>
          <p className="mt-3 max-w-sm leading-relaxed">
            Weekly phone calls that save your parent&rsquo;s stories as recordings and written chapters.
          </p>
        </div>
        <div>
          <h2 className="text-[0.9375rem] font-semibold text-cream">Explore</h2>
          <ul className="mt-2 text-[0.9375rem]">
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
          <h2 className="text-[0.9375rem] font-semibold text-cream">Company</h2>
          <ul className="mt-2 text-[0.9375rem]">
            <li>
              <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-cream">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/consumer-health-privacy" className="inline-flex min-h-11 items-center hover:text-cream">
                Consumer health data privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-cream">
                Terms of service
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
        <p className="mx-auto max-w-[1200px] px-5 py-6 text-sm text-cream/70 sm:px-8">
          &copy; 2026 {BRAND}
        </p>
      </div>
    </footer>
  );
}
