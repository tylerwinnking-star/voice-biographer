import type { MetadataRoute } from "next";

const SITE = "https://www.tryintheirvoice.com";

// The public pages.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/privacy", "/terms", "/consumer-health-privacy", "/accessibility", "/privacy-request", "/login"].map((path) => ({
    url: `${SITE}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.5,
  }));
}
