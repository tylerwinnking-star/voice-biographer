import type { MetadataRoute } from "next";

const SITE = "https://www.tryintheirvoice.com";

// Public pages only. Signed-in areas, checkout and the API aren't for search engines (they're protected anyway).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/admin", "/api", "/onboarding", "/checkout", "/auth"],
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
