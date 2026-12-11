import type { Parent } from "@/lib/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// How long after the scheduled time a call can still be placed. Run the cron every 15 min.
export const CALL_WINDOW_MINUTES = 60;

// Current weekday (0 = Sunday) and minutes since midnight in an IANA timezone.
export function localNow(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: WEEKDAYS.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

// True if right now (in the parent's timezone) is on their call day, within the window after their call time.
export function isDueNow(parent: Pick<Parent, "timezone" | "call_day" | "call_time">, now = new Date()) {
  const { day, minutes } = localNow(parent.timezone, now);
  const [h, m] = parent.call_time.split(":").map(Number);
  const sinceCallTime = minutes - (h * 60 + m);
  return day === parent.call_day && sinceCallTime >= 0 && sinceCallTime < CALL_WINDOW_MINUTES;
}
