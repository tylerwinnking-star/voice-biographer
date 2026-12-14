// Push a Vapi assistant config from the repo to Vapi, so the dashboard matches what the app sends on every call.
//
//   node --env-file=.env.local scripts/sync-vapi-assistant.mjs [options]
//
// Options:
//   --config <file>        Settings file (default: src/lib/voice/vapi-assistant.json, the one the site uses)
//   --assistant-id <id>    Assistant to update (default: VAPI_ASSISTANT_ID)
//   --create               Create a new assistant from the config instead of updating one; prints its ID
//   --demo                 Use the homepage preview-call prompt + greeting and the 3-minute cap
//   --max-seconds <n>      Override the max call length (default: 600, or 180 with --demo)
//   --dry-run              Print what would be sent, change nothing
//
// Calls placed by the app always send their own prompt, greeting and length; the stored prompt only applies to
// test calls started from the Vapi dashboard.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const configPath = resolve(option("--config") ?? new URL("../src/lib/voice/vapi-assistant.json", import.meta.url).pathname);
const config = JSON.parse(readFileSync(configPath, "utf8"));
const key = process.env.VAPI_API_KEY;
const id = option("--assistant-id") ?? process.env.VAPI_ASSISTANT_ID;
if (!key) throw new Error("Set VAPI_API_KEY (run with --env-file=.env.local)");
if (!flag("--create") && !id) throw new Error("Set VAPI_ASSISTANT_ID or pass --assistant-id");

const demo = flag("--demo");
let systemPrompt =
  "You're a warm, curious family story biographer on a phone call. Keep every turn to one or two short, casual spoken sentences and ask one specific question at a time.";
let firstMessage;
if (demo) {
  const prompts = await import(new URL("../src/lib/prompts.ts", import.meta.url).href);
  systemPrompt = prompts.demoSystemPrompt("the person on the line (ask their first name if you need it)", "Their very first car");
  firstMessage =
    "Hi! This is a quick preview call from In Their Voice. I'm a story biographer, and I'd love to hear one of your stories for just a few minutes. Is now an okay time?";
}

const body = {
  ...config,
  model: { ...config.model, messages: [{ role: "system", content: systemPrompt }] },
  ...(firstMessage && { firstMessage }),
  maxDurationSeconds: Number(option("--max-seconds") ?? (demo ? 180 : 600)),
};

const api = (path, init = {}) =>
  fetch(`https://api.vapi.ai${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers },
  });

if (flag("--dry-run")) {
  console.log(JSON.stringify({ target: flag("--create") ? "new assistant" : id, body }, null, 2));
  process.exit(0);
}

const res = flag("--create")
  ? await api("/assistant", { method: "POST", body: JSON.stringify(body) })
  : await api(`/assistant/${id}`, { method: "PATCH", body: JSON.stringify(body) });
const out = await res.json();
if (!res.ok) {
  console.error(`Vapi rejected the request (${res.status}):`, JSON.stringify(out, null, 2));
  process.exit(1);
}

const summary = {
  id: out.id,
  name: out.name,
  model: `${out.model?.provider} ${out.model?.model}`,
  voice: out.voice,
  transcriber: out.transcriber && `${out.transcriber.provider} ${out.transcriber.model ?? ""}`.trim(),
  firstMessage: out.firstMessage,
  maxDurationSeconds: out.maxDurationSeconds,
  backgroundSound: out.backgroundSound,
};
console.log(`${flag("--create") ? "Created" : "Updated"} assistant:`, JSON.stringify(summary, null, 2));
