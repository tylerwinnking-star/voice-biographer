import { timingSafeEqual } from "crypto";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processCall } from "@/lib/call-processing";
import { askedToStop, storytellerLines } from "@/lib/opt-out";
import type { CallStatus } from "@/lib/types";

// The webhook answers in well under a second; this budget is for the AI work that runs after the response
// (summary + embedding). Anything that doesn't finish is retried by the cron route.
export const maxDuration = 120;

type VapiCall = { id: string; metadata?: { callId?: string }; assistantOverrides?: { metadata?: { callId?: string } } };
type VapiMessage = {
  type: string;
  status?: string;
  endedReason?: string;
  startedAt?: string;
  endedAt?: string;
  durationSeconds?: number;
  cost?: number;
  analysis?: unknown;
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

    // 1b. Opt-out: if the person clearly asked not to be called again, stop their calls (never resumed automatically;
    //     only the family can resume, after confirming with them). Repeating this is harmless.
    if (row && askedToStop(storytellerLines(message.artifact?.messages, transcript))) {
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
