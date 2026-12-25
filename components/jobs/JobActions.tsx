import Link from "next/link";
import type { Job } from "@/lib/jobs";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const button =
  "job-round inline-flex h-9 items-center justify-center whitespace-nowrap px-3.5 text-[13px] font-medium transition-colors";

/** "Refer" opens the visitor's own email app with the job link ready to send. */
export default function JobActions({
  job,
  applyFirst = false,
  className,
}: {
  job: Pick<Job, "slug" | "title">;
  applyFirst?: boolean;
  className?: string;
}) {
  const url = `${site.url}/jobs/${job.slug}`;
  const refer = `mailto:?subject=${encodeURIComponent(`Job at Rimaya: ${job.title}`)}&body=${encodeURIComponent(
    `Hi,\n\nI thought this job might interest you:\n\n${job.title}\n${url}`,
  )}`;

  return (
    <div className={cn("flex shrink-0 gap-2", className)}>
      <a
        href={refer}
        aria-label={`Refer someone to ${job.title}`}
        className={cn(button, "border border-[#d0d5dd] bg-white text-[#333] hover:bg-surface", applyFirst && "order-2")}
      >
        Refer
      </a>
      <Link
        href={`/jobs/${job.slug}#apply`}
        aria-label={`Apply now for ${job.title}`}
        className={cn(button, "bg-[#1976d2] text-white hover:bg-[#1565c0]")}
      >
        Apply now
      </Link>
    </div>
  );
}
