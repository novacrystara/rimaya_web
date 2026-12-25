import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, BriefcaseBusiness, Building2, ChevronRight, House, MapPin } from "lucide-react";
import ApplySection from "@/components/jobs/ApplySection";
import JobActions from "@/components/jobs/JobActions";
import JobBody from "@/components/jobs/JobBody";
import { getJob, getJobs, summaryOf, type Job } from "@/lib/jobs";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getJobs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJob((await params).slug);
  if (!job) return { title: "Job not found" };
  return { title: `${job.title} — ${job.location}`, description: summaryOf(job) };
}

export default async function JobDetailPage({ params }: Props) {
  const job = await getJob((await params).slug);
  if (!job) notFound();

  const facts = [
    { icon: MapPin, label: job.location },
    { icon: BriefcaseBusiness, label: job.type },
    { icon: Building2, label: job.arrangement },
    { icon: Banknote, label: job.salary },
  ].filter((f) => f.label);

  return (
    <section className="bg-[#f9fafb] px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema(job)).replace(/</g, "\\u003c") }}
      />

      <div className="job-round mx-auto max-w-[700px] bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.12)] sm:p-8">
        <h1 className="job-heading text-[26px] font-medium leading-[1.2] text-[#101828] sm:text-[32px]">{job.title}</h1>

        <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <ul className="space-y-2 text-base text-[#667085]">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.4} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
          <JobActions job={job} applyFirst />
        </div>

        <hr className="my-6 border-[#c4c8ce]" />
        <Breadcrumb title={job.title} />

        <h2 className="job-heading mb-6 mt-8 text-xl font-medium text-[#212529]">Job Description:</h2>
        <JobBody text={job.body} />
        <JobActions job={job} applyFirst className="mt-6" />
      </div>

      <div
        id="apply"
        className="job-round mx-auto mt-6 max-w-[700px] scroll-mt-24 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.12)] sm:p-8"
      >
        <h2 className="job-heading text-2xl font-medium text-[#101828]">Apply for this job</h2>
        <p className="mb-6 mt-1.5 text-sm text-[#667085]">A few details and your CV. That&apos;s it.</p>
        <ApplySection role={job.title} slug={job.slug} />
      </div>
    </section>
  );
}

function Breadcrumb({ title }: { title: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#344054]">
        <li>
          <Link href="/" aria-label="Home" className="text-[#1565c0]">
            <House className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
          </Link>
        </li>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <li>
          <Link href="/jobs" className="text-[#1565c0] hover:underline">
            Job Openings
          </Link>
        </li>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
  );
}

/** Lets Google list the vacancy in its job search. */
function jobSchema(job: Job) {
  const town = job.location.replace(/,?\s*United Kingdom$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.body.replace(/\*\*|^#+ /gm, "").replace(/\n/g, "<br>"),
    datePosted: job.posted,
    employmentType: /part/i.test(job.type) ? "PART_TIME" : /contract/i.test(job.type) ? "CONTRACTOR" : "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: site.name, sameAs: site.url },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", ...(town && { addressLocality: town }), addressCountry: "GB" },
    },
    ...(job.arrangement?.toLowerCase() === "remote" && {
      jobLocationType: "TELECOMMUTE",
      applicantLocationRequirements: { "@type": "Country", name: "United Kingdom" },
    }),
  };
}
