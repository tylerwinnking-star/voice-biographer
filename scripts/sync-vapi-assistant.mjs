// Push src/lib/voice/vapi-assistant.json (voice, turn-taking, denoising) and the base interviewer prompt
// to the live Vapi assistant. Every call also sends these as overrides; this keeps the dashboard in sync.
//
// Usage: node --env-file=.env.local scripts/sync-vapi-assistant.mjs [--dry-run]
import { readFileSync } from "node:fs";

const config = JSON.parse(
  readFileSync(
    new URL("../src/lib/voice/vapi-assistant.json", import.meta.url),
    "utf8",
  ),
);
const { VAPI_API_KEY: key, VAPI_ASSISTANT_ID: id } = process.env;
if (!key || !id)
  throw new Error(
    "Set VAPI_API_KEY and VAPI_ASSISTANT_ID (run with --env-file=.env.local)",
  );

const api = (path, init = {}) =>
  fetch(`https://api.vapi.ai${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

const current = await (await api(`/assistant/${id}`)).json();
const body = {
  ...config,
  // The app replaces this prompt on every call; this one only applies to test calls started from the Vapi dashboard.
  model: {
    ...config.model,
    messages: [
      {
        role: "system",
        content:
          "You're a warm, curious family story biographer on a phone call. Keep every turn to one or two short, casual spoken sentences and ask one specific question at a time.",
      },
    ],
  },
  maxDurationSeconds: 600,
};

if (process.argv.includes("--dry-run")) {
  console.log(
    JSON.stringify(
      { before: { name: current.name, voice: current.voice }, after: body },
      null,
      2,
    ),
  );
  process.exit(0);
}

const res = await api(`/assistant/${id}`, {
  method: "PATCH",
  body: JSON.stringify(body),
});
const out = await res.json();
if (!res.ok) {
  console.error(
    `Vapi rejected the update (${res.status}):`,
    JSON.stringify(out, null, 2),
  );
  process.exit(1);
}
const pick = ({
  name,
  model,
  voice,
  startSpeakingPlan,
  stopSpeakingPlan,
  backgroundSpeechDenoisingPlan,
  backgroundSound,
  maxDurationSeconds,
}) => ({
  name,
  model: { provider: model?.provider, model: model?.model },
  voice,
  startSpeakingPlan,
  stopSpeakingPlan,
  backgroundSpeechDenoisingPlan,
  backgroundSound,
  maxDurationSeconds,
});
console.log("Updated assistant:", JSON.stringify(pick(out), null, 2));
