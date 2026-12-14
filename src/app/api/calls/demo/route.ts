import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoGreeting, demoSystemPrompt } from "@/lib/prompts";
import { greetingDemoV2, introV2Enabled, withIntroOpening } from "@/lib/prompts-intro";
import { DEMO_CALL_MAX_SECONDS, getVoiceProvider } from "@/lib/voice";
import { normalizeUsPhoneToE164 } from "@/lib/phone";

const TOPICS: Record<string, string> = {
  "first-job": "Their very first job",
  "how-you-met": "How they met their partner",
  "childhood-home": "The house they grew up in",
  "proudest-moment": "A moment they're especially proud of",
};

// POST /api/calls/demo { phoneNumber, firstName, topic }
// Free homepage preview call: signed-in users only, one per account, hard 3-minute cutoff.
// Not stored in public.calls; the Vapi webhook ignores it (no matching row).
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return Response.json({ error: "signin_required" }, { status: 401 });

  if (user.app_metadata?.demo_call_at) {
    return Response.json(
      { error: "You've already had your free preview call." },
      { status: 409 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    phoneNumber?: string;
    firstName?: string;
    topic?: string;
  };
  const phone = normalizeUsPhoneToE164(body.phoneNumber);
  const firstName =
    String(body.firstName ?? "")
      .trim()
      .split(/\s+/)[0]
      ?.slice(0, 30) || "there";
  const topic = TOPICS[String(body.topic)] ?? TOPICS["childhood-home"];
  if (!phone.ok) return Response.json({ error: phone.error }, { status: 400 });

  const admin = createAdminClient();
  // Claim the free preview before dialing so double-clicks can't place two calls.
  await admin.auth.admin.updateUserById(user.id, {
    app_metadata: {
      ...user.app_metadata,
      demo_call_at: new Date().toISOString(),
    },
  });

  try {
    // Test feature (off unless ITV_INTRO_V2=true): a short, honest introduction before the story.
    const introV2 = introV2Enabled();
    const { providerCallId } = await getVoiceProvider().startCall({
      callId: `demo-${randomUUID()}`,
      phoneNumber: phone.e164,
      customerName: firstName,
      systemPrompt: introV2
        ? withIntroOpening(demoSystemPrompt(firstName, topic), "demo", { parentName: firstName })
        : demoSystemPrompt(firstName, topic),
      firstMessage: introV2 ? greetingDemoV2(firstName) : demoGreeting(firstName),
      maxDurationSeconds: DEMO_CALL_MAX_SECONDS,
      metadata: { demo: "true", userId: user.id },
    });
    return Response.json({
      ok: true,
      providerCallId,
      maxDurationSeconds: DEMO_CALL_MAX_SECONDS,
    });
  } catch (err) {
    // Give the preview back if the call never went out.
    await admin.auth.admin.updateUserById(user.id, {
      app_metadata: { ...user.app_metadata, demo_call_at: null },
    });
    console.error("Demo call failed", err);
    return Response.json(
      { error: "We couldn't place the call. Please try again in a minute." },
      { status: 502 },
    );
  }
}
