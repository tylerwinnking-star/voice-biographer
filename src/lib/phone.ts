// US phone numbers. People type them however they like; we store and dial E.164 (+1XXXXXXXXXX).
// Pure functions: safe to use in both client components and server routes.

export const US_PHONE_ERROR = "Please enter a valid 10-digit US phone number";

export type PhoneResult =
  { ok: true; e164: string } | { ok: false; error: string };

/**
 * Accepts "8015551234", "801-555-1234", "(801) 555-1234", "801.555.1234", "1-801-555-1234", "+18015551234".
 * Returns "+18015551234", or an error for anything that isn't a dialable US number.
 */
export function normalizeUsPhoneToE164(input: unknown): PhoneResult {
  const raw = String(input ?? "").trim();
  const stripped = raw.replace(/[\s().-]/g, "");

  let national: string | null = null;
  if (/^\+1\d{10}$/.test(stripped)) national = stripped.slice(2);
  else if (/^\d{10}$/.test(stripped)) national = stripped;
  else if (/^1\d{10}$/.test(stripped)) national = stripped.slice(1);

  // North American numbering: area code and exchange can't start with 0 or 1.
  if (!national || !/^[2-9]\d{2}[2-9]\d{6}$/.test(national))
    return { ok: false, error: US_PHONE_ERROR };
  return { ok: true, e164: `+1${national}` };
}

/** As-you-type formatting: "801555" → "(801) 555", "18015551234" → "(801) 555-1234". */
export function formatUsPhoneInput(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("1")) digits = digits.slice(1); // US area codes never start with 1, so it's the country code
  digits = digits.slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/** Display a stored number: "+18015551234" → "(801) 555-1234". Non-US numbers are shown as stored. */
export function formatUsPhoneDisplay(e164: string | null | undefined): string {
  if (!e164) return "";
  return /^\+1\d{10}$/.test(e164) ? formatUsPhoneInput(e164) : e164;
}
