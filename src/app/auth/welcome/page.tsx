"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Finishes sign-in from links our server sends (the welcome link after a guest checkout). Those links arrive with the
// session in the URL fragment (#access_token=…), which the server can't see, so /auth/callback forwards them here.
// The tokens are checked by Supabase in setSession(), then removed from the address bar.
export default function AuthWelcome() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const search = new URLSearchParams(window.location.search);
    const nextParam = search.get("next") ?? "/onboarding";
    const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/onboarding";
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    // Clear the tokens from the URL before anything else reads it.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (!access_token || !refresh_token) {
      window.location.replace("/login?error=auth");
      return;
    }
    createClient()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => {
        if (error) {
          setFailed(true);
          window.location.replace("/login?error=auth");
        } else {
          // Full navigation so the server sees the new session cookies.
          window.location.replace(next);
        }
      });
  }, []);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-24">
      <p className="text-muted">{failed ? "That link didn’t work. Taking you to sign in…" : "Signing you in…"}</p>
    </main>
  );
}
