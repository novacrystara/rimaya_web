import type { Metadata } from "next";
import PageHero from "@/components/sections/PageHero";
import CTASection from "@/components/sections/CTASection";
import JobsExplorer from "@/components/jobs/JobsExplorer";
import { getJobs } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Jobs",
  description:
    "Browse live vacancies with Rimaya. Search by keyword and location, then apply online and upload your CV in minutes.",
};

export default async function JobsPage() {
  // Only what the list shows — the descriptions stay on the server.
  const jobs = (await getJobs()).map(({ slug, title, location, salary }) => ({
    slug,
    title,
    location,
    salary,
  }));

  return (
    <>
      <PageHero
        breadcrumb="Jobs"
        eyebrow="Live vacancies"
        title="Find your next role."
        intro="Browse our current openings and apply online in minutes, CV upload included. New roles are added regularly."
      />

      <section className="bg-white">
        <JobsExplorer jobs={jobs} />
      </section>

      <CTASection
        eyebrow="Employers"
        title="Hiring instead?"
        intro="If you're a business looking for reliable people, we can help you fill roles fast with vetted candidates."
        primaryLabel="Request talent"
        primaryHref="/contact?intent=hire"
        secondaryLabel="About Rimaya"
        secondaryHref="/about"
      />
    </>
  );
}
