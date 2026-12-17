// Contrast of the hero text against the real photo behind it (the family-table backdrop), not a flat colour.
// For each piece of hero text it hides the text, screenshots exactly the area the words cover, and compares the text
// colour with the LIGHTEST pixel in that area (the worst case), at six screen widths. Any text shadow stays drawn,
// since it's part of the background right around the letters.
//
//   npm run build && npx next start -p 3260     (in another terminal)
//   node scripts/a11y/hero-contrast.mjs http://localhost:3260
//
// Exits 1 if anything is below WCAG AA (4.5:1 for small text, 3:1 for the large headline). Prints the lightest
// background colour found for each item, which scripts/a11y/contrast.mjs records.
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3000";
const cream = [251, 246, 238];
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const mix = (fg, a, bg) => fg.map((v, i) => Math.round(v * a + bg[i] * (1 - a)));
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

const browser = await chromium.launch({ channel: "chrome" });
const lowest = {};
let failed = false;
try {
  for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [375, 812], [320, 640]]) {
    const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
    await page.goto(base + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const targets = await page.evaluate(() => {
      const sec = document.querySelector("main section");
      const items = [
        ["headline", sec.querySelector("h1"), 1, true],
        ["paragraph", sec.querySelector(".hero-in p"), 0.85, false],
        ["sample link", [...sec.querySelectorAll("a")].find((a) => a.textContent.includes("Hear a sample call")), 1, false],
        ...[...sec.querySelectorAll("ul li")].map((li, i) => [`fact ${i + 1}`, li, 0.85, false]),
      ];
      // One box per line of text, covering only the words on that line (not padding, divider lines, or the blank
      // space after a short last line).
      const out = items.flatMap(([name, el, alpha, large]) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()]
          .filter((r) => r.width > 2 && r.height > 2)
          .map((r) => ({ name, alpha, large, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }));
      });
      const st = document.createElement("style");
      st.textContent =
        "main section:first-of-type *{color:transparent!important;text-decoration-color:transparent!important} main section:first-of-type svg{visibility:hidden}";
      document.head.append(st);
      return out;
    });
    for (const t of targets) {
      const png = await page.screenshot({ clip: { x: t.x, y: t.y, width: Math.max(1, t.w), height: Math.max(1, t.h) }, fullPage: true });
      const px = await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = "data:image/png;base64," + b64;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        const all = [];
        for (let i = 0; i < d.length; i += 4) all.push([d[i], d[i + 1], d[i + 2]]);
        return all;
      }, png.toString("base64"));
      const lightest = px.reduce((a, b) => (lum(b) > lum(a) ? b : a));
      const r = ratio(mix(cream, t.alpha, lightest), lightest);
      if (!lowest[t.name] || r < lowest[t.name].r) lowest[t.name] = { r, w, bg: hex(lightest), need: t.large ? 3 : 4.5 };
    }
    await page.close();
  }
} finally {
  await browser.close();
}
for (const [name, v] of Object.entries(lowest)) {
  const pass = v.r >= v.need;
  failed ||= !pass;
  console.log(`${pass ? "pass" : "FAIL"}  ${name.padEnd(12)} lowest ${v.r.toFixed(2)}:1 at ${v.w}px on ${v.bg} (needs ${v.need}:1)`);
}
process.exit(failed ? 1 : 0);
