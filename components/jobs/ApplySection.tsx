import { Mail } from "lucide-react";
import ApplicationForm from "@/components/jobs/ApplicationForm";
import { canSendEmail } from "@/lib/email";
import { site } from "@/lib/site";

/**
 * The application form — or, until the site can send email, an "apply by email"
 * button that opens the candidate's own email app. Without this the form would
 * only ever show an error. It switches to the form by itself on the first
 * deploy after RESEND_API_KEY is set.
 */
export default function ApplySection(props: {
  role: string;
  slug: string;
  speculative?: boolean;
}) {
  if (canSendEmail()) return <ApplicationForm {...props} />;

  const subject = props.speculative ? "My CV for Rimaya" : `Application: ${props.role}`;
  const body = [
    "Please attach your CV to this email.",
    "",
    "Full name:",
    "Phone:",
    "Town or city:",
    "Right to work in the UK (yes/no):",
    "Notice period:",
    "",
  ].join("\r\n");

  return (
    <div>
      <p className="text-sm leading-relaxed text-ink/85">
        Send your CV by email. Include your full name, phone number, town or city,
        right-to-work status and notice period.
      </p>
      <a
        href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
        className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-action px-7 py-4 text-base font-medium text-white transition-colors hover:bg-action-hover"
      >
        <Mail className="h-5 w-5" aria-hidden />
        {props.speculative ? "Email my CV" : "Apply by email"}
      </a>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Button not opening your email? Write to{" "}
        <strong className="select-all font-semibold text-ink">{site.email}</strong> with the
        subject &ldquo;{subject}&rdquo;.
      </p>
    </div>
  );
}
