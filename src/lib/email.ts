// Transactional email through Resend's HTTP API (no SDK, no new dependency). Sends only when RESEND_API_KEY and
// RESEND_FROM_EMAIL are set; otherwise it logs that nothing was sent and returns false.
export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) {
    console.warn("Email not sent: RESEND_API_KEY / RESEND_FROM_EMAIL not set", { subject });
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend: send failed (${res.status})`);
  return true;
}

// Trial-ending reminders (Stripe's customer.subscription.trial_will_end, 3 days before the first charge). Off unless
// TRIAL_REMINDER_EMAILS=true, and needs Resend configured.
export function trialRemindersEnabled() {
  return process.env.TRIAL_REMINDER_EMAILS === "true";
}

export function trialReminderEmail(trialEndsAt: Date, appUrl: string) {
  const when = trialEndsAt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/New_York" });
  return {
    subject: "Your In Their Voice free trial ends soon",
    text: [
      "Hi,",
      "",
      `Your 7-day free trial of In Their Voice Monthly ends on ${when}. Unless you cancel before then, your card will be charged $23, and your plan will renew automatically at $23 a month until you cancel.`,
      "",
      "To cancel online: sign in, go to your dashboard, then Plan and billing, then Manage billing or cancel.",
      `${appUrl}/dashboard`,
      "",
      "If you cancel during the trial, you won't be charged.",
      "",
      "In Their Voice",
    ].join("\n"),
  };
}
