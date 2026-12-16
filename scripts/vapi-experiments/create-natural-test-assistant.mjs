// Create ONE Vapi test assistant, "ITV Test - Natural casual", to try a more relaxed, human-sounding interviewer with
// Talk in the Vapi dashboard. Copies every setting from the ElevenLabs test assistant (f701c206, read with GET only)
// and changes only: name, first message, system prompt, max length, a slightly slower and looser voice, and a longer
// pause before it starts speaking.
//
//   node --env-file=.env.local scripts/vapi-experiments/create-natural-test-assistant.mjs --dry-run
//   node --env-file=.env.local scripts/vapi-experiments/create-natural-test-assistant.mjs
//
// Never touches the live assistant (aecc15c1) or f701c206. Keys come only from the environment and are never printed.
import { consentGreeting, interviewerSystemPrompt, withConsentOpening, withDefaultOpening } from "../../src/lib/prompts.ts";
import { withNaturalStyle } from "../../src/lib/prompts-natural.ts";

const SOURCE_ID = "f701c206-03af-4c29-8166-e045220e86ea";
const LIVE_ID = "aecc15c1-208d-4c02-8926-5137f3d0e15e";
const dryRun = process.argv.includes("--dry-run");
const key = process.env.VAPI_API_KEY;
const webhookSecret = process.env.VAPI_WEBHOOK_SECRET;
if (!key) throw new Error("Set VAPI_API_KEY (run with --env-file=.env.local)");
if (!webhookSecret) throw new Error("Set VAPI_WEBHOOK_SECRET (run with --env-file=.env.local)");

// Same sample brief as create-intro-test-assistant.mjs.
const sampleBrief =
  "STORYTELLER: Margaret (call them Margaret)\n\nTOPICS THE FAMILY WOULD LOVE TO HEAR ABOUT:\n- Growing up on the farm\n- How she met Harold\n\nThis is your FIRST call together. Nothing has been covered yet.\n\nTHREADS TO WEAVE IN NATURALLY THIS CALL (pick 2-3, don't force them):\n- Ask about: Growing up on the farm\n- Ask about: How she met Harold";
const NAME = "ITV Test - Natural casual"; // Vapi caps names at 40 characters

// Exactly what the app sends on a first call today (src/lib/calls.ts, default path, no consent on file yet): the AI and
// recording disclosure plus the consent question, and the consent and default-opening prompt sections. Then the new
// SOUNDING UNFORCED section.
const FIRST_MESSAGE = consentGreeting("Margaret", true);
const APP_PROMPT = withConsentOpening(withDefaultOpening(interviewerSystemPrompt(sampleBrief)));
const SYSTEM_PROMPT = withNaturalStyle(APP_PROMPT);

const VOICE = { speed: 0.95, stability: 0.35, style: 0.4 };
const WAIT_SECONDS = 1.0;

// 1. Read the source assistant (GET only).
const src = await fetch(`https://api.vapi.ai/assistant/${SOURCE_ID}`, { headers: { Authorization: `Bearer ${key}` } });
if (!src.ok) throw new Error(`GET ${SOURCE_ID} failed: ${src.status}`);
const source = await src.json();

// 2. Build the create body: drop read-only fields, keep everything else, then set only our fields.
const READ_ONLY = ["id", "orgId", "createdAt", "updatedAt", "latestVersion", "isServerUrlSecretSet"];
const body = structuredClone(source);
for (const k of READ_ONLY) delete body[k];
body.name = NAME;
body.firstMessage = FIRST_MESSAGE;
body.model = { ...body.model, messages: [{ role: "system", content: SYSTEM_PROMPT }] };
body.maxDurationSeconds = 600;
body.voice = { ...body.voice, ...VOICE };
body.startSpeakingPlan = { ...body.startSpeakingPlan, waitSeconds: WAIT_SECONDS };
body.server = { ...body.server, headers: { ...(body.server?.headers ?? {}), "x-vapi-secret": webhookSecret } };

