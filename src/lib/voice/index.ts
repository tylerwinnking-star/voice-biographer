import { vapiProvider } from "./vapi";

export type StartCallInput = {
  callId: string; // our public.calls id, echoed back in webhooks
  phoneNumber: string; // E.164
  customerName: string;
  systemPrompt: string;
  firstMessage: string;
  maxDurationSeconds?: number; // defaults to REGULAR_CALL_MAX_SECONDS
  metadata?: Record<string, string>;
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

export function getVoiceProvider(): VoiceProvider {
  switch (process.env.VOICE_PROVIDER ?? "vapi") {
    case "vapi":
      return vapiProvider;
    default:
      throw new Error(`Unsupported VOICE_PROVIDER: ${process.env.VOICE_PROVIDER}`);
  }
}
