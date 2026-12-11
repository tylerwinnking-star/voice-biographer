import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default function OnboardingPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-xl rounded-2xl bg-sand p-10">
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

  const { data: profile } = await supabase
    .from("users")
    .select("subscription_status, plan")
    .eq("id", user.id)
    .single();

  const isPaid = profile?.subscription_status === "active" || profile?.subscription_status === "trialing";

  if (!isPaid) {
    // Stripe's webhook can arrive a few seconds after the redirect; refresh until it does.
    return (
      <>
        <meta httpEquiv="refresh" content="3" />
        <h1 className="font-serif text-3xl font-semibold">Confirming your payment…</h1>
        <p className="mt-3 text-muted">This usually takes a few seconds. This page will update on its own.</p>
      </>
    );
  }

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold">Welcome! Let&rsquo;s set up the first call.</h1>
      <p className="mt-3 leading-relaxed text-muted">
        Next, tell us who we&rsquo;ll be calling, the best day and time to reach them, and a few stories you&rsquo;d
        love to hear.
      </p>
      {/* Step 2: parent setup form (name, phone, timezone, call day/time, starter topics). */}
    </>
  );
}
