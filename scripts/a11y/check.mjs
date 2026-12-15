#!/usr/bin/env node
// Automated accessibility check (axe-core, WCAG 2.0/2.1/2.2 A + AA rules) on the main pages, plus a 320px-wide
// reflow check. Not part of the build or deploy.
//
//   npm run build && npm run a11y                  # starts a local production server and checks it
//   npm run a11y -- --url http://localhost:3000    # an already-running server
//
// Uses your installed Google Chrome (no browser download). Signed-in pages (onboarding, dashboard) are checked with
// a throwaway account and an inactive storyteller with a fake 555 number; both are deleted afterwards. No calls are
// placed and no emails are sent.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// Also run axe's best-practice rules (headings, landmarks, regions); reported alongside, marked "(bp)".
const WITH_BEST_PRACTICE = [...TAGS, "best-practice"];

let baseUrl = arg("url");
let server;
if (!baseUrl) {
  if (!existsSync(".next/BUILD_ID")) {
    console.error("No production build found. Run `npm run build` first.");
    process.exit(1);
  }
  const port = Number(arg("port", 3220));
  baseUrl = `http://localhost:${port}`;
  server = spawn("npx", ["next", "start", "-p", String(port)], { env: process.env, stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(baseUrl)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
}

const PUBLIC_ROUTES = ["/", "/login", "/login?notice=paid", "/privacy", "/terms", "/accessibility", "/privacy-request"];
const browser = await chromium.launch({ channel: "chrome" });
const rows = [];
let failures = 0;
const account = await throwawayAccount().catch((e) => {
  console.warn(`Skipping signed-in pages: ${e.message}`);
  return null;
});

try {
  for (const motion of ["reduce", "no-preference"]) {
    const context = await browser.newContext({ reducedMotion: motion, viewport: { width: 1280, height: 900 } });
    if (account) await context.addCookies(account.cookies(baseUrl));
    // Signed-in pages are checked once: /onboarding while the account has no storyteller, then /dashboard after one
    // is added (onboarding redirects to the dashboard once a storyteller exists).
    const routes = [...PUBLIC_ROUTES, ...(account && motion === "reduce" ? ["/onboarding", "/dashboard"] : [])];
    for (const route of routes) {
      if (route === "/dashboard") await account.addStoryteller();
      const page = await context.newPage();
      const res = await page.goto(baseUrl + route, { waitUntil: "networkidle" });
      if (motion === "no-preference") {
        // Scroll through so scroll-reveal content is shown before checking.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 500) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(1200);
      }
      const result = await new AxeBuilder({ page }).withTags(WITH_BEST_PRACTICE).analyze();
      const isBp = (v) => !v.tags.some((t) => TAGS.includes(t));
      const violations = result.violations.map((v) => `${v.id}${isBp(v) ? " (bp)" : ""} (${v.impact}) ×${v.nodes.length}`);
      failures += result.violations.length;
      rows.push({ page: route, motion, status: res?.status(), url: page.url().replace(baseUrl, ""), violations: violations.join("; ") || "none" });
      if (args.includes("--verbose")) {
        for (const v of result.violations) {
          console.log(`\n${route} [${motion}] ${v.id}: ${v.help}`);
          for (const n of v.nodes.slice(0, 8)) console.log("   ", n.target.join(" "), "|", n.failureSummary?.split("\n").slice(1, 2).join(" ").trim());
        }
      }
      // Reflow (WCAG 1.4.10): no sideways scrolling at 320px wide, or at 200% zoom on a 1280px screen (640px).
      if (motion === "reduce") {
        for (const width of [320, 640]) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForTimeout(150);
          const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
          const ok = scrollWidth <= width;
          if (!ok) failures++;
          rows.push({ page: route, motion: `${width}px wide`, status: "", url: "", violations: ok ? "none" : `horizontal scroll: ${scrollWidth}px` });
        }
      }
      await page.close();
    }
    await context.close();
  }

  // Keyboard and motion behaviour that axe can't see.
  const checks = [];
  const check = (name, ok, detail = "") => {
    checks.push({ check: name, result: ok ? "pass" : "FAIL", detail });
    if (!ok) failures++;
  };
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
    check("First Tab lands on the skip link", first === "Skip to main content", first);
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check("Focused element shows an outline", ring !== "none", ring);
    await page.keyboard.press("Enter");
    const afterSkip = await page.evaluate(() => document.activeElement?.id);
    check("Skip link moves focus to <main>", afterSkip === "main", afterSkip);

    const pauseHero = page.getByRole("button", { name: "Pause slideshow" });
    check("Hero slideshow has a Pause button", (await pauseHero.count()) === 1);
    if (await pauseHero.count()) {
      await pauseHero.click();
      const pausedNow = await page.evaluate(() => ({
        video: document.querySelector(".hero-bg video")?.paused,
        slides: getComputedStyle(document.querySelector(".hero-slide")).animationPlayState,
      }));
      check("Hero Pause stops the video and the slideshow", pausedNow.video === true && pausedNow.slides === "paused", JSON.stringify(pausedNow));
    }

    const slider = page.getByRole("slider", { name: "Position in the sample call" });
    await slider.focus();
    const before = Number(await slider.getAttribute("aria-valuenow"));
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(200);
    const after = Number(await slider.getAttribute("aria-valuenow"));
    check("Sample-call slider moves with the arrow keys", after > before, `${before}s → ${after}s (${await slider.getAttribute("aria-valuetext")})`);
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
    const page = await context.newPage();
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    const menu = page.getByRole("button", { name: "Open menu" });
    await menu.click();
    const opened = await page.locator("#mobile-menu").isVisible();
    await page.keyboard.press("Escape");
    const closed = !(await page.locator("#mobile-menu").isVisible());
    const focusBack = await page.evaluate(() => document.activeElement?.getAttribute("aria-controls"));
    check("Escape closes the mobile menu and returns focus", opened && closed && focusBack === "mobile-menu");
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.waitForTimeout(500);
    const heroVideoPaused = await page.evaluate(() => document.querySelector(".hero-bg video")?.paused);
    check("Reduce motion: hero video doesn't play", heroVideoPaused === true, String(heroVideoPaused));
    const animated = await page.evaluate(() =>
      [...document.querySelectorAll("main *")].filter((el) => getComputedStyle(el).animationName !== "none" && parseFloat(getComputedStyle(el).animationDuration) > 0.01).length,
    );
    check("Reduce motion: nothing animates", animated === 0, `${animated} animated elements`);
    await context.close();
  }
  console.table(checks);
} finally {
  await browser.close();
  await account?.cleanup();
  server?.kill();
}

