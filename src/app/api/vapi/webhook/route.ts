import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { digestTranscript, embed } from "@/lib/ai";
import type { CallStatus } from "@/lib/types";

export const maxDuration = 120;

type VapiCall = { id: string; metadata?: { callId?: string }; assistantOverrides?: { metadata?: { callId?: string } } };
type VapiMessage = {
  type: string;
  status?: string;
  endedReason?: string;
  endedAt?: string;
  call?: VapiCall;
  artifact?: { transcript?: string; recordingUrl?: string; recording?: { mono?: { combinedUrl?: string } } };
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

export async function POST(request: Request) {
  const secret = process.env.VAPI_WEBHOOK_SECRET;
  const provided = request.headers.get("x-vapi-secret") ?? request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!secret || provided !== secret) return new Response("Unauthorized", { status: 401 });

  const { message } = (await request.json()) as { message?: VapiMessage };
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

    const { data: row } = await admin
      .from("calls")
      .update({
        status,
        ended_reason: message.endedReason ?? null,
        provider_call_id: message.call.id,
        completed_at: message.endedAt ?? new Date().toISOString(),
        audio_url: audioUrl,
        raw_transcript: transcript || null,
      })
      .eq(match.col, match.val)
      .select("id, parents(name)")
      .single();

    // Summarize + embed after responding, so Vapi isn't kept waiting.
    if (row && status === "completed" && transcript.trim()) {
      const parentName = (row.parents as unknown as { name: string } | null)?.name ?? "the storyteller";
      after(() => processTranscript(row.id, parentName, transcript));
    }
  }

  return Response.json({ ok: true });
}

// Summary + follow-ups (Claude) and embedding (OpenAI). Each step is skipped if its key isn't set.
async function processTranscript(callId: string, parentName: string, transcript: string) {
  const admin = createAdminClient();
  try {
    const digest = await digestTranscript(parentName, transcript);
    const embedding = await embed(digest?.summary ?? transcript);
    const update: Record<string, unknown> = {};
    if (digest) Object.assign(update, { summary: digest.summary, follow_ups: digest.follow_ups });
    if (embedding) update.embedding = embedding;
    if (Object.keys(update).length) await admin.from("calls").update(update).eq("id", callId);
  } catch (err) {
    console.error(`Transcript processing failed for call ${callId}`, err);
  }
}
