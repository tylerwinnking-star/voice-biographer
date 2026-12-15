import type { SupabaseClient } from "@supabase/supabase-js";
import { buildStoryMemoryBrief } from "@/lib/memory";
import { interviewerSystemPrompt, openingGreeting } from "@/lib/prompts";
import { greetingFirstCallV2, greetingRepeatCallV2, introV2Enabled, withIntroOpening } from "@/lib/prompts-intro";
import type { Parent } from "@/lib/types";
import { getVoiceProvider } from "@/lib/voice";

type CallPack = { plan: string | null; calls_remaining: number | null };

// 3-call pack (plan "calls_3"): the paying user's plan and calls left. Other plans aren't limited here.
// If the row can't be read, the call goes ahead as it always has.
async function getCallPack(admin: SupabaseClient, userId: string): Promise<CallPack | null> {
  const { data } = await admin.from("users").select("plan, calls_remaining").eq("id", userId).maybeSingle<CallPack>();
  return data?.plan === "calls_3" ? data : null;
}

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

// Shared by "Test Call Now" and the weekly scheduler:
// insert call row → build memory brief → place call → mark in_progress (or failed).
export async function triggerCall(admin: SupabaseClient, parent: Parent) {
  const pack = await getCallPack(admin, parent.user_id);
  if (pack && !((pack.calls_remaining ?? 0) > 0)) {
    throw new Error("This family's 3-call pack has no calls left.");
  }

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

    let systemPrompt = interviewerSystemPrompt(brief);
    let firstMessage = openingGreeting(parent.name, !count);
    // Test feature (off unless ITV_INTRO_V2=true): a warm introduction spread over the first few turns.
    // On a first call, name the person who set it up: what the storyteller calls them (users.display_name,
    // optional; prompts-intro.ts sanitizes it). If it's missing or can't be read, the "family" wording is used.
    if (introV2Enabled()) {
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
      systemPrompt = withIntroOpening(systemPrompt, !count ? "first" : "repeat", { parentName: parent.name, gifterName });
    }

    const { providerCallId } = await getVoiceProvider().startCall({
      callId: call.id,
      phoneNumber: parent.phone_number,
      customerName: parent.name,
      systemPrompt,
      firstMessage,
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
