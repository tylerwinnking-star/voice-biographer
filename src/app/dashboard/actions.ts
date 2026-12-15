"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeUsPhoneToE164 } from "@/lib/phone";

// `field` names the input an error is about, so the form can mark it invalid and link the message to it.
export type SaveParentState = {
  error?: string;
  field?: "name" | "phone_number" | "timezone" | "call_day" | "call_time";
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
  const name = String(formData.get("name") ?? "").trim();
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
      .map((t) => String(t).trim())
      .filter(Boolean);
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
  if (!(callDay >= 0 && callDay <= 6))
    return { error: "Please choose a call day.", field: "call_day" };
  if (!/^\d{2}:\d{2}$/.test(callTime))
    return { error: "Please choose a call time.", field: "call_time" };

  const fields = {
    name,
    phone_number: phone.e164,
    timezone,
    call_day: callDay,
    call_time: callTime,
    starter_topics: topics,
  };

  // Make sure the profile row exists (e.g. accounts created before the sign-up trigger), then save the name.
  // Saved before the parent so a failure here never leaves a half-saved form (and retrying can't duplicate a parent).
  // users has no update policy for signed-in users, so this goes through the server-side admin client.
  const admin = createAdminClient();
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
    // RLS limits updates to the user's own parents.
    const { error } = await supabase
      .from("parents")
      .update(fields)
      .eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("parents")
      .insert({ ...fields, user_id: user.id });
    if (error) return { error: error.message };
  }

  revalidatePath("/dashboard");
  if (formData.get("redirect_to") === "/dashboard") redirect("/dashboard");
  return { saved: true };
}
