import { timingSafeEqual } from "crypto";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processCall } from "@/lib/call-processing";
import { askedToStop, storytellerLines } from "@/lib/opt-out";
import type { CallStatus } from "@/lib/types";
import { VOICE_CONSENT_VERSION } from "@/lib/consent";
import { deleteVapiCall } from "@/lib/voice/vapi-admin";

// The webhook answers in well under a second; this budget is for the AI work that runs after the response
// (summary + embedding). Anything that doesn't finish is retried by the cron route.
export const maxDuration = 120;

type CallMetadata = { callId?: string; consentCall?: string };
type VapiCall = {
  id: string;
  metadata?: CallMetadata;
  assistantOverrides?: { metadata?: CallMetadata };
  customer?: { number?: string };
};
type VapiMessage = {
  type: string;
  status?: string;
  endedReason?: string;
  startedAt?: string;
  endedAt?: string;
  durationSeconds?: number;
  cost?: number;
  analysis?: { structuredData?: { storyteller_consent?: string } } & Record<string, unknown>;
  summary?: string;
  call?: VapiCall;
  artifact?: {
    transcript?: string;
    recordingUrl?: string;
    recording?: { mono?: { combinedUrl?: string } };
    messages?: { role?: string; message?: string }[];
  };
  recordingUrl?: string;
  transcript?: string;
};

const NO_ANSWER = new Set(["customer-did-not-answer", "customer-busy", "voicemail"]);
const COMPLETED = new Set(["assistant-ended-call", "customer-ended-call", "exceeded-max-duration", "silence-timed-out"]);

function finalStatus(endedReason = "", transcript = ""): CallStatus {
  if (NO_ANSWER.has(endedReason)) return "no_answer";
  if (COMPLETED.has(endedReason) || endedReason.includes("completed-call")) return "completed";
  // Unknown reason: if a real conversation happened, keep it as completed.
  return transcript.trim().length > 200 ? "completed" : "failed";
}

// The storyteller's answer to the consent question on a consent call: Vapi's post-call structured data first. If that's
// missing (analysis failed), fall back to their first reply: only a plain, unhedged yes counts; anything else is unclear.
type ConsentAnswer = "yes" | "no" | "unclear";
const PLAIN_YES = /^\W*(?:yes|yeah|yep|yup|sure|of course|certainly|absolutely|ok|okay|that's fine|that is fine|go ahead|fine)\b(?:[\s,]+(?:yes|sure|of course|that's fine|go ahead|dear|honey|please|absolutely|that's okay|it's fine|it is))*\W*$/;
function consentAnswer(message: VapiMessage, lines: string[]): ConsentAnswer {
  const v = message.analysis?.structuredData?.storyteller_consent;
  if (v === "yes" || v === "no" || v === "unclear") return v;
  const first = (lines[0] ?? "").toLowerCase().replace(/[’‘]/g, "'");
  return PLAIN_YES.test(first) ? "yes" : "unclear";
}

