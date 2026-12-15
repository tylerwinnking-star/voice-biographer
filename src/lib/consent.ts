// Consent wording. The version is stored with each consent, so if the wording changes, bump the version.
export const PARENT_CONSENT_VERSION = "2026-12-15";

export function parentConsentText(name: string) {
  const who = name.trim().split(/\s+/)[0] || "them";
  return `I've talked with ${who}, and they're happy to get these AI phone calls and to have them recorded for our family.`;
}

export const DEMO_CONSENT_TEXT =
  "This is my number, or I have this person's permission to have it called. I understand the call is made by an AI and is recorded.";

// Most storytellers one account can have (checked on the server when saving).
export const MAX_PARENTS_PER_ACCOUNT = 5;
