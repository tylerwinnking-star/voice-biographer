// Load-test dry run: LOADTEST_DRY_RUN=true skips Vapi (no calls placed), Stripe and the AI providers, so the routes can
// be load-tested safely. Ignored on Vercel (VERCEL is set there), so it can never switch off real calls in production.
export function isDryRun(): boolean {
  return process.env.LOADTEST_DRY_RUN === "true" && !process.env.VERCEL;
}

// Lets the load-test script confirm the server it's hitting really is in dry-run mode before sending anything.
export const DRY_RUN_HEADER = "x-itv-dry-run";
export function dryRunHeaders(): Record<string, string> {
  return isDryRun() ? { [DRY_RUN_HEADER]: "1" } : {};
}
