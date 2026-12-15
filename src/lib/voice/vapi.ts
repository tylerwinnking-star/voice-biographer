import { REGULAR_CALL_MAX_SECONDS, type VoiceProvider } from "./index";
// Voice, turn-taking and noise settings live in one file shared with scripts/sync-vapi-assistant.mjs,
// so every call and the saved Vapi assistant stay identical.
import assistantConfig from "./vapi-assistant.json";

// Everything except the display name and model is sent as-is; the model gets this call's system prompt added.
const { name: assistantName, model: modelConfig, ...callSettings } = assistantConfig;
void assistantName;

const VAPI_API = "https://api.vapi.ai";

// Per call only (consent calls and previews): Vapi's post-call analysis reads the transcript and answers one question.
// The webhook (src/app/api/vapi/webhook) turns "yes" into stored consent, "no" into an opt-out, and treats anything
// else as unclear (calls pause until the family checks in).
const CONSENT_ANALYSIS_PLAN = {
  structuredDataPlan: {
    enabled: true,
    schema: {
      type: "object",
      properties: {
        storyteller_consent: {
          type: "string",
          enum: ["yes", "no", "unclear"],
          description:
            "Near the start of the call the assistant asked the person (the user, not the assistant) whether it's okay to record the conversation and call them for story sessions. 'yes' only if the person clearly agreed. 'no' if they declined, said they don't want to be recorded or called, or asked to stop. 'unclear' if they never clearly answered, the call ended first, or it went to voicemail.",
        },
      },
      required: ["storyteller_consent"],
    },
  },
};

function headers() {
  return { Authorization: `Bearer ${process.env.VAPI_API_KEY}`, "Content-Type": "application/json" };
}

export const vapiProvider: VoiceProvider = {
  name: "vapi",

  async startCall({ callId, phoneNumber, customerName, systemPrompt, firstMessage, maxDurationSeconds, metadata, captureConsent }) {
    const assistantId = process.env.VAPI_ASSISTANT_ID;
    const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID;
    if (!process.env.VAPI_API_KEY || !assistantId || !phoneNumberId) {
      throw new Error("Vapi is not configured: set VAPI_API_KEY, VAPI_ASSISTANT_ID, VAPI_PHONE_NUMBER_ID");
    }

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
          // Speech-to-speech model from vapi-assistant.json; nothing is inherited from the dashboard.
          // endCall lets the biographer hang up itself, e.g. when someone asks not to be called (per call only;
          // the saved Vapi assistant is not changed).
          model: { ...modelConfig, messages: [{ role: "system", content: systemPrompt }], tools: [{ type: "endCall" }] },
          // 600s for regular calls; 180s for free homepage preview calls (see DEMO_CALL_MAX_SECONDS).
          maxDurationSeconds: maxDurationSeconds ?? REGULAR_CALL_MAX_SECONDS,
          metadata: { ...metadata, callId },
          ...(captureConsent && { analysisPlan: CONSENT_ANALYSIS_PLAN }),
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
