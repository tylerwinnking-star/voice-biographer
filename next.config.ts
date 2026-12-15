import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Files in public/ have no content hash in their names, so they get a long but not permanent browser cache
  // (7 days, then served stale while it refreshes). Vercel's CDN is refreshed on every deploy. When replacing a
  // file (e.g. the sample call), give it a new name if visitors must hear the new version immediately.
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/media/:path*", headers: longCache },
      { source: "/videos/:path*", headers: longCache },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
