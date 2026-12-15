// Spots a clear request not to be called (or recorded) again in what the person on the phone said.
// Only their own words are checked, never the biographer's. Deliberately narrow phrases, to avoid pausing someone
// for quoting a story ("my mother always said don't call me after nine"). A false match only pauses calls: the family
// sees "Asked not to be called" on the dashboard and can resume after checking with them.

const PATTERNS: RegExp[] = [
  /\b(?:please\s+)?(?:don'?t|do not|never)\s+(?:ever\s+)?call\s+(?:me|here|this number)\s+(?:again|anymore|any more)\b/,
  // "Stop calling me." counts; "she said stop calling me sweetie" doesn't (the request has to end the sentence).
  /\bstop\s+calling\s+(?:me|here|this number)(?:\s+(?:please|now|anymore|any more|again))?\s*(?:[.!,;]|$)/,
  /\b(?:take|remove|put)\s+me\s+(?:off|from)\s+(?:your|the|this)\s+(?:calling\s+|call\s+)?list\b/,
  /\bi\s+(?:don'?t|do not)\s+want\s+(?:you\s+to\s+call|(?:any\s+more\s+|more\s+)?(?:of\s+)?these\s+calls|to\s+be\s+called|to\s+be\s+recorded)\b/,
  /\b(?:don'?t|do not)\s+record\s+me\b/,
];

type Message = { role?: string; message?: string; content?: string };

// The storyteller's lines, from Vapi's message list, or from the "User: …" lines of the plain transcript.
export function storytellerLines(messages: Message[] | undefined, transcript: string | undefined): string[] {
  const fromMessages = (messages ?? [])
    .filter((m) => m.role === "user")
    .map((m) => m.message ?? m.content ?? "")
    .filter(Boolean);
  if (fromMessages.length) return fromMessages;
  return (transcript ?? "")
    .split("\n")
    .filter((l) => /^\s*user\s*:/i.test(l))
    .map((l) => l.replace(/^\s*user\s*:\s*/i, ""));
}

export function askedToStop(lines: string[]): boolean {
  return lines.some((line) => {
    const text = line.toLowerCase().replace(/[’‘]/g, "'");
    return PATTERNS.some((p) => p.test(text));
  });
}
