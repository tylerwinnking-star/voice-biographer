import Anthropic from "@anthropic-ai/sdk";
import { isDryRun } from "@/lib/dry-run";

// Embeddings: OpenAI text-embedding-3-small (1536 dims, matches calls.embedding).
// Returns null when OPENAI_API_KEY isn't set so callers can skip memory search.
export async function embed(text: string): Promise<number[] | null> {
  if (isDryRun()) return null; // load-test dry run: no OpenAI call
  if (!process.env.OPENAI_API_KEY || !text.trim()) return null;
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text.slice(0, 24000) }),
  });
  if (!res.ok) throw new Error(`OpenAI embeddings failed: ${res.status} ${await res.text()}`);
  const json = (await res.json()) as { data: { embedding: number[] }[] };
  return json.data[0].embedding;
}

export type CallDigest = { summary: string; follow_ups: string[] };

// Summary + follow-up threads from a call transcript, via Claude.
// Returns null when ANTHROPIC_API_KEY isn't set.
export async function digestTranscript(parentName: string, transcript: string): Promise<CallDigest | null> {
  if (isDryRun()) return null; // load-test dry run: no Claude call
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();

  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "low",
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            follow_ups: { type: "array", items: { type: "string" } },
          },
          required: ["summary", "follow_ups"],
          additionalProperties: false,
        },
      },
    },
    system:
      "You help a family biographer remember what a storyteller has shared across weekly phone calls. " +
      "Write in plain, warm language. Keep names, places, dates, and specific details exactly as told. " +
      "Never invent details that are not in the transcript.",
    messages: [
      {
        role: "user",
        content:
          `Here is the transcript of this week's call with ${parentName}.\n\n<transcript>\n${transcript}\n</transcript>\n\n` +
          "Return:\n" +
          "- summary: 3-6 sentences covering the stories told, with the specific people, places, and time periods mentioned.\n" +
          `- follow_ups: 2-3 specific threads worth gently picking up next call, each phrased as a short note to the interviewer (e.g. "She mentioned her brother Walt joined the Navy in 1962, but didn't say what happened after").`,
      },
    ],
  });

  if (response.stop_reason === "refusal") return null;
  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") return null;
  const parsed = JSON.parse(text.text) as CallDigest;
  return { summary: parsed.summary, follow_ups: parsed.follow_ups.slice(0, 3) };
}
