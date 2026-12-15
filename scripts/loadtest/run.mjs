#!/usr/bin/env node
// Load test for In Their Voice (autocannon). Never touches the live site by default.
//
//   npm run build && npm run loadtest            # starts a local production server in dry-run mode and tests it
//   npm run loadtest -- --url http://localhost:3000   # an already-running local server (start it with LOADTEST_DRY_RUN=true)
//   npm run loadtest -- --duration 20 --connections 50
//
// Dry run (LOADTEST_DRY_RUN=true, ignored on Vercel): no Vapi calls, no Stripe calls, no AI calls, no demo leads,
// no sign-in emails. Rate limits and database reads still run for real, against the Supabase project in .env.local.
// Before sending anything other than homepage requests, the script checks the server reports dry-run mode (the
// x-itv-dry-run header) and stops if it doesn't.
//
// The trigger test signs in as a throwaway account with one inactive storyteller (no real phone number), and
// deletes it afterwards.

import { spawn } from "node:child_process";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import autocannon from "autocannon";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const DURATION = Number(arg("duration", 10));
const CONNECTIONS = Number(arg("connections", 20));
const LIVE_HOSTS = ["tryintheirvoice.com", "www.tryintheirvoice.com"];

let baseUrl = arg("url");
let server;
let vapiSecret = process.env.LOADTEST_VAPI_WEBHOOK_SECRET;
let stripeSecret = process.env.LOADTEST_STRIPE_WEBHOOK_SECRET;

if (baseUrl) {
  const host = new URL(baseUrl).hostname;
  if (LIVE_HOSTS.includes(host) && !args.includes("--i-understand-this-is-the-live-site")) {
    console.error(`Refusing to load-test the live site (${host}). Test a local build or a preview URL instead.`);
    process.exit(1);
  }
} else {
  if (!existsSync(".next/BUILD_ID")) {
    console.error("No production build found. Run `npm run build` first.");
    process.exit(1);
  }
  // Own server, own throwaway secrets: dry run is guaranteed and the webhook signatures can be made here.
  const port = Number(arg("port", 3210));
  baseUrl = `http://localhost:${port}`;
  vapiSecret = randomBytes(24).toString("hex");
  stripeSecret = `whsec_${randomBytes(24).toString("hex")}`;
  server = spawn("npx", ["next", "start", "-p", String(port)], {
    env: {
      ...process.env,
      LOADTEST_DRY_RUN: "true",
      VAPI_WEBHOOK_SECRET: vapiSecret,
      STRIPE_WEBHOOK_SECRET: stripeSecret,
      DEMO_HASH_SALT: process.env.DEMO_HASH_SALT || randomBytes(24).toString("hex"),
    },
    stdio: ["ignore", "ignore", "inherit"],
  });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(baseUrl)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
}

const results = [];
let cleanup = async () => {};
try {
  // 1. Homepage (static, served without any Supabase call).
  results.push(await scenario("GET /", { path: "/" }, [200]));

  const probe = await fetch(`${baseUrl}/api/calls/demo`, { method: "POST", body: "{}" });
  if (probe.headers.get("x-itv-dry-run") !== "1") {
    console.warn("\nServer is NOT in dry-run mode, so only the homepage was tested. Start it with LOADTEST_DRY_RUN=true.");
  } else {
    // Each scenario rotates through a small pool of fake client IPs, so rate limits are hit per "network".
    const ips = Array.from({ length: 10 }, (_, i) => `198.51.100.${(Date.now() % 200) + i}`);

    // 2. Free demo call: 5 per network per 10 minutes, then 429.
    results.push(
      await scenario(
        "POST /api/calls/demo",
        {
          path: "/api/calls/demo",
          method: "POST",
          ips,
          body: () =>
            JSON.stringify({ email: `load-${randomUUID()}@example.com`, phoneNumber: "2025550143", firstName: "Ann", topic: "first-job" }),
        },
        [200, 429],
      ),
    );

    // 3. Sign-in link: 3 per email and 10 per network per 10 minutes, then 429. No email is sent in dry run.
    results.push(
      await scenario(
        "POST /api/auth/sign-in",
        { path: "/api/auth/sign-in", method: "POST", ips, body: () => JSON.stringify({ email: `load-${randomUUID()}@example.com` }) },
        [200, 429],
      ),
    );

    // 4. Test call: a throwaway signed-in account. One call starts (dry run), then 409 "in progress" or 429.
    const account = await throwawayAccount();
    cleanup = account.cleanup;
    results.push(
      await scenario(
        "POST /api/calls/trigger",
        { path: "/api/calls/trigger", method: "POST", ips, cookie: account.cookie, body: () => JSON.stringify({ parentId: account.parentId }) },
        [200, 409, 429],
      ),
    );

    // 5. Vapi webhook: valid secret, events for calls that don't exist (no rows change).
    if (vapiSecret) {
      results.push(
        await scenario(
          "POST /api/vapi/webhook",
          {
            path: "/api/vapi/webhook",
            method: "POST",
            headers: { "x-vapi-secret": vapiSecret },
            body: () =>
              JSON.stringify({ message: { type: "status-update", status: "in-progress", call: { id: randomUUID(), metadata: { callId: randomUUID() } } } }),
          },
          [200],
        ),
      );
    } else console.warn("Skipping the Vapi webhook: set LOADTEST_VAPI_WEBHOOK_SECRET to the server's VAPI_WEBHOOK_SECRET.");

    // 6. Stripe webhook: correctly signed test events (dry run: verified, then nothing else).
    if (stripeSecret) {
      results.push(
        await scenario(
          "POST /api/stripe/webhook",
          {
            path: "/api/stripe/webhook",
            method: "POST",
            stripeSecret,
            body: () => JSON.stringify({ id: `evt_load_${randomUUID()}`, object: "event", type: "payment_intent.created", data: { object: {} } }),
          },
          [200],
        ),
      );
    } else console.warn("Skipping the Stripe webhook: set LOADTEST_STRIPE_WEBHOOK_SECRET to the server's STRIPE_WEBHOOK_SECRET.");
  }
} finally {
  await cleanup();
  server?.kill();
}

