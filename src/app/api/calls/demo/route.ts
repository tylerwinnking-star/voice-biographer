import { createHash, randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoGreeting, demoSystemPrompt, withDefaultOpening } from "@/lib/prompts";
import { turnstileReady, verifyTurnstile } from "@/lib/turnstile";
import { isValidTimeZone, isWithinCallingHours, timeZoneForPhone } from "@/lib/calling-hours";
import { sanitizeGifterName, greetingDemoV2, introV2Enabled, withIntroOpening } from "@/lib/prompts-intro";
import { DEMO_CALL_MAX_SECONDS, getVoiceProvider } from "@/lib/voice";
import { normalizeUsPhoneToE164 } from "@/lib/phone";
import { clientIp, tooManyRequests, withinLimits } from "@/lib/rate-limit";
import { dryRunHeaders, isDryRun } from "@/lib/dry-run";
import { CONTACT_EMAIL } from "@/lib/site";

export const maxDuration = 30;

const TOPICS: Record<string, string> = {
  "first-job": "Their very first job",
  "how-you-met": "How they met their partner",
  "childhood-home": "The house they grew up in",
  "proudest-moment": "A moment they're especially proud of",
};

const MAX_PREVIEWS_PER_IP_PER_DAY = 3;
// Spend cap: free previews across the whole site in any 24 hours (failed dials count too). DEMO_DAILY_CAP, default 50.
function dailyCap() {
  const n = Number.parseInt(process.env.DEMO_DAILY_CAP ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : 50;
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/calls/demo { email, phoneNumber, firstName, topic, consent, turnstileToken }
// `consent` must be true (their number or they have permission; AI call). `marketing` is the separate, optional opt-in.
// The call itself opens by asking the person for permission to record, and ends if they say no.
// Free homepage preview call. No account needed: the visitor's email is saved in public.demo_leads (for marketing;
// nothing is emailed from here). Limits: one preview per phone number ever, one per email, at most 3 per network per
// 24 hours, plus one per account for signed-in users. Hard 3-minute cutoff.
// Not stored in public.calls; the Vapi webhook ignores it (no matching row).
// Also capped at 5 requests per network every 10 minutes, so bursts get a quick 429 before any other work.
export async function POST(request: Request) {
  if (!(await withinLimits([{ name: "demo:ip", id: clientIp(request), max: 5, windowSeconds: 600 }]))) {
    return tooManyRequests("Too many previews from this network today.");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user?.app_metadata?.demo_call_at) {
    return Response.json({ error: "You've already had your free preview call." }, { status: 409 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    phoneNumber?: string;
    firstName?: string;
    topic?: string;
    consent?: boolean;
    marketing?: boolean;
    timezone?: string;
    turnstileToken?: string;
  };
  if (body.consent !== true) {
    return Response.json(
      { error: "Please tick the box to confirm you have permission to have this number called." },
      { status: 400, headers: dryRunHeaders() },
    );
  }
  // Signed-in visitors always use their account email.
  const email = (user?.email ?? String(body.email ?? "")).trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400, headers: dryRunHeaders() });
  }
  const phone = normalizeUsPhoneToE164(body.phoneNumber);
  if (!phone.ok) return Response.json({ error: phone.error }, { status: 400, headers: dryRunHeaders() });
  // Goes into the call prompt: one word, letters only (sanitizeGifterName strips everything else), max 30.
  const firstName = sanitizeGifterName(String(body.firstName ?? "").trim().split(/\s+/)[0]?.slice(0, 30))?.split(" ")[0] || "there";
  const topicId = TOPICS[String(body.topic)] ? String(body.topic) : "childhood-home";
  const topic = TOPICS[topicId];

  // Calling hours: only between 9 AM and 8 PM where the phone is (its area code; the visitor's browser time zone if the
  // area code isn't known). Checked before anything is saved, so trying again later still works.
  const callTz = timeZoneForPhone(phone.e164, isValidTimeZone(body.timezone) ? body.timezone : "America/New_York");
  if (!isWithinCallingHours(callTz)) {
    return Response.json(
      { error: "We'll call during daytime hours. Please try again between 9 AM and 8 PM your time." },
      { status: 409, headers: dryRunHeaders() },
    );
  }

  // Bot check is required on the live site: no Turnstile secret there means no free previews.
  if (!turnstileReady()) {
    console.error("Demo call: TURNSTILE_SECRET_KEY is not set in production; free previews are off");
    return Response.json({ error: "Free previews aren't available right now. Please try again later." }, { status: 503 });
  }

  const salt = process.env.DEMO_HASH_SALT;
  if (!salt) {
    console.error("Demo call: DEMO_HASH_SALT is not set");
    return Response.json({ error: "Free previews aren't available right now. Please try again later." }, { status: 503 });
  }
  const hash = (kind: string, value: string) => createHash("sha256").update(`${salt}:${kind}:${value}`).digest("hex");
  const rawIp = clientIp(request);
  const ip = rawIp === "unknown" ? null : rawIp;
  const ipHash = ip ? hash("ip", ip) : null;

  // Load-test dry run (never on Vercel): checks and limits above ran; no lead is saved and no call is placed.
  if (isDryRun()) {
    return Response.json({ ok: true, dryRun: true, maxDurationSeconds: DEMO_CALL_MAX_SECONDS }, { headers: dryRunHeaders() });
  }

  // Bot check (only when Turnstile is configured).
  if (!(await verifyTurnstile(body.turnstileToken, ip))) {
    return Response.json({ error: "Please complete the quick check above the button, then try again." }, { status: 400 });
  }

  const admin = createAdminClient();

  {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error } = await admin
      .from("demo_leads")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since);
    if (error) return serverError("count today's previews", error.message);
    if ((count ?? 0) >= dailyCap()) {
      return Response.json(
        { error: "We've reached today's limit for free previews. Please try again tomorrow." },
        { status: 503, headers: { "Retry-After": "3600" } },
      );
    }
  }

  if (ipHash) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error } = await admin
      .from("demo_leads")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (error) return serverError("count previews per IP", error.message);
    if ((count ?? 0) >= MAX_PREVIEWS_PER_IP_PER_DAY) {
      return Response.json({ error: "Too many previews from this network today." }, { status: 429 });
    }
  }

  // Claim the preview before dialing, so double-clicks can't place two calls (the unique keys stop the second).
  // Data minimisation (reviewed December 14, 2026): phone_hash, ip_hash, email and user_id enforce the preview limits;
  // email and marketing_ok are for marketing emails and unsubscribes. first_name and topic are never read by the app:
  // they're kept only to personalise marketing emails, and source is always "homepage_demo". None were dropped. Rows
  // are deleted after 24 months by the weekly cron (see /privacy).
  const { data: lead, error: insertError } = await admin
    .from("demo_leads")
    .insert({
      email,
      first_name: firstName === "there" ? null : firstName,
      phone_hash: hash("phone", phone.e164),
      ip_hash: ipHash,
      topic: topicId,
      user_id: user?.id ?? null,
      consent_at: new Date().toISOString(),
      // Marketing emails only with the separate, unticked opt-in box.
      // TODO (CAN-SPAM): every marketing email must include a working unsubscribe link (set marketing_ok = false when
      // used) and our postal address. Nothing sends marketing email yet; add both before anything does.
      marketing_ok: body.marketing === true,
    })
    .select("id")
    .single<{ id: string }>();
  if (insertError) {
    if (insertError.code === "23505") {
      const byPhone = /phone_hash/.test(`${insertError.message} ${insertError.details ?? ""}`);
      // A preview that failed on our side still counts, but say so, and offer help instead of a flat no.
      const { data: earlier } = await admin
        .from("demo_leads")
        .select("status")
        .eq(byPhone ? "phone_hash" : "email", byPhone ? hash("phone", phone.e164) : email)
        .maybeSingle<{ status: string }>();
      if (earlier?.status === "failed") {
        return Response.json(
          { error: `Your earlier preview call didn't go through. Email us at ${CONTACT_EMAIL} and we'll set one up.` },
          { status: 409 },
        );
      }
      return Response.json(
        { error: byPhone ? "This number has already had a free preview." : "This email has already had a free preview." },
        { status: 409 },
      );
    }
    return serverError("save preview lead", insertError.message);
  }

  if (user) {
    await admin.auth.admin.updateUserById(user.id, {
      app_metadata: { ...user.app_metadata, demo_call_at: new Date().toISOString() },
    });
  }

  try {
    // Test feature (off unless ITV_INTRO_V2=true): a short, honest introduction before the story.
    const introV2 = introV2Enabled();
    const { providerCallId } = await getVoiceProvider().startCall({
      callId: `demo-${randomUUID()}`,
      phoneNumber: phone.e164,
      customerName: firstName,
      systemPrompt: introV2
        ? withIntroOpening(demoSystemPrompt(firstName, topic), "demo", { parentName: firstName })
        : withDefaultOpening(demoSystemPrompt(firstName, topic)),
      firstMessage: introV2 ? greetingDemoV2(firstName) : demoGreeting(firstName),
      maxDurationSeconds: DEMO_CALL_MAX_SECONDS,
      metadata: { demo: "true", ...(user && { userId: user.id }) },
    });
    // Kept so the cron can delete the preview's recording and transcript at Vapi after 30 days.
    await admin.from("demo_leads").update({ provider_call_id: providerCallId }).eq("id", lead.id);
    return Response.json({
      ok: true,
      providerCallId,
      maxDurationSeconds: DEMO_CALL_MAX_SECONDS,
    });
  } catch (err) {
    // Keep the lead, marked failed, so failed dials still count toward every limit (a stream of bad numbers can't
    // dial for free). The visitor is told how to get a preview another way.
    await admin.from("demo_leads").update({ status: "failed" }).eq("id", lead.id);
    console.error("Demo call failed", { message: err instanceof Error ? err.message.slice(0, 200) : String(err) });
    return Response.json(
      { error: `We couldn't place the call. Email us at ${CONTACT_EMAIL} and we'll set up your preview.` },
      { status: 502 },
    );
  }
}

function serverError(step: string, message: string) {
  console.error(`Demo call: couldn't ${step}`, { message });
  return Response.json({ error: "Something went wrong. Please try again in a minute." }, { status: 500 });
}
