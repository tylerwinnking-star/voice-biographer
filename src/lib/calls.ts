import type { SupabaseClient } from "@supabase/supabase-js";
import { buildStoryMemoryBrief } from "@/lib/memory";
import { interviewerSystemPrompt, openingGreeting } from "@/lib/prompts";
import { greetingFirstCallV2, greetingRepeatCallV2, introV2Enabled, withIntroOpening } from "@/lib/prompts-intro";
import type { Parent } from "@/lib/types";
import { getVoiceProvider } from "@/lib/voice";

// Shared by "Test Call Now" and the weekly scheduler:
// insert call row → build memory brief → place call → mark in_progress (or failed).
export async function triggerCall(admin: SupabaseClient, parent: Parent) {
  const { data: call, error } = await admin
    .from("calls")
    .insert({ parent_id: parent.id, status: "scheduled", scheduled_at: new Date().toISOString() })
    .select("id")
    .single();
  if (error) throw error;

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
