import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getJobs } from "@/lib/jobs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const jobRoutes = (await getJobs()).map((job) => ({
    url: `${base}/jobs/${job.slug}`,
    lastModified: new Date(job.posted),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...jobRoutes];
}
