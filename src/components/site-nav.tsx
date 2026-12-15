"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BRAND, NAV_LINKS, START_HREF } from "@/lib/site";
import BrandMark from "@/components/brand-mark";

// Sticky nav: solid cream with a thin bottom border on every page.
export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu and puts focus back on the menu button.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/15 bg-cream text-ink">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 font-serif text-xl font-semibold"
          onClick={() => setOpen(false)}
        >
          <BrandMark className="h-7 w-7 text-clay" />
          {BRAND}
        </Link>

        <ul className="hidden items-center gap-7 text-[0.9375rem] lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="inline-flex min-h-11 items-center text-ink/80 hover:text-ink hover:underline hover:underline-offset-4">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-6 lg:flex">
          <Link href="/login" className="inline-flex min-h-11 items-center text-[0.9375rem] text-ink/80 hover:text-ink hover:underline hover:underline-offset-4">
            Sign in
          </Link>
          <Link
            href={START_HREF}
            className="inline-flex min-h-11 items-center rounded-md bg-clay px-4 text-[0.9375rem] font-semibold text-white hover:bg-clay-dark"
          >
            Try a free call
          </Link>
        </div>

        <button
          ref={menuButton}
          type="button"
          className="-mr-2.5 rounded-md p-2.5 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-ink/15 bg-cream px-5 pb-6 lg:hidden">
          <ul className="flex flex-col py-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block border-b border-ink/10 py-3 text-lg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 pt-4">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex-1 rounded-md border border-ink/55 py-3 text-center font-semibold"
            >
              Sign in
            </Link>
            <Link
              href={START_HREF}
              onClick={() => setOpen(false)}
              className="flex-1 rounded-md bg-clay py-3 text-center font-semibold text-white"
            >
              Try a free call
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
