// WCAG contrast ratios for the site's colour pairs. Reads the tokens from src/app/globals.css, so it stays in step
// with the theme. Run: node scripts/a11y/contrast.mjs  (exit code 1 if any pair fails its threshold)
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");
const token = (name) => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`Token --color-${name} not found`);
  return m[1];
};
const c = Object.fromEntries(
  ["cream", "sand", "dune", "ink", "espresso", "muted", "clay", "clay-dark", "ember", "sage"].map((n) => [n, token(n)]),
);
c.white = "#ffffff";

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
// A colour at some opacity over a background, e.g. text-cream/70 on espresso.
const over = (fg, alpha, bg) => hex(rgb(fg).map((v, i) => v * alpha + rgb(bg)[i] * (1 - alpha)));
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [what, foreground, background, needed]: 4.5 normal text, 3 large text (24px+ / 18.66px+ bold) and UI parts.
const pairs = [
  ["Body text: ink on cream", c.ink, c.cream, 4.5],
  ["Body text: ink on sand", c.ink, c.sand, 4.5],
  ["Muted text on cream", c.muted, c.cream, 4.5],
  ["Muted text on sand", c.muted, c.sand, 4.5],
  ["Muted text on dune", c.muted, c.dune, 4.5],
  ["Muted text on white (inputs)", c.muted, c.white, 4.5],
  ["Clay text/links on cream", c.clay, c.cream, 4.5],
  ["Clay text/links on sand", c.clay, c.sand, 4.5],
  ["Clay text on white", c.clay, c.white, 4.5],
  ["Clay-dark (errors, hover) on cream", c["clay-dark"], c.cream, 4.5],
  ["Clay-dark on sand", c["clay-dark"], c.sand, 4.5],
  ["White on clay (buttons)", c.white, c.clay, 4.5],
  ["White on clay-dark (button hover)", c.white, c["clay-dark"], 4.5],
  ["Sage ('Saved.', status) on cream", c.sage, c.cream, 4.5],
  ["Sage on sand", c.sage, c.sand, 4.5],
  ["Struck-through $37 (muted) on cream", c.muted, c.cream, 4.5],
  ["Example-reviews note (muted) on cream", c.muted, c.cream, 4.5],
  ["Placeholder text (muted) on white", c.muted, c.white, 4.5],
  ["Cream on espresso (dark sections)", c.cream, c.espresso, 4.5],
  ["Cream/80 on espresso (footer, body)", over(c.cream, 0.8, c.espresso), c.espresso, 4.5],
  ["Cream/70 on espresso (footer headings, small notes)", over(c.cream, 0.7, c.espresso), c.espresso, 4.5],
  ["Ember labels on espresso", c.ember, c.espresso, 4.5],
  ["Transcript, inactive line (cream at 80%) on espresso", over(c.cream, 0.8, c.espresso), c.espresso, 4.5],
  ["Transcript, inactive speaker (ember at 80%) on espresso", over(c.ember, 0.8, c.espresso), c.espresso, 4.5],
  ["Waveform bar, unplayed (cream/45) on espresso", over(c.cream, 0.45, c.espresso), c.espresso, 3],
  ["Focus ring: clay on cream", c.clay, c.cream, 3],
  ["Focus ring: clay on sand", c.clay, c.sand, 3],
  ["Focus ring: ember on espresso", c.ember, c.espresso, 3],
  ["Input border: ink/55 on cream", over(c.ink, 0.55, c.cream), c.cream, 3],
  ["Input border: ink/55 on sand", over(c.ink, 0.55, c.sand), c.sand, 3],
  ["Input border: ink/55 on white", over(c.ink, 0.55, c.white), c.white, 3],
  ["Large headings: clay on cream", c.clay, c.cream, 3],
  // Added with the 2026-12-15 redesign.
  ["Sample section: cream text on sage", c.cream, c.sage, 4.5],
  ["Small labels: sage on cream", c.sage, c.cream, 4.5],
  ["Pricing labels and per-call line: sage on white", c.sage, c.white, 4.5],
  ["Pricing notes and disclosures: muted on white", c.muted, c.white, 4.5],
  ["Body copy: ink/80 on cream", over(c.ink, 0.8, c.cream), c.cream, 4.5],
  ["Body copy: ink/80 on sand", over(c.ink, 0.8, c.sand), c.sand, 4.5],
  ["Closing band: cream/85 on espresso", over(c.cream, 0.85, c.espresso), c.espresso, 4.5],
  ["Player label: cream/75 on espresso", over(c.cream, 0.75, c.espresso), c.espresso, 4.5],
  ["Step numbers (large): ink/70 on cream", over(c.ink, 0.7, c.cream), c.cream, 3],
  ["Topic and pricing button borders: ink/55 on white", over(c.ink, 0.55, c.white), c.white, 3],
  ["Chapter running head: muted on paper", c.muted, "#fffdf8", 4.5],
  ["Focus ring: clay on white", c.clay, c.white, 3],
  ["Focus ring: cream on sage", c.cream, c.sage, 3],
  ["Pull-quote section: cream on clay", c.cream, c.clay, 4.5],
  ["Monthly label: clay-dark on white", c["clay-dark"], c.white, 4.5],
  ["Step numbers (large): clay-dark on cream", c["clay-dark"], c.cream, 3],
  ["Photo band caption: cream on espresso", c.cream, c.espresso, 4.5],
  ["Pause button: white on espresso/85 over a light photo", c.white, over(c.espresso, 0.85, c.white), 4.5],
  ["Hero text: cream/85 on the lightest part of the hero (#3b2a1f)", over(c.cream, 0.85, "#3b2a1f"), "#3b2a1f", 4.5],
  ["Hero link and headline: cream on #3b2a1f", c.cream, "#3b2a1f", 4.5],
  ["Facts row: cream/85 on espresso", over(c.cream, 0.85, c.espresso), c.espresso, 4.5],
  ["Step labels: sage on cream", c.sage, c.cream, 4.5],
  // Pull-quote over the family photo. Worst case everywhere: a pure-white photo pixel under the overlay, then the
  // light grain (cream at up to 7%) on top. The quote is large text (36px+), so it needs 3:1; the caption needs 4.5:1.
  ["Quote (large) at the right edge: overlay 0.60 over white + grain", c.cream, over(c.cream, 0.07, over(c.espresso, 0.6, c.white)), 3],
  ["Quote (large) top left: overlay 0.86 + window glow 0.24 + grain", c.cream, over(c.cream, 0.07, over("#ffd4a0", 0.24, over(c.espresso, 0.86, c.white))), 3],
  ["Caption (cream/85) in the text column: overlay 0.82 over white + grain", over(c.cream, 0.85, over(c.cream, 0.07, over(c.espresso, 0.82, c.white))), over(c.cream, 0.07, over(c.espresso, 0.82, c.white)), 4.5],
  ["Phones, caption (cream/85): overlay 0.78 over white + grain", over(c.cream, 0.85, over(c.cream, 0.07, over(c.espresso, 0.78, c.white))), over(c.cream, 0.07, over(c.espresso, 0.78, c.white)), 4.5],
  ["Phones, quote (large): overlay 0.86 at the top + glow + grain", c.cream, over(c.cream, 0.07, over("#ffd4a0", 0.24, over(c.espresso, 0.86, c.white))), 3],
  ["Phones, quote (large): overlay 0.78 at the bottom + grain", c.cream, over(c.cream, 0.07, over(c.espresso, 0.78, c.white)), 3],
  // Hero over the family photo. Worst case: a pure-white photo pixel. Text rows sit under the side overlay (0.6 at its
  // lightest, the right edge) plus a 0.4 band, so at least 1 - 0.4 x 0.4 = 0.76; phones are at least 0.78.
  ["Hero small text (cream/85) at the right edge: 0.6 + 0.4 band over white + grain", over(c.cream, 0.85, over(c.cream, 0.07, over(c.espresso, 0.4, over(c.espresso, 0.6, c.white)))), over(c.cream, 0.07, over(c.espresso, 0.4, over(c.espresso, 0.6, c.white))), 4.5],
  ["Hero link (cream) at the right edge: 0.6 + 0.4 band over white + grain", c.cream, over(c.cream, 0.07, over(c.espresso, 0.4, over(c.espresso, 0.6, c.white))), 4.5],
  ["Hero headline top left: 0.86 + 0.4 band + window glow over white + grain", c.cream, over(c.cream, 0.07, over("#ffd4a0", 0.24, over(c.espresso, 0.4, over(c.espresso, 0.86, c.white)))), 4.5],
  ["Hero on phones, small text at the top: 0.9 + full window glow over white + grain", over(c.cream, 0.85, over(c.cream, 0.07, over("#ffd4a0", 0.24, over(c.espresso, 0.9, c.white)))), over(c.cream, 0.07, over("#ffd4a0", 0.24, over(c.espresso, 0.9, c.white))), 4.5],
  ["Hero on phones, facts at the bottom: 0.8 over white + grain", over(c.cream, 0.85, over(c.cream, 0.07, over(c.espresso, 0.8, c.white))), over(c.cream, 0.07, over(c.espresso, 0.8, c.white)), 4.5],
  ["Nav (ink on cream) above the hero: unchanged solid cream bar", c.ink, c.cream, 4.5],
  ["Closing band: cream/85 on its lightest corner (#2a1d16 + glow + grain)", over(c.cream, 0.85, over(c.cream, 0.07, over("#ffd4a0", 0.1, "#2a1d16"))), over(c.cream, 0.07, over("#ffd4a0", 0.1, "#2a1d16")), 4.5],
];

let failed = 0;
const rows = pairs.map(([what, fg, bg, need]) => {
  const r = ratio(fg, bg);
  if (r < need) failed++;
  return { pair: what, fg, bg, ratio: r.toFixed(2) + ":1", needs: need + ":1", result: r >= need ? "pass" : "FAIL" };
});
console.table(rows);
console.log(failed ? `${failed} pair(s) fail.` : `All ${pairs.length} pairs pass.`);
process.exitCode = failed ? 1 : 0;
