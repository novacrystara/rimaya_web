import Link from "next/link";
import { ArrowRight, Banknote, Clock, MapPin } from "lucide-react";
import type { Job } from "@/lib/jobs";

/** The tall card, for 3-up teasers on a dark band. Lists use `JobRow`. */
export default function JobCard({ job }: { job: Job }) {
  return (
    <Link
      href={`/jobs/${job.slug}`}
      className="group flex h-full flex-col border border-hairline bg-white p-6 transition-shadow duration-200 hover:card-shadow-hover"
    >
      <h3 className="text-lg font-semibold text-ink group-hover:text-action">{job.title}</h3>
      <ul className="mt-4 space-y-2 text-sm text-ink/80">
        <Meta icon={MapPin}>{job.location}</Meta>
        {job.salary && <Meta icon={Banknote}>{job.salary}</Meta>}
        <Meta icon={Clock}>{job.type}</Meta>
      </ul>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-action">
        View &amp; apply
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

function Meta({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="h-4 w-4 shrink-0 text-brand" />
      {children}
    </li>
  );
}
