import { isDryRun } from "@/lib/dry-run";

// Server-only helpers for individual Vapi call records (never the saved assistant).
const VAPI_API = "https://api.vapi.ai";

// Deletes one call at Vapi (its recording and transcript). True once it's gone, including when it was already gone.
export async function deleteVapiCall(providerCallId: string): Promise<boolean> {
  const key = process.env.VAPI_API_KEY;
  if (!providerCallId || providerCallId.startsWith("dry-run-") || isDryRun()) return true;
  if (!key) return false;
  try {
    const res = await fetch(`${VAPI_API}/call/${encodeURIComponent(providerCallId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok || res.status === 404) return true;
    const body = await res.text().catch(() => "");
    if (/not found/i.test(body)) return true; // Vapi answers 400 "Call not found" once it's gone
    console.error("Vapi: couldn't delete a call", { providerCallId, status: res.status });
    return false;
  } catch (err) {
    console.error("Vapi: call delete failed", { providerCallId, message: (err as Error).message });
    return false;
  }
}

// A fresh, short-lived (about 30 minutes) signed link to a call's recording. Stored recording addresses can't be
// opened without a signature, so the dashboard asks for one each time it's played.
export async function freshRecordingUrl(providerCallId: string): Promise<string | null> {
  const key = process.env.VAPI_API_KEY;
  if (!key || !providerCallId || providerCallId.startsWith("dry-run-")) return null;
  const res = await fetch(`${VAPI_API}/call/${encodeURIComponent(providerCallId)}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return null;
  const call = (await res.json()) as { artifact?: { presignedMonoUrl?: string; presignedStereoUrl?: string } };
  const url = call.artifact?.presignedMonoUrl ?? call.artifact?.presignedStereoUrl ?? null;
  return url?.startsWith("https://") ? url : null;
}
