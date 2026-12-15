import type { SupabaseClient } from "@supabase/supabase-js";
import { buildStoryMemoryBrief } from "@/lib/memory";
import { consentGreeting, interviewerSystemPrompt, openingGreeting, withConsentOpening, withDefaultOpening } from "@/lib/prompts";
import { hasVoiceConsent } from "@/lib/consent";
import { isWithinCallingHours } from "@/lib/calling-hours";
import { greetingFirstCallV2, greetingRepeatCallV2, introV2Enabled, withIntroOpening } from "@/lib/prompts-intro";
import type { Parent } from "@/lib/types";
import { getVoiceProvider } from "@/lib/voice";
import { callAccess, getBilling, NoCallAccessError } from "@/lib/access";

type CallPack = { plan: string | null; calls_remaining: number | null };

// Uses one call from a 3-call pack after a call was actually placed. At 0 the pack is used up (status inactive).
// Only updates if the count is still what was read, so a concurrent call can't push it below zero.
async function spendOneCall(admin: SupabaseClient, userId: string, pack: CallPack) {
  const left = Math.max(0, (pack.calls_remaining ?? 0) - 1);
  const { error } = await admin
    .from("users")
    .update({ calls_remaining: left, ...(left === 0 && { subscription_status: "inactive" }) })
    .eq("id", userId)
    .eq("plan", "calls_3")
    .eq("calls_remaining", pack.calls_remaining ?? 0);
  if (error) console.error("Couldn't update calls_remaining for the 3-call pack", error);
}

// Thrown when this storyteller already has a call scheduled or in progress (from the last 20 minutes).
export class CallInProgressError extends Error {
  constructor() {
    super("A call is already in progress.");
  }
}

// Calls are only placed between 9:00 AM and 8:00 PM in the storyteller's time zone (src/lib/calling-hours.ts).
export class OutsideCallingHoursError extends Error {
  constructor(name: string) {
    super(`It's outside calling hours for ${name.trim().split(/\s+/)[0]} right now. We only call between 9 AM and 8 PM in their time zone.`);
  }
}

// Shared by "Test Call Now" and the weekly scheduler:
// insert call row → build memory brief → place call → mark in_progress (or failed).
// Only for families with an active plan (src/lib/access.ts): a cancelled, ended, unpaid or used-up plan places no call.
// `skipPlanCheck` is only for accounts listed in ADMIN_EMAILS ("Test call now"); the weekly scheduler never skips it.
export async function triggerCall(admin: SupabaseClient, parent: Parent, opts: { skipPlanCheck?: boolean } = {}) {
  // Someone who asked not to be called is never called, whoever asks.
  if (parent.opted_out_at) throw new NoCallAccessError(`${parent.name} asked not to be called again.`);
  if (!isWithinCallingHours(parent.timezone)) throw new OutsideCallingHoursError(parent.name);
  // Until the storyteller has said yes on a call (for this number), the call is a consent call: it opens with the AI and
  // recording disclosure and the consent question, carries on only after a clear yes, and Vapi reports the answer.
  // A regular call never starts without that consent.
  const consentCall = !hasVoiceConsent(parent);
  const billing = await getBilling(admin, parent.user_id);
  const access = callAccess(billing);
  if (!access.allowed && !opts.skipPlanCheck) throw new NoCallAccessError(access.reason);
  const pack: CallPack | null = billing?.plan === "calls_3" ? billing : null;

  // Atomic: creates the call row only if no call is already scheduled or in progress for this storyteller.
  const { data: newCallId, error } = await admin.rpc("start_call_row", { p_parent_id: parent.id });
  if (error) throw error;
  if (!newCallId) throw new CallInProgressError();
  const call = { id: newCallId as string };

  try {
    const brief = await buildStoryMemoryBrief(admin, parent);
    const { count } = await admin
      .from("calls")
      .select("id", { count: "exact", head: true })
      .eq("parent_id", parent.id)
      .eq("status", "completed");

    let systemPrompt = withDefaultOpening(interviewerSystemPrompt(brief));
    let firstMessage = openingGreeting(parent.name, !count);
    if (consentCall) {
      systemPrompt = withConsentOpening(systemPrompt);
      firstMessage = consentGreeting(parent.name, !count);
    }
    // Test feature (off unless ITV_INTRO_V2=true): a warm introduction spread over the first few turns.
    // On a first call, name the person who set it up: what the storyteller calls them (users.display_name,
    // optional; prompts-intro.ts sanitizes it). If it's missing or can't be read, the "family" wording is used.
    // The intro beat covers first calls (it asks the consent question itself) and repeat calls with consent on file. A
    // repeat call that still needs consent keeps the default consent opening above.
    if (introV2Enabled() && (!count || !consentCall)) {
      let gifterName: string | null = null;
      if (!count) {
        const { data: payer } = await admin
          .from("users")
          .select("display_name")
          .eq("id", parent.user_id)
          .maybeSingle<{ display_name: string | null }>();
        gifterName = payer?.display_name ?? null;
      }
      firstMessage = !count ? greetingFirstCallV2(parent.name, gifterName) : greetingRepeatCallV2(parent.name);
      systemPrompt = withIntroOpening(interviewerSystemPrompt(brief), !count ? "first" : "repeat", { parentName: parent.name, gifterName });
    }

    const { providerCallId } = await getVoiceProvider().startCall({
      callId: call.id,
      phoneNumber: parent.phone_number,
      customerName: parent.name,
      systemPrompt,
      firstMessage,
      captureConsent: consentCall,
      metadata: consentCall ? { consentCall: "1" } : undefined,
    });
    if (pack) await spendOneCall(admin, parent.user_id, pack);

    await admin.from("calls").update({ provider_call_id: providerCallId }).eq("id", call.id);
    // Only advance if a fast webhook hasn't already moved it further along.
    await admin.from("calls").update({ status: "in_progress" }).eq("id", call.id).eq("status", "scheduled");

    return { callId: call.id, providerCallId };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await admin.from("calls").update({ status: "failed", ended_reason: message.slice(0, 500) }).eq("id", call.id);
    throw err;
  }
}
