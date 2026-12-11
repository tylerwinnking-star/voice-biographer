export const BRAND = "In Their Voice";

// Billing is deferred while calls are being tested, so "start" goes to sign-in → onboarding.
// When Stripe is live, switch START_HREF to "/checkout?plan=monthly".
export const START_HREF = "/login";
export const GIFT_HREF = "/checkout?plan=gift_annual";

// TODO: update to the real support inbox.
export const CONTACT_EMAIL = "hello@intheirvoice.com";

export const NAV_LINKS = [
  { href: "/#why-now", label: "Why now" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#sample", label: "Sample" },
  { href: "/#try-it", label: "Try it" },
  { href: "/#stories", label: "Stories" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];
