// Regenerate the homepage "Sample" call (public/media/sample-call.mp3) as an acted, film-style phone call,
// plus the transcript timings the player reads (src/components/sample-call-segments.json).
//
//   node --env-file=.env.local scripts/generate-sample-call.mjs
//
// Voice engine, picked from whichever key is set:
//   ELEVENLABS_API_KEY → ElevenLabs eleven_v3 with audio tags ([chuckles], [sighs]...).
//     Optional: ELEVENLABS_BIO_VOICE_ID, ELEVENLABS_PARENT_VOICE_ID (defaults: Jessica "Playful, Bright, Warm" for the biographer, Roger "Laid-Back, Casual" for the parent).
//   OPENAI_API_KEY     → OpenAI gpt-4o-mini-tts with per-line acting instructions (voices: marin, cedar).
// Needs ffmpeg on PATH.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT_MP3 = join(ROOT, "public/media/sample-call.mp3");
const OUT_SEGMENTS = join(ROOT, "src/components/sample-call-segments.json");
const work = mkdtempSync(join(tmpdir(), "sample-call-"));

const BIO_DIRECTION =
  "A woman in her late 30s on a relaxed phone call with a friend's dad. Warm, low-key, genuinely curious, smiling. " +
  "Natural breath, casual and a little unpolished, like indie-film dialogue. Never announcer-like or salesy.";
const PARENT_DIRECTION =
  "A man in his mid-70s telling a favorite story on the phone. Slightly gravelly, warm, unhurried, a bit wistful. " +
  "Natural hesitations, a soft chuckle where it fits, the pace of someone remembering as he talks.";

// gap: seconds after the previous line ends (negative = overlap). openaiText/elevenText: what each engine is fed.
const LINES = [
  {
    who: "Biographer",
    gap: 0.35,
    phone: false,
    text: "So, uh, last week you mentioned your very first car. What was it?",
    openaiText:
      "So, uh, last week you mentioned your very first car. What was it?",
    elevenText:
      "So, uh... last week you mentioned your very first car. What was it?",
    acting: "Easy, conversational, picking up a thread from last week.",
  },
  {
    who: "Walter",
    gap: 0.45,
    phone: true,
    text: "Oh, the red Chevy. 1968. Four hundred dollars… every penny of it from bagging groceries that spring.",
    openaiText:
      "Oh... the red Chevy. Nineteen sixty-eight. Four hundred dollars... every penny of it from bagging groceries that spring.",
    elevenText:
      "[warmly] Oh... the red Chevy. Nineteen sixty-eight. Four hundred dollars... [chuckles] every penny of it from bagging groceries that spring.",
    acting:
      "Lights up at the memory. Slow down on 'four hundred dollars', proud, with a little chuckle.",
  },
  {
    who: "Biographer",
    gap: -0.15,
    phone: false,
    text: "Four hundred bucks! Where’d you drive it first?",
    openaiText: "Four hundred bucks! Where'd you drive it first?",
    elevenText: "[impressed] Four hundred bucks! Where'd you drive it first?",
    acting: "Jumps in right as he finishes, impressed and amused.",
  },
  {
    who: "Walter",
    gap: 0.4,
    phone: true,
    text: "Straight to my mother’s house. I honked that horn until she came out on the porch… and she laughed so hard, she had to sit down on the steps.",
    openaiText:
      "Straight to my mother's house. I honked that horn until she came out on the porch... and she laughed so hard, she had to sit down on the steps.",
    elevenText:
      "Straight to my mother's house. I honked that horn until she came out on the porch... [laughs softly] and she laughed so hard, she had to sit down on the steps.",
    acting: "Grinning through it; a soft laugh building toward the end.",
  },
  {
    who: "Biographer",
    gap: -0.3,
    phone: false,
    text: "(laughs) What’d she say?",
    openaiText: "Ha! What'd she say?",
    elevenText: "[laughs] What'd she say?",
    acting:
      "A real, short laugh that starts as he's finishing, then genuinely curious.",
  },
  {
    who: "Walter",
    gap: 0.55,
    phone: true,
    text: "She said, “Well, Walter… I guess you’re a grown man now.”",
    openaiText: "She said... well, Walter... I guess you're a grown man now.",
    elevenText:
      "[pauses, tender] She said... 'Well, Walter...' [softly] 'I guess you're a grown man now.'",
    acting:
      "Quieter and tender, a small catch in the voice, slowing down on the last words.",
  },
];

const ff = (args) =>
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const duration = (file) =>
  Number(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "csv=p=0",
      file,
    ]).toString(),
  );

