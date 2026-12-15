"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BRAND, NAV_LINKS, START_HREF } from "@/lib/site";

// Sticky nav. Over the hero it starts transparent (light text) and turns solid once you scroll.
export default function SiteNav({ overHero = false }: { overHero?: boolean }) {
  const [scrolled, setScrolled] = useState(!overHero);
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

  // A sentinel 40px from the top of the page: once it leaves the viewport, the nav turns solid.
  // (IntersectionObserver also catches direct anchor jumps like /#pricing.)
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!overHero || !sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting),
    );
    observer.observe(sentinel.current);
    const t = setTimeout(() => setScrolled(window.scrollY > 40), 300);
    return () => {
      observer.disconnect();
      clearTimeout(t);
    };
  }, [overHero]);

  const solid = scrolled || open;

  return (
    <>
      {overHero && (
        <div
          ref={sentinel}
          className="pointer-events-none absolute top-0 left-0 h-10 w-px"
          aria-hidden
        />
      )}
      <header
        data-theme={solid ? undefined : "dark"}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          solid
            ? "bg-cream/90 text-ink shadow-[0_1px_0_rgba(42,32,27,0.08)] backdrop-blur-md"
            : "bg-transparent text-white"
        }`}
      >
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-serif text-xl font-semibold tracking-tight"
            onClick={() => setOpen(false)}
          >
            {BRAND}
          </Link>

          <ul className="hidden items-center gap-6 text-sm font-medium lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={`inline-flex min-h-11 items-center transition-opacity hover:opacity-100 ${solid ? "opacity-75" : "opacity-85"}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-4 lg:flex">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center text-sm font-medium opacity-85 hover:opacity-100"
            >
              Sign in
            </Link>
            <Link
              href={START_HREF}
              className="inline-flex min-h-11 items-center rounded-full bg-clay px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-clay-dark"
            >
              Get started
            </Link>
          </div>

          <button
            ref={menuButton}
            type="button"
            className="-mr-2.5 rounded-lg p-2.5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </nav>

        {open && (
          <div
            id="mobile-menu"
            className="border-t border-ink/10 bg-cream px-5 pb-6 lg:hidden"
          >
            <ul className="flex flex-col py-2">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-3 text-lg font-medium"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3 pt-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full border border-ink/20 py-3 text-center font-medium"
              >
                Sign in
              </Link>
              <Link
                href={START_HREF}
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-clay py-3 text-center font-semibold text-white"
              >
                Get started
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
