import { vapiProvider } from "./vapi";
import { isDryRun } from "@/lib/dry-run";

export type StartCallInput = {
  callId: string; // our public.calls id, echoed back in webhooks
  phoneNumber: string; // E.164
  customerName: string;
  systemPrompt: string;
  firstMessage: string;
  maxDurationSeconds?: number; // defaults to REGULAR_CALL_MAX_SECONDS
  metadata?: Record<string, string>;
  // Consent calls and free previews: after the call, Vapi reads the transcript and reports the storyteller's answer to
  // the recording question as structured data (analysis.structuredData.storyteller_consent), which the webhook stores.
  captureConsent?: boolean;
};

// Regular weekly calls: 10-minute cap.
export const REGULAR_CALL_MAX_SECONDS = 600;
// Free homepage preview calls are cut off hard at 3 minutes.
export const DEMO_CALL_MAX_SECONDS = 180;

// Swap implementations (e.g. Retell AI) behind this interface.
export interface VoiceProvider {
  name: string;
  startCall(input: StartCallInput): Promise<{ providerCallId: string }>;
}

// Load-test dry run (never on Vercel): pretends to place the call, without contacting Vapi.
const dryRunProvider: VoiceProvider = {
  name: "dry-run",
  async startCall({ callId }) {
    return { providerCallId: `dry-run-${callId}` };
  },
};

export function getVoiceProvider(): VoiceProvider {
  if (isDryRun()) return dryRunProvider;
  switch (process.env.VOICE_PROVIDER ?? "vapi") {
    case "vapi":
      return vapiProvider;
    default:
      throw new Error(`Unsupported VOICE_PROVIDER: ${process.env.VOICE_PROVIDER}`);
  }
}