console.log(`\nTarget: ${baseUrl}  (${CONNECTIONS} connections, ${DURATION}s per route)\n`);
console.table(
  results.map((r) => ({
    route: r.name,
    requests: r.total,
    "req/sec": r.rps,
    "p95 ms": r.p95,
    "error %": r.errorRate,
    statuses: r.statuses,
  })),
);
process.exit(results.some((r) => r.errorRate > 1) ? 1 : 0);

// Runs one route under load. Any status not in `ok`, timeout or socket error counts as an error.
async function scenario(name, { path, method = "GET", headers = {}, body, ips, cookie, stripeSecret: sig }, ok) {
  console.log(`Running ${name}…`);
  const latencies = [];
  const statuses = {};
  let errors = 0;
  let n = 0;
  const instance = autocannon({
    url: `${baseUrl}${path}`,
    connections: CONNECTIONS,
    duration: DURATION,
    requests: [
      {
        method,
        setupRequest: (req) => {
          const payload = body ? body() : undefined;
          const h = { ...headers, ...(payload && { "content-type": "application/json" }) };
          if (ips) h["x-forwarded-for"] = ips[n++ % ips.length];
          if (cookie) h.cookie = cookie;
          if (sig) {
            const t = Math.floor(Date.now() / 1000);
            h["stripe-signature"] = `t=${t},v1=${createHmac("sha256", sig).update(`${t}.${payload}`).digest("hex")}`;
          }
          return { ...req, headers: h, body: payload };
        },
      },
    ],
  });
  instance.on("response", (_client, statusCode, _bytes, responseTime) => {
    latencies.push(responseTime);
    statuses[statusCode] = (statuses[statusCode] ?? 0) + 1;
    if (!ok.includes(statusCode)) errors++;
  });
  const result = await instance;
  const failed = errors + result.errors + result.timeouts;
  const total = latencies.length + result.errors + result.timeouts;
  latencies.sort((a, b) => a - b);
  return {
    name,
    total,
    rps: Math.round(result.requests.average),
    p95: Math.round(latencies[Math.floor(latencies.length * 0.95)] ?? 0),
    errorRate: total ? Number(((failed / total) * 100).toFixed(2)) : 100,
    statuses: Object.entries(statuses)
      .map(([s, c]) => `${s}×${c}`)
      .join(" ") + (result.errors || result.timeouts ? ` socket-errors×${result.errors} timeouts×${result.timeouts}` : ""),
  };
}

// A throwaway account with one inactive storyteller (fake 555 number) and a signed-in session cookie for it.
async function throwawayAccount() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  const email = `itv-loadtest-${Date.now()}@example.com`;
  const { data: created, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (error) throw new Error(`Couldn't create the load-test account: ${error.message}`);
  const userId = created.user.id;
  const cleanup = async () => {
    const { error: delError } = await admin.auth.admin.deleteUser(userId); // cascades to the storyteller and calls
    console.log(delError ? `Couldn't delete the load-test account: ${delError.message}` : "Load-test account deleted.");
  };
  try {
    const { data: parent, error: parentError } = await admin
      .from("parents")
      .insert({ user_id: userId, name: "Load Test", phone_number: "+12025550100", call_day: 1, call_time: "10:00", active: false })
      .select("id")
      .single();
    if (parentError) throw new Error(`Couldn't create the load-test storyteller: ${parentError.message}`);

    const jar = new Map();
    const ssr = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
      cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (c) => c.forEach(({ name, value }) => jar.set(name, value)) },
    });
    const { data: link } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    const { error: otpError } = await ssr.auth.verifyOtp({ type: "magiclink", token_hash: link.properties.hashed_token });
    if (otpError) throw new Error(`Couldn't sign in the load-test account: ${otpError.message}`);
    const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
    return { parentId: parent.id, cookie, cleanup };
  } catch (err) {
    await cleanup();
    throw err;
  }
}
