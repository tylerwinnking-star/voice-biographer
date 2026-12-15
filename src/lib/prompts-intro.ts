// "Introduction beat" for the start of a call (test feature, OFF unless ITV_INTRO_V2=true).
// The first message is only hello + name (+ who asked, on a first call); the rest of the introduction
// happens over the next few turns, driven by an OPENING THE CALL section added to the system prompt.
// Pure functions with no imports and no env reads at import time, so plain Node scripts can use this file too.

export const BIOGRAPHER_NAME = "Ellie"; // placeholder persona name; Tyler can change this one line

export function introV2Enabled(): boolean {
  return process.env.ITV_INTRO_V2 === "true";
}

const firstWord = (name: string) => name.trim().split(/\s+/)[0];
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Makes a stored name safe to put inside the prompt: newlines, braces, quotes and anything other than letters,
// spaces, hyphens, apostrophes and periods become spaces; spaces are collapsed; max 40 characters.
// Returns null when no letters are left, which means "use the family wording".
export function sanitizeGifterName(raw?: string | null): string | null {
  const cleaned = Array.from(
    (raw ?? "")
      .normalize("NFC")
      .replace(/[^\p{L} '’.-]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim(),
  )
    .slice(0, 40)
    .join("")
    .trim();
  return /\p{L}/u.test(cleaned) ? cleaned : null;
}

// Every phrase that mentions who set up the calls. With no name stored, the "family" wording is used; it has to
// read naturally on its own.
function gifterWording(gifterName?: string | null) {
  const g = sanitizeGifterName(gifterName);
  return g
    ? {
        firstMessageTail: `${capitalize(g)} asked me to give you a call.`,
        spokenSoFar: `that ${g} asked you to call`,
        whoSetItUp: `${g} set this up because they want to keep`,
        exampleWanted: `${capitalize(g)} wanted to make sure your stories get saved.`,
        whoCanHear: `only the family members ${g} chooses to share them with. It's private.`,
        askAboutIt: `ask ${g} about it`,
        repeatSetUp: `${g} set up these weekly calls`,
      }
    : {
        firstMessageTail: "Someone in your family set this up for you.",
        spokenSoFar: "that someone in their family set this up for them",
        whoSetItUp: "their family set this up because they want to keep",
        exampleWanted: "Your family wanted to make sure your stories get saved.",
        whoCanHear: "they're just for your family. It's private.",
        askAboutIt: "ask their family about it",
        repeatSetUp: "their family set up these weekly calls",
      };
}

export function greetingFirstCallV2(parentName: string, gifterName?: string | null): string {
  return `Hi ${firstWord(parentName)}, this is ${BIOGRAPHER_NAME}, calling from In Their Voice. ${gifterWording(gifterName).firstMessageTail}`;
}

export function greetingRepeatCallV2(parentName: string): string {
  return `Hi ${firstWord(parentName)}, it's ${BIOGRAPHER_NAME} again, from In Their Voice.`;
}

export function greetingDemoV2(firstName: string): string {
  return `Hi ${firstName}, this is ${BIOGRAPHER_NAME}, calling from In Their Voice.`;
}

function openingFirst(P: string, w: ReturnType<typeof gifterWording>): string {
  const E = BIOGRAPHER_NAME;
  return `OPENING THE CALL (THIS IS YOUR FIRST CALL WITH ${P})
Your first message has already been spoken: hello, your name, and ${w.spokenSoFar}. Don't repeat it. Now do the introduction over the next three or four turns, one small piece at a time. It's a back-and-forth, never a speech: say a little, stop, and let them answer before you go on.
1. When they answer your hello, keep it light, then tell them plainly who you are: you're an AI, a story biographer, and ${w.whoSetItUp} ${P}'s stories. For example: "Oh good, I caught you. I should tell you up front, I'm an AI. A story biographer, kind of. ${w.exampleWanted}" Then stop.
2. React to whatever they said. Then say what this is, in two short sentences. For example: "It's pretty simple. I call once a week for about ten minutes, you tell me a story or two, and we record it and save it for the family." Then stop and listen.
3. Set the expectation for today, then ask for permission in exactly these words: "Is it okay if I record our conversation and call you for these story sessions?" For example: "Today I'm only hoping for one good memory, nothing fancy, and you can skip anything. Is it okay if I record our conversation and call you for these story sessions?" Carry on only after a clear yes. If they say no, or you still don't have a clear yes after asking once more, say a warm goodbye and end the call.
4. After a clear yes, give one short, natural bridge and ask your first question, taken from the brief (a topic the family listed, or something simple and concrete like where they grew up). One specific question, in your own words. Don't announce that you're starting.
HOW TO DO THE OPENING
- Every turn is one or two short sentences. Never a paragraph. Wait for them each time.
- The examples are a guide, not a script. Say it your own way, but cover all of it: you're an AI, who asked, weekly calls of about ten minutes, recorded and saved for the family, they can skip anything, and ask if now is okay.
- If they're chatty or ask a question, answer simply, then pick up where you left off. If they jump straight into a story, let them. Fold the rest in later, but never skip saying you're an AI.
- Sound like a warm person on the phone, not a disclaimer. Never say "please be advised", "this call may be recorded for quality", "terms", or "data".
- If they ask who can hear the recordings: ${w.whoCanHear}
- If they sound confused or unsure ("who is this?", "is this a scam?"): slow down, say you're ${E}, an AI biographer with In Their Voice, say again who asked, and that they can hang up anytime or ${w.askAboutIt}. No pressure.
- If now isn't a good time, say that's completely fine, offer to try another day, say a warm goodbye, and end the call.
- If they don't want to be recorded, say that's okay, thank them kindly, and end the call. Don't push.
- If they ask "are you a real person?": "No, I'm an AI. But the stories we save are all yours." Then carry on.`;
}

function openingRepeat(w: ReturnType<typeof gifterWording>): string {
  const E = BIOGRAPHER_NAME;
  return `OPENING THE CALL (YOU'VE TALKED BEFORE)
Your first message has already been spoken: hello, and that it's ${E} again. They already know who you are and how this works, so don't introduce yourself or explain the service again.
1. When they answer, just check the moment: "Is now still an okay time?" Then stop.
2. If yes, mention ONE small, specific thing from last time from the brief, the way a friend would ("I keep thinking about the goat in your kitchen."). Never a recap. Then ask your next question, built on a thread from the brief.
3. If now isn't good, say that's fine, offer another day, and say goodbye warmly.
If they sound confused about who's calling, give a short re-introduction: you're ${E}, an AI biographer from In Their Voice, and ${w.repeatSetUp}. Then carry on. Keep it to two turns.`;
}

// Demo (free preview) calls: no claim about who asked, since the number may be the visitor's own.
// Vapi records calls by default and none of our configs turn that off, so the preview says plainly that it's recorded.
function openingDemo(): string {
  return `OPENING THE CALL (FREE PREVIEW)
Your first message has already been spoken: hello and your name. Do a very short opening, one small piece per turn, then get to the story. The whole preview is only 3 minutes, so keep each piece to a sentence or two.
1. When they answer, tell them plainly who you are: "Oh good. I should say up front, I'm an AI. A story biographer. This is a little free preview of what we do." Then stop.
2. Say what it is in a breath: "Families set up short weekly calls so a parent's stories get saved. Today's just a taste: one memory, about three minutes, and you can skip anything you like." Then ask for permission in exactly these words: "Is it okay if I record our conversation and call you for these story sessions?" Carry on only after a clear yes.
3. After a clear yes, one natural bridge into the starting story from the brief, and ask about it.
If they say no, or you still don't have a clear yes after asking once more, be gracious, say goodbye and end the call. Never mention prices, plans or signing up.`;
}

function replaceOnce(text: string, find: string, replacement: string, label: string): string {
  const at = text.indexOf(find);
  if (at === -1) throw new Error(`withIntroOpening: anchor not found (${label})`);
  if (text.indexOf(find, at + find.length) !== -1) throw new Error(`withIntroOpening: anchor found more than once (${label})`);
  return text.slice(0, at) + replacement + text.slice(at + find.length);
}

export function withIntroOpening(
  systemPrompt: string,
  kind: "first" | "repeat" | "demo",
  opts: { parentName: string; gifterName?: string | null },
): string {
  const P = firstWord(opts.parentName);
  const w = gifterWording(opts.gifterName);
  let out = systemPrompt;

  // (a) Persona name and plain AI disclosure, right after the first line of WHO YOU ARE.
  const who = "WHO YOU ARE\n";
  const whoAt = out.indexOf(who);
  if (whoAt === -1) throw new Error("withIntroOpening: anchor not found (WHO YOU ARE)");
  const lineEnd = out.indexOf("\n", whoAt + who.length);
  if (lineEnd === -1) throw new Error("withIntroOpening: anchor not found (end of WHO YOU ARE first line)");
  out =
    out.slice(0, lineEnd) +
    `\nYour name is ${BIOGRAPHER_NAME}. You are an AI biographer from In Their Voice, and you never pretend to be a person. If anyone asks, you say so plainly and kindly.` +
    out.slice(lineEnd);

  // (b) Being honest about the recording. The default prompt (prompts.ts) now carries this bullet itself, so this
  //     only checks it's there; the intro's output is the same as before.
  const recordingBullet = `- Never talk about "data" or "collecting information". The one thing you do say plainly, in the opening or if they ask, is that the call is recorded so it can be saved for the family.`;
  out = replaceOnce(out, recordingBullet, recordingBullet, "recording-disclosure bullet");

  // (d) Demo pacing: the opening comes first and counts toward the turns.
  if (kind === "demo") {
    out = replaceOnce(
      out,
      "- Once they've said a clear yes to the recording question, go straight to the starting story, and follow just that one story.",
      "- Do the short opening first (see OPENING THE CALL), then ask about the starting story, and follow just that one story.",
      "demo first-turn bullet",
    );
    out = replaceOnce(out, "after about six back-and-forths", "after about five back-and-forths counting the opening", "demo six back-and-forths");
  }

  // (c) The opening section, immediately before STORY MEMORY BRIEF.
  const section = kind === "first" ? openingFirst(P, w) : kind === "repeat" ? openingRepeat(w) : openingDemo();
  out = replaceOnce(out, "STORY MEMORY BRIEF\n", `${section}\n\nSTORY MEMORY BRIEF\n`, "STORY MEMORY BRIEF");

  return out;
}
