// Calling hours: we only call between 9:00 AM and 8:00 PM in the storyteller's own time zone (stricter than the
// TCPA's 8 AM–9 PM). A weekly call's scheduled time must start by 7:45 PM: the scheduler runs every 15 minutes, so
// that keeps even a late start before 8 PM. Pure functions with no imports, so the browser form can use them too.

export const CALL_WINDOW_START = "09:00";
export const LAST_SCHEDULED_START = "19:45";
const WINDOW_START_MINUTES = 9 * 60;
const WINDOW_END_MINUTES = 20 * 60;

export const CALLING_HOURS_TEXT = "between 9:00 AM and 7:45 PM";

// "HH:MM" (24-hour) inside 09:00–19:45.
export function isAllowedScheduleTime(callTime: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(callTime) && callTime >= CALL_WINDOW_START && callTime <= LAST_SCHEDULED_START;
}

export function isValidTimeZone(tz: string | null | undefined): tz is string {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// Minutes past midnight right now in that time zone.
export function localMinutes(timeZone: string, now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

// Is it between 9:00 AM and 8:00 PM there right now?
export function isWithinCallingHours(timeZone: string, now: Date = new Date()): boolean {
  const m = localMinutes(isValidTimeZone(timeZone) ? timeZone : "America/New_York", now);
  return m >= WINDOW_START_MINUTES && m < WINDOW_END_MINUTES;
}

// US area code → time zone, for a sensible default only (the family can change it). Area codes not listed are
// treated as Eastern. Codes in states split across zones use the zone most of that area code is in.
const AREA_CODE_ZONES: Record<string, string> = {};
function zone(tz: string, codes: string) {
  for (const c of codes.split(" ")) AREA_CODE_ZONES[c] = tz;
}
zone("America/Los_Angeles",
  "209 213 279 310 323 341 350 369 408 415 424 442 510 530 559 562 619 626 628 650 657 661 669 707 714 747 760 805 818 820 831 840 858 909 916 925 949 951 " +
  "206 253 360 425 509 564 458 503 541 971 702 725 775");
zone("America/Denver", "303 719 720 970 983 385 435 801 505 575 406 307 208 986 915");
zone("America/Phoenix", "480 520 602 623 928");
zone("America/Chicago",
  "210 214 254 281 325 346 361 409 430 432 469 512 682 713 726 737 806 817 830 832 903 936 940 945 956 972 979 " +
  "217 224 309 312 331 447 464 618 630 708 730 773 779 815 847 872 218 320 507 612 651 763 952 262 274 414 534 608 715 920 " +
  "319 515 563 641 712 314 417 557 573 636 660 816 975 316 620 785 913 308 402 531 405 539 572 580 918 327 479 501 870 " +
  "225 318 337 504 985 228 601 662 769 205 251 256 334 659 938 615 629 731 901 931 701 605 270 364 219");
zone("America/Anchorage", "907");
zone("Pacific/Honolulu", "808");

// "+1AAA…" (E.164) or a 10-digit number → a time zone. Unknown area codes use `fallback` (default Eastern).
export function timeZoneForPhone(phone: string | null | undefined, fallback = "America/New_York"): string {
  const digits = String(phone ?? "").replace(/\D/g, "");
  const ten = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (ten.length !== 10) return fallback;
  return AREA_CODE_ZONES[ten.slice(0, 3)] ?? fallback;
}
