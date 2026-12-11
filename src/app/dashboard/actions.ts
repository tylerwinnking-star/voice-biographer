"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type SaveParentState = { error?: string; saved?: boolean };

const E164 = /^\+[1-9]\d{7,14}$/;

export async function saveParent(_prev: SaveParentState, formData: FormData): Promise<SaveParentState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone_number") ?? "").replace(/[\s()-]/g, "");
  const timezone = String(formData.get("timezone") ?? "");
  const callDay = Number(formData.get("call_day"));
  const callTime = String(formData.get("call_time") ?? "");
  let topics: string[] = [];
  try {
    topics = (JSON.parse(String(formData.get("starter_topics") ?? "[]")) as string[])
      .map((t) => String(t).trim())
      .filter(Boolean);
  } catch {
    return { error: "Couldn't read the topics. Please try again." };
  }

  if (!name) return { error: "Please enter their name." };
  if (!E164.test(phone)) return { error: "Enter the phone number with country code, e.g. +15551234567." };
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    return { error: "Please choose a valid timezone." };
  }
  if (!(callDay >= 0 && callDay <= 6)) return { error: "Please choose a call day." };
  if (!/^\d{2}:\d{2}$/.test(callTime)) return { error: "Please choose a call time." };

  const fields = { name, phone_number: phone, timezone, call_day: callDay, call_time: callTime, starter_topics: topics };

  if (id) {
    // RLS limits updates to the user's own parents.
    const { error } = await supabase.from("parents").update(fields).eq("id", id);
    if (error) return { error: error.message };
  } else {
    // Make sure the profile row exists (e.g. accounts created before the sign-up trigger).
    await createAdminClient().from("users").upsert({ id: user.id, email: user.email }, { onConflict: "id", ignoreDuplicates: true });
    const { error } = await supabase.from("parents").insert({ ...fields, user_id: user.id });
    if (error) return { error: error.message };
  }

  revalidatePath("/dashboard");
  if (formData.get("redirect_to") === "/dashboard") redirect("/dashboard");
  return { saved: true };
}
