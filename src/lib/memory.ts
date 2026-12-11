import type { SupabaseClient } from "@supabase/supabase-js";
import { embed } from "@/lib/ai";
import type { Parent } from "@/lib/types";

type PastCall = {
  id: string;
  summary: string | null;
  cleaned_chapter: string | null;
  completed_at: string | null;
  follow_ups?: string[];
};

// Completed calls for a parent, newest first.
export async function getRecentCalls(admin: SupabaseClient, parentId: string, limit = 3): Promise<PastCall[]> {
  const { data, error } = await admin
    .from("calls")
    .select("id, summary, cleaned_chapter, completed_at, follow_ups")
    .eq("parent_id", parentId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

// Older calls most similar to `query` (pgvector cosine). Empty if embeddings aren't available.
export async function findRelevantCalls(
  admin: SupabaseClient,
  parentId: string,
  query: string,
  { count = 3, excludeIds = [] as string[] } = {},
): Promise<PastCall[]> {
  const embedding = await embed(query);
  if (!embedding) return [];
  const { data, error } = await admin.rpc("match_parent_calls", {
    p_parent_id: parentId,
    query_embedding: embedding,
    match_count: count,
    exclude_ids: excludeIds,
  });
  if (error) throw error;
  return data ?? [];
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0];
}

function dateLabel(iso: string | null) {
  return iso ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "an earlier call";
}

// The "Story Memory Brief" injected into the interviewer's prompt before each call.
export async function buildStoryMemoryBrief(admin: SupabaseClient, parent: Parent): Promise<string> {
  const recent = await getRecentCalls(admin, parent.id, 3);
  const topics = parent.starter_topics ?? [];

  // Search older calls using what we plan to talk about next.
  const nextThreads = recent[0]?.follow_ups?.length ? recent[0].follow_ups : topics;
  let relevant: PastCall[] = [];
  if (recent.length >= 3 && nextThreads.length) {
    try {
      relevant = await findRelevantCalls(admin, parent.id, nextThreads.join("\n"), {
        count: 3,
        excludeIds: recent.map((c) => c.id),
      });
    } catch (err) {
      console.error("Memory search failed; continuing with recent calls only", err);
    }
  }

  const lines: string[] = [`STORYTELLER: ${parent.name} (call them ${firstName(parent.name)})`];

  if (topics.length) {
    lines.push("", "TOPICS THE FAMILY WOULD LOVE TO HEAR ABOUT:", ...topics.map((t) => `- ${t}`));
  }

  if (!recent.length) {
    lines.push("", "This is your FIRST call together. Nothing has been covered yet.");
  } else {
    lines.push("", "ALREADY COVERED IN RECENT CALLS (don't re-ask these; build on them):");
    for (const c of recent) {
      if (c.summary) lines.push(`- ${dateLabel(c.completed_at)}: ${c.summary}`);
    }
    if (relevant.length) {
      lines.push("", "RELATED STORIES FROM EARLIER CALLS:");
      for (const c of relevant) {
        if (c.summary) lines.push(`- ${dateLabel(c.completed_at)}: ${c.summary}`);
      }
    }
  }

  // Follow-ups: threads from the last call, topped up with unexplored starter topics.
  const followUps = [...(recent[0]?.follow_ups ?? [])];
  for (const t of topics) {
    if (followUps.length >= 3) break;
    if (!followUps.includes(t)) followUps.push(`Ask about: ${t}`);
  }
  if (followUps.length) {
    lines.push("", "THREADS TO WEAVE IN NATURALLY THIS CALL (pick 2-3, don't force them):", ...followUps.slice(0, 3).map((f) => `- ${f}`));
  }

  return lines.join("\n");
}
