// Homepage "Sample" call: one ElevenLabs eleven_v3 dialogue, produced like a real recorded phone call.
// Script and direction: scripts/sample-call-script.md; the lines themselves are read from a JSON file:
//   { "narrator": "Ray", "lines": [ { "who": "Biographer" | <narrator>, "text": "...",
//       "overlap": <s this line starts BEFORE the previous one ends>, "pauseBefore": <s of real silence before it> } ] }
//
//   node --env-file=.env.local scripts/generate-sample-call.mjs --seed 11 --label a
//        [--script scripts/sample-call-test/script.json] [--out /tmp/itv-sample-takes]
//        [--narrator <voiceId>] [--interviewer <voiceId>] [--stability 0.5]
//   node scripts/generate-sample-call.mjs --install <takeDir>   # copy a take to the site (backs up the old one)
//
// Generating never touches the site; only --install does.
// Pipeline:
//   1. POST /v1/text-to-dialogue/with-timestamps (eleven_v3): both speakers in ONE generation, natural turn-taking.
//   2. Cut each line out using the returned character timings; re-time the turns: natural gaps clamped to
//      120–700 ms, plus scripted overlaps (a cut-in, a backchannel, a laugh over a laugh) and scripted
//      pauseBefore silences (exact length, room tone underneath).
//   3. Narrator = cell phone (300–3400 Hz band, compression, light saturation, ~3 dB quieter).
//      Interviewer = fuller and closer (recording on her end) with a faint small-room reverb.
//   4. Constant room tone / line hiss (-57 dBFS RMS) under everything; no fades to digital silence.
//   5. Two-pass loudnorm to -16 LUFS, limiter below -1 dBTP, MP3 44.1 kHz mono 128 kbps (what the player loads).
// Writes <take>/sample-call.mp3, <take>/segments.json (player timings) and <take>/report.json.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);

const SCRIPT = JSON.parse(readFileSync(resolve(opt("--script", join(ROOT, "scripts/sample-call-test/script.json"))), "utf8"));
const NARRATOR = SCRIPT.narrator; // speaker key for the parent; the other speaker is always "Biographer"
const LINES = SCRIPT.lines;
for (const l of LINES) if (l.who !== NARRATOR && l.who !== "Biographer") throw new Error(`Unknown speaker "${l.who}"`);

// Chosen from the ElevenLabs Voice Library (see sample-call-script.md).
const VOICES = {
  [NARRATOR]: opt("--narrator", "JC5CBXLZbkEMt52L9Raa"), // "Mark - Senior American male": warm, conversational, older
  Biographer: opt("--interviewer", "cgSgspJ2msm6clMCkdW9"), // Jessica: warm, late 30s
};
const MIN_GAP = 0.12;
const MAX_GAP = 0.7;
const LEAD_IN = 0.6;
const TAIL = 1.0;
const SR = 44100;

const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
// ffmpeg's analysis filters (loudnorm, astats) report on stderr.
const ffStderr = (a) => execFileSync("sh", ["-c", 'ffmpeg -hide_banner -nostats "$@" -f null - 2>&1', "sh", ...a], { encoding: "utf8" });
const duration = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const display = (t) =>
  t.replace(/\[[^\]]+\]\s*/g, "").replace(/"([^"]*)"/g, "“$1”").replace(/'/g, "’").replace(/\s+/g, " ").trim();

// ---------- install a finished take into the site ----------
if (args.includes("--install")) {
  const take = resolve(opt("--install"));
  const mp3 = join(ROOT, "public/media/sample-call.mp3");
  const seg = join(ROOT, "src/components/sample-call-segments.json");
  const backups = join(ROOT, "scripts/sample-call-backups");
  mkdirSync(backups, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 10);
  // Never overwrite an earlier backup: add -2, -3, ... when the name is taken.
  let n = 1;
  const name = (base, ext) => `${base}${n > 1 ? `-${n}` : ""}.${ext}`;
  while (existsSync(join(backups, name(`sample-call-before-${stamp}`, "mp3"))) || existsSync(join(backups, name(`sample-call-segments-before-${stamp}`, "json")))) n++;
  copyFileSync(mp3, join(backups, name(`sample-call-before-${stamp}`, "mp3")));
  copyFileSync(seg, join(backups, name(`sample-call-segments-before-${stamp}`, "json")));
  copyFileSync(join(take, "sample-call.mp3"), mp3);
  copyFileSync(join(take, "segments.json"), seg);
  console.log(`Installed ${take} (previous version backed up in scripts/sample-call-backups/)`);
  process.exit(0);
}

// ---------- generate a take ----------
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("Set ELEVENLABS_API_KEY (run with --env-file=.env.local)");
const seed = Number(opt("--seed", 1));
const stability = Number(opt("--stability", 0.5)); // eleven_v3: 0 Creative, 0.5 Natural, 1 Robust
const label = opt("--label", "");
const take = resolve(opt("--out", "/tmp/itv-sample-takes"), `take-${label ? `${label}-` : ""}seed${seed}-s${stability}-${VOICES[NARRATOR].slice(0, 6)}`);
mkdirSync(take, { recursive: true });

