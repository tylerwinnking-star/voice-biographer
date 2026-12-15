"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeUsPhoneToE164 } from "@/lib/phone";
import { MAX_PARENTS_PER_ACCOUNT, PARENT_CONSENT_VERSION } from "@/lib/consent";

// `field` names the input an error is about, so the form can mark it invalid and link the message to it.
export type SaveParentState = {
  error?: string;
  field?: "name" | "phone_number" | "timezone" | "call_day" | "call_time" | "consent";
  saved?: boolean;
};

export async function saveParent(
  _prev: SaveParentState,
  formData: FormData,
): Promise<SaveParentState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  // Name and topics go into the call prompt: one line each, bounded length, bounded count.
  const name = Array.from(String(formData.get("name") ?? "").replace(/\s+/g, " ").trim()).slice(0, 60).join("").trim();
  const phone = normalizeUsPhoneToE164(formData.get("phone_number"));
  const timezone = String(formData.get("timezone") ?? "");
  const callDay = Number(formData.get("call_day"));
  const callTime = String(formData.get("call_time") ?? "");
  // What the storyteller calls the signed-in user (optional): trimmed, spaces collapsed, max 40 characters.
  const displayName =
    Array.from(String(formData.get("display_name") ?? "").replace(/\s+/g, " ").trim())
      .slice(0, 40)
      .join("")
      .trim() || null;
  let topics: string[] = [];
  try {
    topics = (
      JSON.parse(String(formData.get("starter_topics") ?? "[]")) as string[]
    )
      .map((t) => Array.from(String(t).replace(/[\s{}<>]+/g, " ").trim()).slice(0, 80).join("").trim())
      .filter(Boolean);
    topics = [...new Set(topics)].slice(0, 15);
  } catch {
    return { error: "Couldn't read the topics. Please try again." };
  }

  if (!name) return { error: "Please enter their name.", field: "name" };
  if (!phone.ok) return { error: phone.error, field: "phone_number" };
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    return { error: "Please choose a valid timezone.", field: "timezone" };
  }
  if (!(Number.isInteger(callDay) && callDay >= 0 && callDay <= 6))
    return { error: "Please choose a call day.", field: "call_day" };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(callTime))
    return { error: "Please choose a call time.", field: "call_time" };

  const admin = createAdminClient();

  // Storytellers are written only from here, with the admin client and an explicit owner check (the browser has no
  // write access to parents). Load the existing one when editing, to check ownership and its consent.
  let existing: { consent_at: string | null; consent_phone_number: string | null } | null = null;
  if (id) {
    const { data } = await admin
      .from("parents")
      .select("consent_at, consent_phone_number")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle<{ consent_at: string | null; consent_phone_number: string | null }>();
    if (!data) return { error: "We couldn't find that storyteller. Please refresh and try again." };
    existing = data;
  } else {
    const { count } = await admin.from("parents").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    if ((count ?? 0) >= MAX_PARENTS_PER_ACCOUNT) {
      return { error: `An account can have up to ${MAX_PARENTS_PER_ACCOUNT} storytellers. Email us if you need more.` };
    }
  }

  // Consent to AI calls and recording: required for a new storyteller, and again whenever the phone number changes.
  const hasConsent = Boolean(existing?.consent_at) && existing?.consent_phone_number === phone.e164;
  const consentChecked = formData.get("consent") === "on";
  if (!hasConsent && !consentChecked) {
    return {
      error: existing
        ? "Please confirm they've agreed to these calls and to being recorded (needed for a new phone number)."
        : "Please confirm they've agreed to these calls and to being recorded.",
      field: "consent",
    };
  }

  const fields = {
    name,
    phone_number: phone.e164,
    timezone,
    call_day: callDay,
    call_time: callTime,
    starter_topics: topics,
    ...(consentChecked && {
      consent_at: new Date().toISOString(),
      consent_text_version: PARENT_CONSENT_VERSION,
      consent_given_by: user.id,
      consent_phone_number: phone.e164,
    }),
  };

  // Make sure the profile row exists (e.g. accounts created before the sign-up trigger), then save the name.
  // Saved before the parent so a failure here never leaves a half-saved form (and retrying can't duplicate a parent).
  // users has no update policy for signed-in users, so this goes through the server-side admin client.
  await admin
    .from("users")
    .upsert(
      { id: user.id, email: user.email },
      { onConflict: "id", ignoreDuplicates: true },
    );
  const { error: nameError } = await admin
    .from("users")
    .update({ display_name: displayName })
    .eq("id", user.id);
  if (nameError)
    return { error: "Couldn't save what your parent calls you. Please try again." };

  if (id) {
    const { error } = await admin.from("parents").update(fields).eq("id", id).eq("user_id", user.id);
    if (error) return { error: "Couldn't save. Please try again." };
  } else {
    const { error } = await admin.from("parents").insert({ ...fields, user_id: user.id });
    if (error) return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/dashboard");
  if (formData.get("redirect_to") === "/dashboard") redirect("/dashboard");
  return { saved: true };
}

export type CallToggleState = { error?: string };

// Pause or resume a storyteller's weekly calls (dashboard). If the person asked not to be called again, resuming
// needs the family to confirm again that the person now wants the calls; that clears the opt-out.
export async function setParentCalls(_prev: CallToggleState, formData: FormData): Promise<CallToggleState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const resume = formData.get("action") === "resume";
  const admin = createAdminClient();
  const { data: parent } = await admin
    .from("parents")
    .select("id, phone_number, opted_out_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle<{ id: string; phone_number: string; opted_out_at: string | null }>();
  if (!parent) return { error: "We couldn't find that storyteller. Please refresh and try again." };

  let update: Record<string, unknown> = { active: false };
  if (resume) {
    if (parent.opted_out_at) {
      if (formData.get("consent") !== "on") {
        return { error: "Please confirm they've told you they want the calls again." };
      }
      update = {
        active: true,
        opted_out_at: null,
        consent_at: new Date().toISOString(),
        consent_text_version: PARENT_CONSENT_VERSION,
        consent_given_by: user.id,
        consent_phone_number: parent.phone_number,
      };
    } else {
      update = { active: true };
    }
  }
  const { error } = await admin.from("parents").update(update).eq("id", parent.id).eq("user_id", user.id);
  if (error) return { error: "Couldn't save. Please try again." };
  revalidatePath("/dashboard");
  return {};
}
