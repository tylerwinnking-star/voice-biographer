"use client";

import { useEffect, useState } from "react";

// Shown on the homepage after "Delete account" (/?account=deleted). Reads the address in the browser, so the
// homepage itself stays static.
export default function AccountDeletedNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("account") !== "deleted") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the address bar once, after hydration
    setShow(true);
    url.searchParams.delete("account");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);

  if (!show) return null;
  return (
    <div role="status" className="fixed inset-x-4 top-20 z-50 mx-auto max-w-xl rounded-2xl bg-espresso p-5 text-cream shadow-2xl">
      <p className="font-semibold">Your account has been deleted.</p>
      <p className="mt-1 text-sm text-cream/80">
        Your subscription is cancelled, calls have stopped, and your family&rsquo;s stories and details have been
        removed. Thank you for letting us be part of your family&rsquo;s story.
      </p>
      <button
        type="button"
        onClick={() => setShow(false)}
        className="mt-3 min-h-11 rounded-full border border-cream/40 px-4 text-sm font-semibold hover:bg-cream/10"
      >
        Close
      </button>
    </div>
  );
}