function secretMatches(provided: string | null | undefined, secret: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

// The parts of Vapi's end-of-call report worth keeping. Deliberately leaves out the call/assistant objects: they echo
// back our call settings, including the webhook secret header, and calls rows are readable by the family.
function trimmedReport(message: VapiMessage) {
  return {
    endedReason: message.endedReason ?? null,
    startedAt: message.startedAt ?? null,
    endedAt: message.endedAt ?? null,
    durationSeconds: message.durationSeconds ?? null,
    cost: message.cost ?? null,
    summary: message.summary ?? null,
    analysis: message.analysis ?? null,
    messages: (message.artifact?.messages ?? []).filter((m) => m.role !== "system"),
  };
}

export async function POST(request: Request) {
  const secret = process.env.VAPI_WEBHOOK_SECRET;
  const provided = request.headers.get("x-vapi-secret") ?? request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!secret || !secretMatches(provided, secret)) return new Response("Unauthorized", { status: 401 });

  const { message } = ((await request.json().catch(() => ({}))) ?? {}) as { message?: VapiMessage };
  if (!message?.call?.id) return Response.json({ ok: true });

  const admin = createAdminClient();
  const ourId = message.call.assistantOverrides?.metadata?.callId ?? message.call.metadata?.callId;
  // Free homepage preview calls aren't stored.
  if (ourId?.startsWith("demo-")) return Response.json({ ok: true });
  const match = ourId ? { col: "id", val: ourId } : { col: "provider_call_id", val: message.call.id };

  if (message.type === "status-update") {
    if (message.status === "in-progress" || message.status === "ringing") {
      await admin
        .from("calls")
        .update({ status: "in_progress", provider_call_id: message.call.id })
        .eq(match.col, match.val)
        .in("status", ["scheduled", "in_progress"]);
    }
    return Response.json({ ok: true });
  }

  if (message.type === "end-of-call-report") {
    const transcript = message.artifact?.transcript ?? message.transcript ?? "";
    const status = finalStatus(message.endedReason, transcript);
    const audioUrl =
      message.artifact?.recordingUrl ?? message.artifact?.recording?.mono?.combinedUrl ?? message.recordingUrl ?? null;

    // 1. Save the report and the call's final status. Safe to repeat if Vapi delivers the report twice.
    const { data: row, error } = await admin
      .from("calls")
      .update({
        status,
        ended_reason: message.endedReason ?? null,
        provider_call_id: message.call.id,
        completed_at: message.endedAt ?? new Date().toISOString(),
        audio_url: audioUrl,
        raw_transcript: transcript || null,
        end_of_call_report: trimmedReport(message),
      })
      .eq(match.col, match.val)
      .select("id, parent_id")
      .maybeSingle<{ id: string; parent_id: string }>();
    if (error) {
      console.error("Vapi webhook: couldn't save the end-of-call report", { error: error.message });
      return Response.json({ error: "Couldn't save the report" }, { status: 500 }); // Vapi retries
    }

    // 1b. Opt-out: if the person asked not to be called again, stop their calls. Only support can resume them.
    //     Repeating this is harmless.
    const lines = storytellerLines(message.artifact?.messages, transcript);
    const optedOut = Boolean(row) && askedToStop(lines);
    if (row && optedOut) {
      const { error: optOutError } = await admin
        .from("parents")
        .update({ active: false, opted_out_at: new Date().toISOString() })
        .eq("id", row.parent_id)
        .is("opted_out_at", null);
      if (optOutError) {
        console.error("Vapi webhook: couldn't record an opt-out", { error: optOutError.message });
        return Response.json({ error: "Couldn't record the opt-out" }, { status: 500 }); // Vapi retries
      }
    }

    // 1c. Consent call (the storyteller hadn't said yes yet): record their answer. Only for calls that connected; a
    //     missed call or voicemail changes nothing. yes → their consent for this number; no → opted out (support only
    //     can resume); unclear → paused until the family checks in and resumes. Each update is conditional, so a
    //     repeated report is harmless.
    const meta = message.call.assistantOverrides?.metadata ?? message.call.metadata;
    const consentCall = meta?.consentCall === "1";
    let withoutConsent = consentCall && optedOut; // a consent call that ended without a yes: nothing from it is kept
    if (row && consentCall && status === "completed" && !optedOut) {
      const answer = consentAnswer(message, lines);
      withoutConsent = answer !== "yes";
      const { data: parent } = await admin
        .from("parents")
        .select("phone_number, consent_at, consent_phone_number, opted_out_at")
        .eq("id", row.parent_id)
        .maybeSingle<{ phone_number: string; consent_at: string | null; consent_phone_number: string | null; opted_out_at: string | null }>();
      const calledNumber = message.call.customer?.number ?? parent?.phone_number;
      let update: Record<string, unknown> | null = null;
      if (parent && !parent.opted_out_at) {
        if (answer === "no") update = { active: false, opted_out_at: new Date().toISOString() };
        else if (answer === "yes" && calledNumber === parent.phone_number) {
          update = {
            consent_at: message.endedAt ?? new Date().toISOString(),
            consent_given_by: "storyteller_voice",
            consent_phone_number: calledNumber,
            consent_text_version: VOICE_CONSENT_VERSION,
            paused_reason: null,
          };
        } else if (answer === "unclear" && !(parent.consent_at && parent.consent_phone_number === parent.phone_number)) {
          update = { active: false, paused_reason: "consent_unclear" };
        }
      }
      if (update) {
        const { error: consentError } = await admin.from("parents").update(update).eq("id", row.parent_id).is("opted_out_at", null);
        if (consentError) {
          console.error("Vapi webhook: couldn't record the consent answer", { error: consentError.message });
          return Response.json({ error: "Couldn't record the consent answer" }, { status: 500 }); // Vapi retries
        }
      }
    }

    // 1d. No consent, nothing kept: clear our copy of the transcript and recording link, skip the write-up, and delete
    //     the call at Vapi (best effort; the cron's demo cleanup doesn't cover weekly calls, so failures are logged).
    if (row && withoutConsent) {
      const { error: wipeError } = await admin
        .from("calls")
        .update({ raw_transcript: null, audio_url: null, end_of_call_report: { endedReason: message.endedReason ?? null, consent: "not given" } })
        .eq("id", row.id);
      if (wipeError) {
        console.error("Vapi webhook: couldn't clear a call without consent", { error: wipeError.message });
        return Response.json({ error: "Couldn't clear the call" }, { status: 500 }); // Vapi retries
      }
      after(() => deleteVapiCall(message.call!.id).then((ok) => ok || console.error("Vapi webhook: recording without consent not deleted at Vapi", { providerCallId: message.call!.id })));
      return Response.json({ ok: true });
    }

    // 2. Queue the AI work once. Only a call with no processing status yet becomes "pending", so a repeated report
    //    never queues it again.
    if (row && status === "completed" && transcript.trim()) {
      await admin
        .from("calls")
        .update({ processing_status: "pending", processing_updated_at: new Date().toISOString() })
        .eq("id", row.id)
        .is("processing_status", null);
      // 3. Run it after responding, so Vapi isn't kept waiting. The cron route retries it if this doesn't finish.
      after(() => processCall(createAdminClient(), row.id));
    }
  }

  return Response.json({ ok: true });
}
