// Create ONE Vapi test assistant that plays the "intro beat" first weekly call (persona Ellie, gifter Tyler),
// so it can be tried with Talk in the Vapi dashboard. Copies every setting from the ElevenLabs test assistant
// (f701c206, read with GET only) and changes only the name, first message, system prompt and max length.
//
//   node --env-file=.env.local scripts/vapi-experiments/create-intro-test-assistant.mjs --dry-run
//   node --env-file=.env.local scripts/vapi-experiments/create-intro-test-assistant.mjs
//
// Never touches the live assistant (aecc15c1) or f701c206. Keys come only from the environment and are never printed.
import { interviewerSystemPrompt } from "../../src/lib/prompts.ts";
import { greetingFirstCallV2, withIntroOpening } from "../../src/lib/prompts-intro.ts";

const SOURCE_ID = "f701c206-03af-4c29-8166-e045220e86ea";
const LIVE_ID = "aecc15c1-208d-4c02-8926-5137f3d0e15e";
const dryRun = process.argv.includes("--dry-run");
const key = process.env.VAPI_API_KEY;
const webhookSecret = process.env.VAPI_WEBHOOK_SECRET;
if (!key) throw new Error("Set VAPI_API_KEY (run with --env-file=.env.local)");
if (!webhookSecret) throw new Error("Set VAPI_WEBHOOK_SECRET (run with --env-file=.env.local)");

const sampleBrief =
  "STORYTELLER: Margaret (call them Margaret)\n\nTOPICS THE FAMILY WOULD LOVE TO HEAR ABOUT:\n- Growing up on the farm\n- How she met Harold\n\nThis is your FIRST call together. Nothing has been covered yet.\n\nTHREADS TO WEAVE IN NATURALLY THIS CALL (pick 2-3, don't force them):\n- Ask about: Growing up on the farm\n- Ask about: How she met Harold";
const NAME = "ITV Demo - Intro beat (first call)"; // Vapi caps names at 40 characters
const FIRST_MESSAGE = greetingFirstCallV2("Margaret", "Tyler");
const SYSTEM_PROMPT = withIntroOpening(interviewerSystemPrompt(sampleBrief), "first", { parentName: "Margaret", gifterName: "Tyler" });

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
body.server = { ...body.server, headers: { ...(body.server?.headers ?? {}), "x-vapi-secret": webhookSecret } };

// 3. Print the body with secrets masked, then assert before sending anything.
const masked = JSON.parse(JSON.stringify(body).split(webhookSecret).join("<REDACTED>"));
console.log(JSON.stringify(masked, null, 2));
const checks = {
  'no "id"': !("id" in body),
  "name correct": body.name === NAME,
  "firstMessage correct": body.firstMessage === "Hi Margaret, this is Ellie, calling from In Their Voice. Tyler asked me to give you a call.",
  "prompt has OPENING (first call, Margaret)": SYSTEM_PROMPT.includes("OPENING THE CALL (THIS IS YOUR FIRST CALL WITH Margaret)"),
  'prompt has "Tyler"': SYSTEM_PROMPT.includes("Tyler"),
  'prompt lacks "Never mention recording"': !SYSTEM_PROMPT.includes("Never mention recording"),
  'prompt has "Your name is Ellie"': SYSTEM_PROMPT.includes("Your name is Ellie"),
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
