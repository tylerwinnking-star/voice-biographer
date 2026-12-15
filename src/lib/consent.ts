// Consent wording. Each version is stored with the consent it covers, so if the wording changes, bump the version.

// 1. The account holder's checkbox (storyteller form). It permits one thing: a first call to this number, on which the
//    biographer asks the storyteller directly. Stored in parents.call_permission_*.
export const CALL_PERMISSION_VERSION = "2026-12-15.2";

export function callPermissionText(name: string) {
  const who = name.trim().split(/\s+/)[0] || "them";
  return `I have ${who}'s permission for In Their Voice to call this number. On that first call, the AI biographer will ask ${who} directly whether it's okay to record and keep calling, and will only carry on if ${who} says yes.`;
}

// 2. The storyteller's own spoken consent, asked at the start of every call until they've said yes (and on every free
//    preview). Stored in parents.consent_* by the Vapi webhook, with consent_given_by = 'storyteller_voice'.
export const VOICE_CONSENT_VERSION = "2026-12-15";
export const VOICE_CONSENT_QUESTION = "Is it okay if I record our conversation and call you for these story sessions?";

// The free preview's checkbox (visitor's permission to have the number called).
export const DEMO_CONSENT_TEXT =
  "This is my number, or I have this person's permission to have it called. I understand the call is made by an AI, and that it will ask for permission to record before it starts.";

// Separate, optional, unticked: marketing emails.
export const DEMO_MARKETING_TEXT = "Email me occasional updates and offers from In Their Voice. Unsubscribe anytime.";

// Most storytellers one account can have (checked on the server when saving).
export const MAX_PARENTS_PER_ACCOUNT = 5;

// Does the storyteller's own spoken consent cover this phone number?
export function hasVoiceConsent(p: { consent_at?: string | null; consent_phone_number?: string | null; phone_number: string }) {
  return Boolean(p.consent_at) && p.consent_phone_number === p.phone_number;
}
