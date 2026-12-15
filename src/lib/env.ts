// The live site (Vercel production). Some safety checks fail closed here and fail open everywhere else, so local
// development and previews keep working when a service isn't set up.
export function isProduction(): boolean {
  return process.env.VERCEL_ENV === "production";
}
