"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteAccount } from "@/lib/account-deletion";
import { withinLimits } from "@/lib/rate-limit";

export type DeleteAccountState = { error?: string };

// "Delete account" on the dashboard. The signed-in user can only ever delete their own account.
export async function deleteMyAccount(_prev: DeleteAccountState, formData: FormData): Promise<DeleteAccountState> {
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    return { error: "To confirm, type DELETE in capital letters." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Already deleted (e.g. the form was sent twice): nothing left to do.
  if (!user) redirect("/?account=deleted");

  const allowed = await withinLimits([{ name: "delete:user", id: user.id, max: 5, windowSeconds: 600 }]);
  if (!allowed) return { error: "Too many attempts. Please wait a few minutes and try again." };

  const result = await deleteAccount(user.id, user.email ?? null);
  if (!result.ok) return { error: result.error };

  // The user no longer exists; this clears the sign-in cookies.
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  redirect("/?account=deleted");
}
