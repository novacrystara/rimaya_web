"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import JobRow, { type JobListing } from "@/components/jobs/JobRow";

const field =
  "job-round h-11 w-full min-w-0 border border-[#d0d5dd] bg-white px-3 text-[13px] text-ink placeholder:text-[#667085] focus:border-[#1976d2] md:h-9 md:flex-1";

export default function JobsExplorer({ jobs }: { jobs: JobListing[] }) {
  const [filter, setFilter] = useState({ keyword: "", location: "" });
  const locations = Array.from(new Set(jobs.map((j) => j.location))).sort();

  const shown = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(filter.keyword) &&
      (!filter.location || job.location === filter.location),
  );

  return (
    <>
      <form
        className="bg-[#f2f7fc] px-6 py-8 lg:px-20"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setFilter({
            keyword: String(data.get("keyword")).trim().toLowerCase(),
            location: String(data.get("location")),
          });
        }}
      >
        <div className="flex flex-col gap-3 md:flex-row md:gap-4">
          <input name="keyword" type="text" aria-label="Search by keyword" placeholder="Search by keyword" className={field} />
          <select name="location" aria-label="Select location" defaultValue="" className={field}>
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button
            type="submit"
            className="job-round inline-flex h-11 items-center justify-center gap-2 bg-[#1976d2] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#1565c0] md:h-9"
          >
            <Search className="h-4 w-4" aria-hidden />
            Search
          </button>
        </div>
      </form>

      <div className="px-6 py-14 lg:px-20">
        <h2 className="job-heading inline-block border-b border-[#d0d5dd] pb-3 text-[32px] font-bold leading-[1.2] text-[#212529]">
          Jobs at Rimaya
        </h2>
        <p className="mb-5 mt-4 text-base text-[#667085]" aria-live="polite">
          {`${shown.length} Open ${shown.length === 1 ? "Position" : "Positions"}`}
        </p>

        {shown.map((job) => (
          <JobRow key={job.slug} job={job} />
        ))}

        {shown.length === 0 && (
          <p className="text-sm text-muted">
            {jobs.length === 0 ? "No vacancies are listed right now." : "No jobs match your search."}{" "}
            <Link href="/submit-cv" className="font-medium text-[#1976d2] hover:underline">
              Send us your CV
            </Link>{" "}
            and we&apos;ll be in touch when something fits.
          </p>
        )}
      </div>
    </>
  );
}
