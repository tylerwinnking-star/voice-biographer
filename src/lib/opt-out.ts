// Spots a request not to be called (or recorded) again in what the person on the phone said. Only their own words are
// checked, never the biographer's. An opt-out can only be undone by support, so each phrase has to read as a request
// about these calls, not a word inside a story: "stop calling me" counts, "she said stop calling me sweetie" doesn't;
// "I quit" or "I'm not interested" on its own counts, "I quit my job in 1962" doesn't.
// END: the request ends the sentence (a trailing please/thanks/now is fine). WHOLE: the whole reply is just that.
const END = String.raw`(?:\s*,?\s*(?:please|thanks|thank you|now|ok|okay|anymore|any more|again))*\s*(?:[.!?,;]|$)`;
const WHOLE = (core: string) =>
  new RegExp(String.raw`^\W*(?:(?:no|nope|sorry|thanks|thank you|honestly|look|please)\W*)*` + core + String.raw`(?:\W*(?:please|thanks|thank you|bye|goodbye))*\W*$`);

const PATTERNS: RegExp[] = [
  // don't / do not / never / quit / stop calling me (here, this number…)
  new RegExp(String.raw`\b(?:please\s+)?(?:don'?t|do not|never|quit|stop)\s+(?:ever\s+)?(?:call|calling|ringing|phoning)\s+(?:me|here|this number|this house|us)(?:\s+(?:again|anymore|any more|back))?` + END),
  /\b(?:don'?t|do not|never)\s+(?:ever\s+)?call\s+(?:me|here|this number|us)\s+(?:again|anymore|any more)\b/,
  new RegExp(String.raw`\bstop\s+(?:calling|ringing|phoning|these calls|the calls)` + END),
  /\bno more (?:calls|phone calls|of these calls)\b/,
  // take / remove me off the list; remove my number; unsubscribe; do-not-call list
  /\b(?:take|remove|put|cross)\s+me\s+(?:off|from|out of)\s+(?:your|the|this)\s+(?:calling\s+|call\s+|phone\s+)?list\b/,
  new RegExp(String.raw`\btake\s+me\s+off` + END),
  WHOLE(String.raw`(?:please\s+)?remove\s+me`),
  /\bremove\s+(?:my|this)\s+(?:number|phone number)\b/,
  /\bunsubscribe\b/,
  /\bdo[\s-]not[\s-]call\s+list\b/,
  // not interested (as the whole reply, or "not interested in this / these calls")
  WHOLE(String.raw`(?:i'?m|i am|we'?re|we are)?\s*(?:just\s+|really\s+|really just\s+)?not\s+interested`),
  /\bnot\s+interested\s+in\s+(?:this|these calls|the calls|doing this|any of this|being recorded)\b/,
  // quit (as the whole reply, or wanting to quit / quitting these calls)
  WHOLE(String.raw`(?:i\s+)?quit`),
  /\b(?:i'?d like to|i want to|i wanna|let me|i'?m going to|i'?m gonna)\s+quit\s+(?:this|these calls|the calls|doing this)\b/,
  new RegExp(String.raw`\b(?:i'?d like to|i want to|i wanna|let me)\s+quit` + END),
  // don't want calls / to be recorded
  /\bi\s+(?:don'?t|do not)\s+want\s+(?:you\s+to\s+call|(?:any\s+more\s+|more\s+)?(?:of\s+)?these\s+calls|to\s+be\s+called|to\s+be\s+recorded|to\s+do\s+this(?:\s+anymore)?)\b/,
  /\b(?:don'?t|do not)\s+record\s+(?:me|this)\b/,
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
