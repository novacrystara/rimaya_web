// The job board's single data source: one text file per job in `content/jobs/`,
// deployed with the site. See `content/jobs/README.txt` for how to add one.
//
// Jobs published in the optional Sanity editor (`studio/`) are added to the
// same list when SANITY_PROJECT_ID is set; without it, files are everything.
//
// Server only (it reads files) — client components may import types from here,
// nothing else.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { sanityQuery } from "@/lib/sanity";

/** What the site renders. A job missing an optional field simply doesn't show it. */
export interface Job {
  /** The URL: /jobs/<slug>. For file jobs, the file name. */
  slug: string;
  title: string;
  location: string;
  /** "Full-Time" / "Part-Time" / "Contract". */
  type: string;
  /** "On-Site" / "Hybrid" / "Remote". */
  arrangement?: string;
  /** Shown exactly as typed, e.g. "40,000-50,000 GBP / Year". */
  salary?: string;
  /** YYYY-MM-DD, or a full ISO timestamp. */
  posted: string;
  /** The description, in the small markup `JobBody` understands. */
  body: string;
}

const JOBS_DIR = path.join(process.cwd(), "content", "jobs");

/** All live roles, newest first. */
export async function getJobs(): Promise<Job[]> {
  const [files, sanity] = await Promise.all([fileJobs(), sanityJobs()]);
  return [...files, ...sanity].sort((a, b) => b.posted.localeCompare(a.posted));
}

/** One live role by slug, or `undefined` (which pages turn into a 404). */
export async function getJob(slug: string): Promise<Job | undefined> {
  return (await getJobs()).find((job) => job.slug === slug);
}

/** The first plain paragraph — used for search results and link previews. */
export function summaryOf(job: Job): string {
  const first = job.body.split(/\n\s*\n/).find((b) => !/^(#|- )/.test(b.trim()));
  return (first ?? job.title).replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
}

// ── Files ───────────────────────────────────────────────────────────────────

async function fileJobs(): Promise<Job[]> {
  const names = (await readdir(JOBS_DIR)).filter((n) => n.endsWith(".md"));
  return Promise.all(
    names.map(async (name) => parseJob(name, await readFile(path.join(JOBS_DIR, name), "utf8"))),
  );
}

/** Throws on a broken file, so a mistake fails the build instead of going live. */
function parseJob(name: string, raw: string): Job {
  const match = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`content/jobs/${name}: must start with details between two --- lines`);

  const details: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) details[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }

  for (const key of ["title", "location", "type", "posted"]) {
    if (!details[key]) throw new Error(`content/jobs/${name}: "${key}:" is missing`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(details.posted)) {
    throw new Error(`content/jobs/${name}: "posted:" must look like 2026-12-25`);
  }

  return {
    slug: name.replace(/\.md$/, ""),
    title: details.title,
    location: details.location,
    type: details.type,
    arrangement: details.arrangement || undefined,
    salary: details.salary || undefined,
    posted: details.posted,
    body: match[2].trim(),
  };
}

// ── Sanity (optional) ───────────────────────────────────────────────────────

/** A `job` document as Sanity returns it. Mirrors `studio/schemaTypes/job.ts`. */
type JobDoc = { _id: string; _createdAt: string } & Partial<
  Record<
    | "title" | "company" | "location" | "jobType" | "workingPattern" | "arrangement"
    | "salary" | "hours" | "reference" | "visaSponsorship" | "description"
    | "responsibilities" | "requirements" | "desirable" | "benefits",
    string | null
  >
>;

const LIVE_JOBS = `*[_type == "job" && (!defined(closingDate) || closingDate >= $today)] {
    _id, _createdAt, title, company, location, jobType, workingPattern,
    arrangement, salary, hours, reference, visaSponsorship, description,
    responsibilities, requirements, desirable, benefits
  }`;

async function sanityJobs(): Promise<Job[]> {
  // en-CA formats as YYYY-MM-DD; London time so a job closes at UK midnight.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
  const docs = await sanityQuery<JobDoc[]>(LIVE_JOBS, { today });
  return (docs ?? []).map((d) => {
    const title = d.title?.trim() || "Vacancy";
    const extra = [
      d.company && `Company: ${d.company}`,
      d.jobType && `Contract: ${d.jobType}`,
      d.hours && `Hours: ${d.hours}`,
      d.visaSponsorship && `Visa sponsorship: ${d.visaSponsorship}`,
      d.reference && `Reference: ${d.reference}`,
    ].filter(Boolean).join("\n");
    return {
      slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${d._id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
      title,
      location: d.location?.trim() || "United Kingdom",
      type: d.workingPattern?.trim() || "Full-Time",
      arrangement: d.arrangement?.trim() || undefined,
      salary: d.salary?.trim() || undefined,
      posted: d._createdAt,
      body: [
        d.description?.trim(),
        section("Key Responsibilities", d.responsibilities),
        section("Requirements", d.requirements),
        section("Desirable", d.desirable),
        section("What We Offer", d.benefits),
        section("Additional Information", extra),
      ].filter(Boolean).join("\n\n"),
    };
  });
}

/** One point per line → a heading and bullet list, dropping pasted-in bullets. */
function section(heading: string, text: string | null | undefined): string {
  const items = (text ?? "")
    .split("\n")
    .map((s) => s.replace(/^\s*[•●▪·*–-]\s+/, "").trim())
    .filter(Boolean);
  return items.length ? `## ${heading}\n\n${items.map((i) => `- ${i}`).join("\n")}` : "";
}
