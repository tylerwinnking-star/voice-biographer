export const BRAND = "In Their Voice";

// "Start" buttons go to the free preview call on the homepage (no account needed: just an email).
// Returning customers use the "Sign in" links, which stay on /login.
export const START_HREF = "/#try-it";
export const GIFT_HREF = "/checkout?plan=gift_annual";

export const CONTACT_EMAIL = "tyler@tryintheirvoice.com";

export const NAV_LINKS = [
  { href: "/#why-now", label: "Why now" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#sample", label: "Sample" },
  { href: "/#try-it", label: "Try it" },
  { href: "/#stories", label: "Stories" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

// Shown next to every Monthly checkout button (auto-renewal disclosure). Keep in step with MONTHLY_PRICE in
// src/app/page.tsx and trialDays in src/lib/stripe.ts.
export const MONTHLY_TRIAL_DISCLOSURE = "7-day free trial, then $23/month until you cancel. Cancel anytime.";
export const ADULTS_ONLY = "For adults 18 and older.";
