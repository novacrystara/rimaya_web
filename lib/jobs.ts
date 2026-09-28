// The job board's single data source, now backed by Supabase (`public.jobs`).
//
// The `Job` type is the contract every component was already written against.
// The database row is a different, richer shape, so this module owns the
// mapping in one place — components never see a raw row. Pages call
// `getJobs()` / `getJob(slug)`; both are cached through Next's fetch cache
// (see `lib/supabase.ts`) so the board is fast and refreshes on its own.

import { supabaseSelect } from "@/lib/supabase";

/**
 * What the site renders. Optional fields are optional in the data too, and
 * every consumer already guards them — a job missing a salary simply shows no
 * salary badge.
 */
export interface Job {
  slug: string;
  title: string;
  company: string;
  location: string;
  /** Contract type as posted — "Permanent", "Contract", "Temporary", … Drives the filter chips. */
  type: string;
  /** "Full-time" / "Part-time" as posted. */
  workingPattern?: string;
  /** "On-site" / "Hybrid" / "Remote" as posted. */
  arrangement?: string;
  /** Convenience flag for the "Remote only" filter and badge. */
  remote: boolean;
  /** Display string, already formatted (e.g. "£30,000 – £38,000 per year"). */
  salary?: string;
  postedISO: string;
  closingISO?: string;
  hours?: string;
  reference?: string;
  visaSponsorship?: string;
  featured: boolean;
  /** Category / sector — searchable and shown as a neutral badge. */
  sector: string;
  summary: string;
  description: string[];
  responsibilities: string[];
  requirements: string[];
  /** "Nice to have" — rendered only when present. */
  desirable: string[];
  benefits: string[];
  rightToWork?: string;
  equalOpportunities?: string;
  howToApply?: string;
}

/** The `public.jobs` row as Supabase returns it. Only the columns we read. */
interface JobRow {
  id: string;
  slug: string;
  status: string;
  featured: boolean | null;
  title: string;
  company: string | null;
  location: string | null;
  work_arrangement: string | null;
  category: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_period: string | null;
  salary_text: string | null;
  salary_hidden: boolean | null;
  job_type: string | null;
  working_pattern: string | null;
  hours: string | null;
  closing_date: string | null;
  visa_sponsorship: string | null;
  reference: string | null;
  summary: string | null;
  about_role: string | null;
  responsibilities: string[] | null;
  requirements_essential: string[] | null;
  requirements_desirable: string[] | null;
  benefits: string[] | null;
  right_to_work: string | null;
  equal_opportunities: string | null;
  how_to_apply: string | null;
  published_at: string | null;
  created_at: string;
}

const COLUMNS = [
  "id",
  "slug",
  "status",
  "featured",
  "title",
  "company",
  "location",
  "work_arrangement",
  "category",
  "salary_min",
  "salary_max",
  "salary_period",
  "salary_text",
  "salary_hidden",
  "job_type",
  "working_pattern",
  "hours",
  "closing_date",
  "visa_sponsorship",
  "reference",
  "summary",
  "about_role",
  "responsibilities",
  "requirements_essential",
  "requirements_desirable",
  "benefits",
  "right_to_work",
  "equal_opportunities",
  "how_to_apply",
  "published_at",
  "created_at",
].join(",");

/**
 * The live-board query, shared by the list and the detail lookup so both agree
 * on what "live" means: published, and either open-ended or not yet past its
 * closing date. Featured roles first, then newest — which is also what decides
 * the three teaser cards on the homepage.
 */
function liveQuery(): URLSearchParams {
  const today = new Date().toISOString().slice(0, 10);
  const q = new URLSearchParams();
  q.set("select", COLUMNS);
  q.set("status", "eq.published");
  q.set("or", `(closing_date.is.null,closing_date.gte.${today})`);
  q.append("order", "featured.desc");
  q.append("order", "published_at.desc.nullslast");
  q.append("order", "created_at.desc");
  return q;
}

