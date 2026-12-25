import Link from "next/link";
import { Banknote, MapPin } from "lucide-react";
import JobActions from "@/components/jobs/JobActions";
import type { Job } from "@/lib/jobs";

export type JobListing = Pick<Job, "slug" | "title" | "location" | "salary">;

/**
 * One job in the list. Looks like the hosted board it replaced (title link,
 * location, salary, Refer / Apply now) — the client asked for that look to be
 * kept, which is why its blue and rounded buttons differ from the design system.
 */
export default function JobRow({ job }: { job: JobListing }) {
  return (
    <article className="mb-4">
      <div className="flex items-center justify-between gap-6">
        <h3 className="job-heading text-base font-medium leading-tight">
          <Link href={`/jobs/${job.slug}`} className="text-[#1976d2] hover:underline">
            {job.title}
          </Link>
        </h3>
        <JobActions job={job} className="hidden md:flex" />
      </div>
      <ul className="mt-2 space-y-1 text-[13px] leading-[1.5] text-[#667085]">
        <li className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.4} aria-hidden />
          {job.location}
        </li>
        {job.salary && (
          <li className="flex items-center gap-2">
            <Banknote className="h-4 w-4 shrink-0" strokeWidth={1.4} aria-hidden />
            {job.salary}
          </li>
        )}
      </ul>
      <JobActions job={job} className="mt-2 md:hidden [&>a]:h-11 [&>a]:flex-1" />
    </article>
  );
}
