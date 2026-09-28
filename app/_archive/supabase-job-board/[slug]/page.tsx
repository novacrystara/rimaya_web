import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Briefcase,
  Wifi,
  Building2,
  Banknote,
  CalendarDays,
  CalendarClock,
  Clock,
  Hash,
  Globe,
  ChevronLeft,
  CheckCircle2,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import ApplicationForm from "@/components/jobs/ApplicationForm";
import { getJobs, getJob, formatPosted, formatClosing } from "@/lib/jobs";
import { site } from "@/lib/site";

// Pre-render every role that's live at build time; anything published after
// that is rendered on first visit (dynamicParams is on by default) and then
// cached like the rest, refreshing on the same schedule as the board.
export async function generateStaticParams() {
  const jobs = await getJobs();
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) return { title: "Job not found" };
  return {
    title: `${job.title} — ${job.location}`,
    description: job.summary,
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  const jobSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [...job.description, ...job.responsibilities].join(" "),
    datePosted: job.postedISO,
    ...(job.closingISO && { validThrough: job.closingISO }),
    employmentType: schemaEmploymentType(job.type, job.workingPattern),
    ...(job.reference && { identifier: { "@type": "PropertyValue", name: site.name, value: job.reference } }),
    hiringOrganization: {
      "@type": "Organization",
      name: site.name,
      sameAs: site.url,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location,
        addressCountry: "GB",
      },
    },
    ...(job.remote && { jobLocationType: "TELECOMMUTE" }),
  };

  const meta = [
    { icon: MapPin, label: job.location },
    { icon: Briefcase, label: job.workingPattern ? `${job.type} · ${job.workingPattern}` : job.type },
    ...(job.salary ? [{ icon: Banknote, label: job.salary }] : []),
    ...(job.arrangement && job.arrangement.toLowerCase() !== "on-site"
      ? [{ icon: job.remote ? Wifi : Building2, label: job.arrangement }]
      : []),
    { icon: CalendarDays, label: `Posted ${formatPosted(job.postedISO)}` },
  ];

  // The facts a candidate checks before reading a word of the description.
  // Lives beside the form so the answer to "can I even apply?" is never more
  // than a glance from the button.
  const facts = [
    ...(job.closingISO ? [{ icon: CalendarClock, label: "Closing date", value: formatClosing(job.closingISO) }] : []),
    ...(job.hours ? [{ icon: Clock, label: "Hours", value: job.hours }] : []),
    ...(job.visaSponsorship ? [{ icon: Globe, label: "Visa sponsorship", value: job.visaSponsorship }] : []),
    ...(job.reference ? [{ icon: Hash, label: "Reference", value: job.reference }] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema) }}
      />

      {/* Header */}
      <section className="bg-hero-wash border-b border-hairline">
        <Container className="py-12 sm:py-14">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-action hover:text-action-hover"
          >
            <ChevronLeft className="h-4 w-4" />
            All jobs
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="border border-action/30 bg-action/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-action">
              {job.type}
            </span>
            <span className="border border-hairline bg-white px-3 py-1 text-xs font-medium text-muted">
              {job.sector}
            </span>
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {job.title}
          </h1>
          <p className="mt-2 text-base text-muted">{job.company}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/80">
            {meta.map((m, i) => (
              <li key={i} className="flex items-center gap-2">
                <m.icon className="h-4 w-4 text-muted" />
                {m.label}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Body */}
      <section className="bg-white py-14 sm:py-16">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
            {/* Description */}
            <Reveal className="max-w-2xl">
              <div className="space-y-4">
                {job.description.map((p, i) => (
                  <p key={i} className="text-base leading-relaxed text-ink/85">
                    {p}
                  </p>
                ))}
              </div>

              <Block title="What you'll do" items={job.responsibilities} />
              <Block title="What we're looking for" items={job.requirements} />
              <Block title="Nice to have" items={job.desirable} />
              <Block title="What's on offer" items={job.benefits} />

              {(job.rightToWork || job.equalOpportunities) && (
                <div className="mt-9 space-y-3 border-t border-hairline pt-6 text-sm leading-relaxed text-muted">
                  {job.rightToWork && <p>{job.rightToWork}</p>}
                  {job.equalOpportunities && <p>{job.equalOpportunities}</p>}
                </div>
              )}

              <div className="mt-10 border border-hairline bg-surface p-6">
                <p className="text-sm text-muted">
                  Not quite the right role?{" "}
                  <Link href="/jobs" className="font-medium text-action hover:underline">
                    Browse all our vacancies
                  </Link>{" "}
                  or send us your CV anyway — we&apos;ll keep you in mind.
                </p>
              </div>
            </Reveal>

            {/* Apply */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className="border border-hairline bg-white p-6 card-shadow sm:p-7">
                <h2 className="text-xl font-semibold text-ink">Apply for this role</h2>
                <p className="mt-1.5 text-sm text-muted">
                  {job.howToApply ?? "A few details and your CV — that's it."}
                </p>

                {facts.length > 0 && (
                  <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-hairline py-4">
                    {facts.map((f) => (
                      <div key={f.label} className="flex items-start gap-2">
                        <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <div className="min-w-0">
                          <dt className="text-[11px] uppercase tracking-wider text-muted">{f.label}</dt>
                          <dd className="text-sm font-medium text-ink">{f.value}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-6">
                  <ApplicationForm role={job.title} slug={job.slug} />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

/**
 * schema.org employmentType from the two DB fields. Google's accepted values
 * are FULL_TIME, PART_TIME, CONTRACTOR, TEMPORARY, INTERN, VOLUNTEER, PER_DIEM,
 * OTHER — a "Permanent · Full-time" post is FULL_TIME, a contract is CONTRACTOR.
 */
function schemaEmploymentType(type: string, pattern?: string): string[] {
  const out: string[] = [];
  const t = type.toLowerCase();
  const p = pattern?.toLowerCase() ?? "";
  if (t.includes("contract") || t.includes("freelance")) out.push("CONTRACTOR");
  else if (t.includes("temp")) out.push("TEMPORARY");
  else if (t.includes("intern") || t.includes("apprentice")) out.push("INTERN");
  if (p.includes("part")) out.push("PART_TIME");
  else if (p.includes("full") || out.length === 0) out.push("FULL_TIME");
  return out;
}

function Block({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-9">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm text-ink/85">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-action" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