/** All live roles, in display order. Empty (never throws) if the DB is unreachable. */
export async function getJobs(): Promise<Job[]> {
  const rows = await supabaseSelect<JobRow>("jobs", liveQuery());
  return (rows ?? []).map(toJob);
}

/** One live role by slug, or `undefined` (which pages turn into a 404). */
export async function getJob(slug: string): Promise<Job | undefined> {
  const q = liveQuery();
  q.set("slug", `eq.${slug}`);
  q.set("limit", "1");
  const rows = await supabaseSelect<JobRow>("jobs", q);
  const row = rows?.[0];
  return row ? toJob(row) : undefined;
}

// ── Row → Job ───────────────────────────────────────────────────────────────

function toJob(r: JobRow): Job {
  const arrangement = clean(r.work_arrangement);
  return {
    slug: r.slug,
    title: r.title,
    company: clean(r.company) ?? "Rimaya client",
    location: clean(r.location) ?? "United Kingdom",
    type: clean(r.job_type) ?? "Permanent",
    workingPattern: clean(r.working_pattern),
    arrangement,
    remote: arrangement?.toLowerCase() === "remote",
    salary: formatSalary(r),
    postedISO: r.published_at ?? r.created_at,
    closingISO: clean(r.closing_date),
    hours: clean(r.hours),
    reference: clean(r.reference),
    visaSponsorship: clean(r.visa_sponsorship),
    featured: Boolean(r.featured),
    sector: clean(r.category) ?? "General",
    summary: clean(r.summary) ?? paragraphs(r.about_role)[0] ?? "",
    description: paragraphs(r.about_role),
    responsibilities: list(r.responsibilities),
    requirements: list(r.requirements_essential),
    desirable: list(r.requirements_desirable),
    benefits: list(r.benefits),
    rightToWork: clean(r.right_to_work),
    equalOpportunities: clean(r.equal_opportunities),
    howToApply: clean(r.how_to_apply),
  };
}

/** Trim, and treat "" as absent — the dashboard saves empty strings, not nulls. */
function clean(v: string | null | undefined): string | undefined {
  const s = v?.trim();
  return s ? s : undefined;
}

function list(v: string[] | null | undefined): string[] {
  return (v ?? []).map((s) => s.trim()).filter(Boolean);
}

/** A long text field → paragraphs, splitting on blank lines. */
function paragraphs(v: string | null | undefined): string[] {
  return (v ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const periodLabel: Record<string, string> = {
  year: "per year",
  annum: "per year",
  month: "per month",
  week: "per week",
  day: "per day",
  hour: "per hour",
};

/**
 * Salary display: an explicit `salary_text` wins (it's what the poster chose to
 * say), otherwise the numeric range is formatted; hidden salaries show nothing
 * rather than "Competitive" — an invented word is worse than an absent badge.
 */
function formatSalary(r: JobRow): string | undefined {
  if (r.salary_hidden) return undefined;
  const text = clean(r.salary_text);
  if (text) return text;

  const min = r.salary_min ?? undefined;
  const max = r.salary_max ?? undefined;
  if (min == null && max == null) return undefined;

  const period = r.salary_period ? periodLabel[r.salary_period.toLowerCase()] : undefined;
  const suffix = period ? ` ${period}` : "";

  if (min != null && max != null && min !== max) {
    return `${gbp.format(min)} – ${gbp.format(max)}${suffix}`;
  }
  const single = (min ?? max) as number;
  return min != null && max == null
    ? `From ${gbp.format(single)}${suffix}`
    : `${gbp.format(single)}${suffix}`;
}

// ── Display helpers ─────────────────────────────────────────────────────────

export function formatPosted(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const formatClosing = formatPosted;

/** Distinct contract types present in a set of jobs, in first-seen order — the filter chips. */
export function jobTypesIn(jobs: Job[]): string[] {
  return Array.from(new Set(jobs.map((j) => j.type)));
}
