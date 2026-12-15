"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TestCallButton({ parentId, disabled }: { parentId: string; disabled?: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<{ pending?: boolean; message?: string; error?: boolean }>({});

  async function start() {
    setState({ pending: true });
    const res = await fetch("/api/calls/trigger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentId }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setState(res.ok ? { message: "Calling now. Their phone should ring in a few seconds." } : { message: json.error ?? "Call failed.", error: true });
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={start}
        disabled={state.pending || disabled}
        className="min-h-11 rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white hover:bg-clay-dark disabled:opacity-60"
      >
        {state.pending ? "Starting call…" : "Test Call Now"}
      </button>
      {/* Always rendered so screen readers announce the result when it appears. */}
      <p role="status" className={`max-w-xs text-right text-xs ${state.error ? "text-clay-dark" : "text-sage"}`}>
        {state.message ? `${state.error ? "Couldn't start the call: " : ""}${state.message}` : null}
      </p>
    </div>
  );
}