async function openaiLine(line) {
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini-tts",
      voice: line.phone ? "cedar" : "marin",
      input: line.openaiText,
      instructions: `${line.phone ? PARENT_DIRECTION : BIO_DIRECTION} This line: ${line.acting}`,
      response_format: "wav",
    }),
  });
  if (!res.ok) throw new Error(`OpenAI TTS ${res.status}: ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function elevenLine(line) {
  const voice = line.phone
    ? process.env.ELEVENLABS_PARENT_VOICE_ID || "CwhRBWXzGAHq8TQ4Fs17"
    : process.env.ELEVENLABS_BIO_VOICE_ID || "cgSgspJ2msm6clMCkdW9";
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      // eleven_v3 stability: 0 = Creative (most expressive), 0.5 = Natural, 1 = Robust.
      body: JSON.stringify({
        text: line.elevenText,
        model_id: "eleven_v3",
        voice_settings: { stability: 0.5 },
      }),
    },
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

const engine = process.env.ELEVENLABS_API_KEY
  ? "elevenlabs"
  : process.env.OPENAI_API_KEY
    ? "openai"
    : null;
if (!engine) {
  console.error(
    "Add ELEVENLABS_API_KEY or OPENAI_API_KEY to .env.local, then run with --env-file=.env.local",
  );
  process.exit(1);
}
console.log(
  `Engine: ${engine === "elevenlabs" ? "ElevenLabs eleven_v3" : "OpenAI gpt-4o-mini-tts"}`,
);

// 1. Render and clean up each line (trim silence; phone EQ + light compression on Walter).
const trim =
  "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse," +
  "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse";
const bioChain = `${trim},highpass=f=80,lowpass=f=9000,acompressor=threshold=-20dB:ratio=2:attack=10:release=150`;
const phoneChain =
  `${trim},highpass=f=300,lowpass=f=3400,equalizer=f=1500:t=q:w=1:g=3,` +
  "acompressor=threshold=-24dB:ratio=3.5:attack=4:release=90,volume=1.2";

const files = [];
for (const [i, line] of LINES.entries()) {
  const raw = join(work, `raw${i}`);
  writeFileSync(
    raw,
    engine === "openai" ? await openaiLine(line) : await elevenLine(line),
  );
  const out = join(work, `line${i}.wav`);
  ff([
    "-i",
    raw,
    "-af",
    line.phone ? phoneChain : bioChain,
    "-ar",
    "44100",
    "-ac",
    "1",
    out,
  ]);
  files.push(out);
  console.log(`  line ${i + 1}/${LINES.length}: ${duration(out).toFixed(2)}s`);
}

// 2. Lay the lines on a timeline (negative gaps overlap), over faint room tone, and master.
let t = 0;
const starts = LINES.map((line, i) => {
  const start = Math.max(0, t + line.gap);
  t = start + duration(files[i]);
  return start;
});
const total = t + 0.8;
const inputs = files.flatMap((f) => ["-i", f]);
const delays = files
  .map((_, i) => `[${i}]adelay=${Math.round(starts[i] * 1000)}:all=1[d${i}]`)
  .join(";");
const mix = files.map((_, i) => `[d${i}]`).join("");
ff([
  ...inputs,
  "-filter_complex",
  `${delays};anoisesrc=color=brown:amplitude=0.006:sample_rate=44100:duration=${total},highpass=f=60,lowpass=f=2500[room];` +
    `${mix}[room]amix=inputs=${files.length + 1}:normalize=0:duration=longest,atrim=0:${total},` +
    `loudnorm=I=-18:TP=-2:LRA=9,afade=t=in:d=0.1,afade=t=out:st=${(total - 0.4).toFixed(2)}:d=0.4`,
  "-ar",
  "44100",
  "-ac",
  "1",
  "-c:a",
  "libmp3lame",
  "-b:a",
  "128k",
  OUT_MP3,
]);

writeFileSync(
  OUT_SEGMENTS,
  JSON.stringify(
    {
      engine:
        engine === "elevenlabs"
          ? "ElevenLabs eleven_v3"
          : "OpenAI gpt-4o-mini-tts",
      duration: Number(total.toFixed(1)),
      segments: LINES.map((line, i) => ({
        start: Number(starts[i].toFixed(1)),
        who: line.who,
        text: line.text,
      })),
    },
    null,
    2,
  ) + "\n",
);
console.log(`Wrote ${OUT_MP3} (${total.toFixed(1)}s) and ${OUT_SEGMENTS}`);
