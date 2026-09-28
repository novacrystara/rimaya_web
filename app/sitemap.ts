import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const staticRoutes = [
    "",
    "/payroll",
    "/recruitment",
    "/consulting",
    "/jobs",
    "/submit-cv",
    "/about",
    "/contact",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  // NOTE: archived job board. Per-job URLs used to be listed here from
  // Supabase. /jobs is now a hosted careers embed, so individual vacancies
  // live on rimaya.careers-page.com and are indexed there, not by us —
  // listing them under our domain would be a sitemap full of 404s.
  // See app/_archive/README.md to restore.
  return staticRoutes;
}
