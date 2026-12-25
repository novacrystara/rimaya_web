import { defineField, defineType } from "sanity";

/**
 * One vacancy. The website reads these fields in `lib/jobs.ts` — rename one
 * here and it must be renamed there too.
 *
 * Written for a non-technical poster: only what a listing can't do without is
 * required, there's no URL slug to generate (the site builds it), and lists
 * are "one per line" so a job description can be pasted straight in.
 *
 * ⚠️ The dataset is public. Never add applicant details or private notes here.
 */
export const job = defineType({
  name: "job",
  title: "Job",
  type: "document",
  groups: [
    { name: "main", title: "Main details", default: true },
    { name: "extra", title: "Extra details (optional)" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Job title",
      type: "string",
      group: "main",
      validation: (r) => r.required().max(120),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      group: "main",
      description: "Town or city, e.g. Romford",
      validation: (r) => r.required().max(120),
    }),
    defineField({
      name: "jobType",
      title: "Job type",
      type: "string",
      group: "main",
      options: { list: ["Permanent", "Contract", "Temporary"], layout: "radio", direction: "horizontal" },
      initialValue: "Permanent",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "workingPattern",
      title: "Full-time or part-time",
      type: "string",
      group: "main",
      options: { list: ["Full-time", "Part-time"], layout: "radio", direction: "horizontal" },
      initialValue: "Full-time",
    }),
    defineField({
      name: "arrangement",
      title: "Where they work",
      type: "string",
      group: "main",
      options: { list: ["On-site", "Hybrid", "Remote"], layout: "radio", direction: "horizontal" },
      initialValue: "On-site",
    }),
    defineField({
      name: "salary",
      title: "Salary",
      type: "string",
      group: "main",
      description: "Shown exactly as typed, e.g. £40,000 – £50,000 per year. Leave empty to hide it.",
      validation: (r) => r.max(80),
    }),
    defineField({
      name: "closingDate",
      title: "Closing date",
      type: "date",
      group: "main",
      options: { dateFormat: "DD/MM/YYYY" },
      description: "The job leaves the website after this date. Leave empty to keep it up until you unpublish it.",
    }),
    defineField({
      name: "description",
      title: "About the job",
      type: "text",
      rows: 8,
      group: "main",
      description: "Leave an empty line between paragraphs.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "responsibilities",
      title: "What they'll do",
      type: "text",
      rows: 6,
      group: "main",
      description: "One point per line.",
    }),
    defineField({
      name: "requirements",
      title: "What you're looking for",
      type: "text",
      rows: 6,
      group: "main",
      description: "One point per line.",
    }),
    defineField({
      name: "benefits",
      title: "What's on offer",
      type: "text",
      rows: 4,
      group: "main",
      description: "One point per line.",
    }),
    defineField({
      name: "company",
      title: "Company name",
      type: "string",
      group: "extra",
      description: 'Leave empty to show "Rimaya client".',
    }),
    defineField({
      name: "sector",
      title: "Sector",
      type: "string",
      group: "extra",
      description: "e.g. Accounting, IT, Care",
    }),
    defineField({
      name: "summary",
      title: "Short summary",
      type: "text",
      rows: 2,
      group: "extra",
      description: "One or two sentences for the job list. Leave empty to use the first paragraph.",
      validation: (r) => r.max(300),
    }),
    defineField({
      name: "desirable",
      title: "Nice to have",
      type: "text",
      rows: 4,
      group: "extra",
      description: "One point per line.",
    }),
    defineField({
      name: "hours",
      title: "Hours",
      type: "string",
      group: "extra",
      description: "e.g. 37.5 hours, Monday to Friday",
    }),
    defineField({
      name: "visaSponsorship",
      title: "Visa sponsorship",
      type: "string",
      group: "extra",
      options: { list: ["Available", "Not available"], layout: "radio", direction: "horizontal" },
    }),
    defineField({
      name: "reference",
      title: "Reference number",
      type: "string",
      group: "extra",
    }),
    defineField({
      name: "featured",
      title: "Show at the top of the list",
      type: "boolean",
      group: "extra",
      initialValue: false,
    }),
  ],
  orderings: [
    { title: "Newest first", name: "newest", by: [{ field: "_createdAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", location: "location", closing: "closingDate" },
    prepare: ({ title, location, closing }) => ({
      title: title || "Untitled job",
      subtitle: [location, closing && `closes ${closing}`].filter(Boolean).join(" · "),
    }),
  },
});
