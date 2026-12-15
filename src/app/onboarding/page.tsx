import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import ParentForm from "@/components/parent-form";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = { title: `Set up your first call | ${BRAND}` };

// Billing is deferred: any signed-in user can set up a storyteller and place test calls.
export default function OnboardingPage() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16">
      <div className="w-full max-w-2xl min-w-0 rounded-2xl bg-sand p-5 sm:p-10">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <OnboardingContent />
        </Suspense>
      </div>
    </main>
  );
}

async function OnboardingContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { count } = await supabase
    .from("parents")
    .select("id", { count: "exact", head: true });
  if (count) redirect("/dashboard");

  // Prefill what the storyteller calls this user, so saving the form never blanks a name saved earlier.
  const { data: profile } = await supabase
    .from("users")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle<{ display_name: string | null }>();

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold">Who should we call?</h1>
      <p className="mt-3 mb-8 leading-relaxed text-muted">
        Tell us who we&rsquo;ll be calling, the best day and time to reach them,
        and a few stories you&rsquo;d love to hear. You can change any of this
        later.
      </p>
      <ParentForm redirectTo="/dashboard" displayName={profile?.display_name} />
    </>
  );
}
