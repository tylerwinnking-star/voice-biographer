import { REGULAR_CALL_MAX_SECONDS, type VoiceProvider } from "./index";
// Voice, turn-taking and noise settings live in one file shared with scripts/sync-vapi-assistant.mjs,
// so every call and the saved Vapi assistant stay identical.
import assistantConfig from "./vapi-assistant.json";

// Everything except the assistant's display name is sent as a per-call override.
const callSettings = Object.fromEntries(Object.entries(assistantConfig).filter(([key]) => key !== "name"));

const VAPI_API = "https://api.vapi.ai";

function headers() {
  return { Authorization: `Bearer ${process.env.VAPI_API_KEY}`, "Content-Type": "application/json" };
}

// The assistant's model config (provider, model, voice settings) lives in the Vapi dashboard.
// We fetch it so the override keeps that model and only swaps in our per-call system prompt.
async function getAssistantModel(assistantId: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${VAPI_API}/assistant/${assistantId}`, { headers: headers() });
  if (!res.ok) throw new Error(`Vapi: couldn't load assistant (${res.status}) ${await res.text()}`);
  const assistant = (await res.json()) as { model?: Record<string, unknown> };
  if (!assistant.model) throw new Error("Vapi: assistant has no model configured");
  return assistant.model;
}

export const vapiProvider: VoiceProvider = {
  name: "vapi",

  async startCall({ callId, phoneNumber, customerName, systemPrompt, firstMessage, maxDurationSeconds, metadata }) {
    const assistantId = process.env.VAPI_ASSISTANT_ID;
    const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID;
    if (!process.env.VAPI_API_KEY || !assistantId || !phoneNumberId) {
      throw new Error("Vapi is not configured: set VAPI_API_KEY, VAPI_ASSISTANT_ID, VAPI_PHONE_NUMBER_ID");
    }

    const model = await getAssistantModel(assistantId);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    const res = await fetch(`${VAPI_API}/call`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        assistantId,
        phoneNumberId,
        customer: { number: phoneNumber, name: customerName },
        assistantOverrides: {
          ...callSettings,
          firstMessage,
          model: { ...model, messages: [{ role: "system", content: systemPrompt }] },
          // 600s for regular calls; 180s for free homepage preview calls (see DEMO_CALL_MAX_SECONDS).
          maxDurationSeconds: maxDurationSeconds ?? REGULAR_CALL_MAX_SECONDS,
          metadata: { ...metadata, callId },
          serverMessages: ["status-update", "end-of-call-report"],
          ...(appUrl && {
            server: {
              url: `${appUrl}/api/vapi/webhook`,
              headers: { "x-vapi-secret": process.env.VAPI_WEBHOOK_SECRET ?? "" },
            },
          }),
        },
      }),
    });

    if (!res.ok) throw new Error(`Vapi: call failed (${res.status}) ${await res.text()}`);
    const call = (await res.json()) as { id: string };
    return { providerCallId: call.id };
  },
};
