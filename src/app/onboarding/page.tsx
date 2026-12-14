import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ParentForm from "@/components/parent-form";

// Billing is deferred: any signed-in user can set up a storyteller and place test calls.
export default function OnboardingPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  return (
    <main className="flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16">
      <div className="w-full max-w-2xl rounded-2xl bg-sand p-5 sm:p-10">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <OnboardingContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function OnboardingContent({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    // Back from a guest checkout (Stripe adds session_id): the account and a sign-in link are on their way by email.
    if ((await searchParams).session_id) {
      return (
        <div className="text-center">
          <h1 className="font-serif text-3xl font-semibold">You&rsquo;re in!</h1>
          <p className="mt-3 leading-relaxed text-muted">
            Check your email for a link to set up your account. It can take a minute to arrive.
          </p>
        </div>
      );
    }
    redirect("/login");
  }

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