// 3. Print a summary (secrets masked), then assert before sending anything.
const masked = JSON.parse(JSON.stringify(body).split(webhookSecret).join("<REDACTED>"));
console.log(
  JSON.stringify(
    {
      name: masked.name,
      firstMessage: masked.firstMessage,
      voice: masked.voice,
      startSpeakingPlan: masked.startSpeakingPlan,
      stopSpeakingPlan: masked.stopSpeakingPlan,
      transcriber: masked.transcriber,
      model: { provider: masked.model?.provider, model: masked.model?.model, temperature: masked.model?.temperature },
      maxDurationSeconds: masked.maxDurationSeconds,
      server: masked.server,
      promptCharacters: SYSTEM_PROMPT.length,
    },
    null,
    2,
  ),
);
const checks = {
  'no "id"': !("id" in body),
  "name correct": body.name === NAME,
  "firstMessage is the app's first-call consent greeting": body.firstMessage === consentGreeting("Margaret", true),
  'firstMessage says "I\'m an AI"': body.firstMessage.includes("I'm an AI"),
  "firstMessage asks to record": body.firstMessage.includes("Is it okay if I record our conversation"),
  "prompt keeps the app's prompt word for word": SYSTEM_PROMPT.replace(/SOUNDING UNFORCED\n[\s\S]*?\n\n(?=STORY MEMORY BRIEF)/, "") === APP_PROMPT,
  "prompt has SOUNDING UNFORCED": SYSTEM_PROMPT.includes("SOUNDING UNFORCED"),
  "prompt keeps the NEVER rules": SYSTEM_PROMPT.includes("Never recap, summarize, or paraphrase") && SYSTEM_PROMPT.includes('Never say "That sounds wonderful"'),
  "prompt keeps one or two sentences, one question": SYSTEM_PROMPT.includes("One or two short spoken sentences per turn") && SYSTEM_PROMPT.includes("One question at a time"),
  "prompt keeps the consent section": SYSTEM_PROMPT.includes("ASKING PERMISSION FIRST (THIS CALL)"),
  "voice is still the ElevenLabs Jessica flash voice": body.voice?.provider === "11labs" && body.voice?.voiceId === "cgSgspJ2msm6clMCkdW9" && body.voice?.model === "eleven_flash_v2_5",
  "voice speed 0.95, stability 0.35, style 0.4": body.voice.speed === 0.95 && body.voice.stability === 0.35 && body.voice.style === 0.4,
  "waitSeconds 1.0, smart endpointing kept": body.startSpeakingPlan?.waitSeconds === 1 && !!body.startSpeakingPlan?.smartEndpointingPlan,
  "stopSpeakingPlan numWords 0": body.stopSpeakingPlan?.numWords === 0,
  "nothing references the live assistant": !JSON.stringify(body).includes(LIVE_ID.slice(0, 8)),
  "maxDurationSeconds 600": body.maxDurationSeconds === 600,
};
let ok = true;
for (const [name, pass] of Object.entries(checks)) {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}`);
  ok &&= pass;
}
if (!ok) {
  console.log("Assertions failed: nothing sent.");
  process.exit(1);
}
if (dryRun) {
  console.log("--dry-run: nothing sent.");
  process.exit(0);
}

// 4. The one write: create the assistant. No retries.
const res = await fetch("https://api.vapi.ai/assistant", {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const text = await res.text();
console.log(`POST /assistant -> ${res.status}`);
if (!res.ok) {
  console.log("Vapi rejected the request:", text.split(webhookSecret).join("<REDACTED>"));
  process.exit(1);
}
const created = JSON.parse(text);
console.log(`Created assistant ${created.id} "${created.name}"`);
console.log(JSON.stringify({ voice: created.voice, startSpeakingPlan: created.startSpeakingPlan, stopSpeakingPlan: created.stopSpeakingPlan }, null, 2));
