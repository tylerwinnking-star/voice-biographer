# Homepage sample call: script

The lines live in `scripts/sample-call-test/script.json`, which `scripts/generate-sample-call.mjs` reads
(`--script <json>` to use another file). This page is the direction; keep the two in step.
Same story as the written-chapter card next to the player ("Two More, Then Supper").

- **Ray** (narrator): 70s, American, gentle, a bit gravelly. Telling a story he's told before that still gets him.
  Voice: "Mark - Senior American male" `JC5CBXLZbkEMt52L9Raa` (ElevenLabs Voice Library).
- **Biographer**: Jessica `cgSgspJ2msm6clMCkdW9`, late 30s, warm. Says very little: short reactions, two questions, no praise, no recaps.
- Tags in `[brackets]` are ElevenLabs v3 audio tags; `…` = pause, `—` = cut-off.
- Length: about 70 s at Ray's natural pace (Tyler accepted up to ~75 s rather than cutting more of the story).
  Already trimmed for length: the smell sentence in line 4 and "Stiff as a board" in line 2.

| # | Speaker | Line (as generated) | Timing / beat |
|---|---|---|---|
| 1 | Biographer | So last week you mentioned a glove. | opener |
| 2 | Ray | [chuckles] The glove. Okay. It was a, uh… a Rawlings. Dad got it when I was eight— no, nine. So every night he'd work neatsfoot oil into the pocket, tie a ball in with the laces, and shove it under my mattress. | self-correction |
| 3 | Biographer | Under your mattress? | overlap 0.10 s |
| 4 | Ray | Every night. All winter long. [laughs] Then summer, the backyard, dusk. "Keep your eye on it, Ray. Two more, then supper." | overlap 0.10 s |
| 5 | Biographer | [laughs] Two more. | overlap 0.40 s: her laugh over his last words |
| 6 | Ray | [laughs] Never was two more. We'd go till I couldn't see the ball. Mom would flip the porch light on, that's how you knew. The last time was that April. Before he got sick. He couldn't throw it hard anymore, so he just… lobbed it. Easy. Like I was the one who might… [laughs] break. [exhales] Sorry. | the laugh that breaks |
| 7 | Biographer | What did he say? | pauseBefore 2.1 s: real silence, room tone only, then softly |
| 8 | Ray | [sighs] Same as always. "Two more, then supper." … And we did two. Just two. … I'd give anything to lose that ball in the dark one more time. | the quiet ending |

## Current take (2026-12-13)
`--narrator JC5CBXLZbkEMt52L9Raa --stability 0.5 --seed 22`, 69.9 s. Its report, segments and transcript are in
`scripts/sample-call-test/winning-take/`. Previous clip ("Red Chevy", narrator Walter) is in `scripts/sample-call-backups/*-red-chevy.*`.

Checking the silence before line 7: the room tone peaks around -45 dBFS, so use
`silencedetect=noise=-45dB:d=1.2` (at -50 dB the room tone never counts as silence).