let dialogue;
if (args.includes("--reuse") && existsSync(join(take, "dialogue.json"))) {
  // Re-run the production steps on an existing generation (no API call).
  dialogue = JSON.parse(readFileSync(join(take, "dialogue.json"), "utf8"));
} else {
  const res = await fetch("https://api.elevenlabs.io/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128", {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      model_id: "eleven_v3",
      inputs: LINES.map((l) => ({ text: l.text, voice_id: VOICES[l.who] })),
      settings: { stability },
      seed,
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  dialogue = await res.json();
  writeFileSync(join(take, "raw.mp3"), Buffer.from(dialogue.audio_base64, "base64"));
  delete dialogue.audio_base64;
  writeFileSync(join(take, "dialogue.json"), JSON.stringify(dialogue));
}
const raw = join(take, "raw.wav");
ff(["-i", join(take, "raw.mp3"), "-ac", "1", "-ar", String(SR), raw]);

// Speech edges of each line, found from the audio itself (the character timings run continuously from one
// line into the next, so they can't show the pauses): 10 ms frames, threshold 35 dB under the loudest frame.
const pcm = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", raw, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
const frames = [];
const FRAME = 80; // 10 ms at 8 kHz
for (let o = 0; o + FRAME * 2 <= pcm.length; o += FRAME * 2) {
  let e = 0;
  for (let k = 0; k < FRAME; k++) e += pcm.readInt16LE(o + 2 * k) ** 2;
  frames.push(10 * Math.log10(e / FRAME / 32768 ** 2 + 1e-12));
}
const floor = Math.max(-45, Math.max(...frames) - 35);
const spans = [...dialogue.voice_segments]
  .sort((a, b) => a.dialogue_input_index - b.dialogue_input_index)
  .map((s) => {
    const f0 = Math.floor(s.start_time_seconds * 100);
    const f1 = Math.min(frames.length, Math.ceil(s.end_time_seconds * 100));
    let i = f0;
    let j = f1 - 1;
    while (i < j && frames[i] < floor) i++;
    while (j > i && frames[j] < floor) j--;
    return { start: i / 100, end: (j + 1) / 100, segStart: s.start_time_seconds, segEnd: s.end_time_seconds };
  });
if (process.env.DEBUG) console.error(spans);
if (spans.length !== LINES.length) throw new Error(`Expected ${LINES.length} segments, got ${spans.length}`);

// Cut each line (small pad, never past its own segment) and place it on the new timeline.
// Small seeded PRNG so a take's timing is reproducible.
let state = seed * 9301 + 49297;
const rand = () => ((state = (state * 233280 + 49297) % 2147483647) % 10000) / 10000;
const placed = [];
let end = 0;
LINES.forEach((line, i) => {
  const s = spans[i];
  const from = Math.max(s.segStart, s.start - 0.04);
  const to = Math.min(s.segEnd, s.end + 0.12);
  const file = join(take, `line${i}.wav`);
  ff(["-i", raw, "-af", `atrim=${from}:${to},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=${Math.max(0, to - from - 0.04).toFixed(3)}:d=0.04`, file]);
  const natural = i ? s.start - spans[i - 1].end : null;
  // Keep the model's own pause when it left one; where it butted the turns together, pick a varied human gap
  // (longer when the narrator is answering a question: he's thinking). A scripted pauseBefore is used exactly.
  const thinking = line.who === NARRATOR && /\?\s*$/.test(LINES[i - 1]?.text ?? "");
  const varied = (thinking ? 0.3 : 0.15) + rand() * (thinking ? 0.35 : 0.3);
  const gap = line.pauseBefore != null ? line.pauseBefore : line.overlap ? -line.overlap : natural >= MIN_GAP ? Math.min(MAX_GAP, natural) : varied;
  const speechStart = i === 0 ? LEAD_IN : placed[i - 1].speechEnd + gap;
  const fileStart = speechStart - (s.start - from);
  placed.push({ ...line, file, fileStart, speechStart, speechEnd: speechStart + (s.end - s.start), natural });
  end = Math.max(end, fileStart + duration(file));
});
const total = end + TAIL;

// Per-speaker tracks with their own processing.
const chain = {
  [NARRATOR]:
    "highpass=f=300,highpass=f=300,lowpass=f=3400,lowpass=f=3400,equalizer=f=1700:t=q:w=1.2:g=3," +
    "acompressor=threshold=-24dB:ratio=3.5:attack=4:release=90:makeup=2,volume=2.2,asoftclip=type=tanh,volume=0.4",
  Biographer:
    "highpass=f=85,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4000:t=q:w=1.5:g=1," +
    "acompressor=threshold=-20dB:ratio=2:attack=12:release=160:makeup=1.5,aecho=0.9:0.7:17|29:0.11|0.07",
};
const tracks = {};
for (const who of [NARRATOR, "Biographer"]) {
  const mine = placed.filter((p) => p.who === who);
  const inputs = mine.flatMap((p) => ["-i", p.file]);
  const delays = mine.map((p, k) => `[${k}]adelay=${Math.round(p.fileStart * 1000)}:all=1[d${k}]`).join(";");
  const mix = mine.map((_, k) => `[d${k}]`).join("");
  tracks[who] = join(take, `${who}.wav`);
  ff([...inputs, "-filter_complex", `${delays};${mix}amix=inputs=${mine.length}:normalize=0,apad=whole_dur=${total.toFixed(3)},atrim=0:${total.toFixed(3)},${chain[who]}`, "-ar", String(SR), "-ac", "1", tracks[who]]);
}

// Voices: narrator ~3 dB under the interviewer (far end of a phone line), then loudness. Targeting -15.5 lands the
// finished MP3 (after the limiter and room tone) at about -16 LUFS, peaks under -1 dBTP.
const pre = join(take, "voices-pre.wav");
const voices = join(take, "voices.wav");
ff(["-i", tracks.Biographer, "-i", tracks[NARRATOR], "-filter_complex", "[1]volume=-3dB[w];[0][w]amix=inputs=2:normalize=0", pre]);
const m = JSON.parse(ffStderr(["-i", pre, "-af", "loudnorm=I=-15.5:TP=-2:LRA=11:print_format=json"]).match(/\{[\s\S]*\}/)[0]);
ff(["-i", pre, "-af",
  `loudnorm=I=-15.5:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,` +
  "alimiter=limit=0.79:attack=2:release=60:level=false", "-ar", String(SR), voices]);

// Room tone: pink noise + a little line hiss, constant for the whole clip, scaled to -57 dBFS RMS.
// Made 1 s longer than the voices and cut to their length, so the very end is never digital silence.
const room = join(take, "room.wav");
ff(["-f", "lavfi", "-i", `anoisesrc=color=pink:amplitude=0.05:sample_rate=${SR}:duration=${(total + 1).toFixed(3)}:seed=${seed}`,
  "-f", "lavfi", "-i", `anoisesrc=color=white:amplitude=0.01:sample_rate=${SR}:duration=${(total + 1).toFixed(3)}:seed=${seed + 1}`,
  "-filter_complex", "[0]highpass=f=70,lowpass=f=5000[a];[1]highpass=f=2500,lowpass=f=7000[b];[a][b]amix=inputs=2:normalize=0", room]);
const roomRms = Number(ffStderr(["-i", room, "-af", "astats=metadata=0"]).match(/Overall[\s\S]*?RMS level dB: (-?[\d.]+)/)[1]);
const out = join(take, "sample-call.mp3");
ff(["-i", voices, "-i", room, "-filter_complex", `[1]volume=${(-57 - roomRms).toFixed(2)}dB[r];[0][r]amix=inputs=2:normalize=0:duration=first`,
  "-ar", String(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "128k", out]);

// Player timings: transcribe the finished mix and start each line 50 ms before its first spoken word. Lines that open
// with a laugh/sigh/chuckle start when that sound does (the measured onset), since the sound is part of the line.
const form = new FormData();
form.append("model_id", "scribe_v1");
form.append("tag_audio_events", "true");
form.append("file", new Blob([readFileSync(out)], { type: "audio/mpeg" }), "sample-call.mp3");
const sttRes = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": key }, body: form });
if (!sttRes.ok) throw new Error(`Speech-to-text ${sttRes.status}: ${await sttRes.text()}`);
const stt = await sttRes.json();
writeFileSync(join(take, "stt-timing.json"), JSON.stringify(stt));
const spoken = stt.words.filter((w) => w.type === "word");
const bare = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const segments = placed.map((p) => {
  let start = p.speechStart - 0.05;
  if (!/^\[/.test(p.text)) {
    const first = bare(display(p.text).split(" ")[0]);
    const hits = spoken.filter((w) => bare(w.text) === first && Math.abs(w.start - p.speechStart) < 1.5);
    if (hits.length) start = hits.reduce((a, b) => (Math.abs(a.start - p.speechStart) < Math.abs(b.start - p.speechStart) ? a : b)).start - 0.05;
  }
  return { start: Number(Math.max(0, start).toFixed(2)), who: p.who, text: display(p.text) };
});
writeFileSync(join(take, "segments.json"), JSON.stringify({ engine: "ElevenLabs eleven_v3 (text-to-dialogue)", duration: Number(duration(out).toFixed(1)), segments }, null, 2) + "\n");
const turns = placed.slice(1).map((p, k) => ({ into: `${k + 2} ${p.who}`, gap: Number((p.speechStart - placed[k].speechEnd).toFixed(3)), natural: Number(p.natural.toFixed(3)) }));
writeFileSync(join(take, "report.json"), JSON.stringify({ label, seed, stability, narrator: NARRATOR, voices: VOICES, total, turns, placed: placed.map((p) => ({ who: p.who, speechStart: p.speechStart, speechEnd: p.speechEnd })) }, null, 2));
console.log(`take ${take}: ${duration(out).toFixed(1)}s`);
for (const x of turns) console.log(`  -> ${x.into.padEnd(14)} ${x.gap < 0 ? "OVERLAP" : "gap    "} ${x.gap.toFixed(2)}s (natural ${x.natural.toFixed(2)}s)`);