console.table(rows);
console.log(failures ? `\n${failures} issue group(s) found.` : "\nNo issues found.");
process.exit(failures ? 1 : 0);

async function throwawayAccount() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  const email = `itv-a11y-${Date.now()}@example.com`;
  const { data: created, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (error) throw new Error(error.message);
  const userId = created.user.id;
  const cleanup = async () => {
    const { error: delError } = await admin.auth.admin.deleteUser(userId);
    if (delError) console.log(`Couldn't delete the a11y test account: ${delError.message}`);
  };
  try {
    const jar = new Map();
    const ssr = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
      cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (c) => c.forEach(({ name, value }) => jar.set(name, value)) },
    });
    const { data: link } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    const { error: otpError } = await ssr.auth.verifyOtp({ type: "magiclink", token_hash: link.properties.hashed_token });
    if (otpError) throw new Error(otpError.message);
    let added = false;
    return {
      cleanup,
      addStoryteller: async () => {
        if (added) return;
        added = true;
        const { error: parentError } = await admin
          .from("parents")
          .insert({ user_id: userId, name: "Margaret", phone_number: "+12025550100", call_day: 2, call_time: "10:00", active: false });
        if (parentError) throw new Error(parentError.message);
      },
      cookies: (base) => [...jar].map(([name, value]) => ({ name, value, url: base })),
    };
  } catch (err) {
    await cleanup();
    throw err;
  }
}
