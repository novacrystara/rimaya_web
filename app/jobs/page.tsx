import type { Metadata } from "next";
import CTASection from "@/components/sections/CTASection";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Jobs",
  description:
    "Browse live vacancies with Rimaya and apply online. Search by keyword and location, then apply with your CV in minutes.",
};

/** The hosted careers board. `include_header=true` keeps its own header and hero. */
const CAREERS_URL = "https://rimaya.careers-page.com/?include_header=true";

/**
 * The job board is a hosted Manatal careers page, embedded whole.
 *
 * ⚠️ This replaced the Supabase-backed board, which is parked (not deleted) in
 * `app/_archive/supabase-job-board/` — see that folder's README to put it back.
 *
 * No `PageHero` here on purpose: the embed ships its own header and hero
 * banner, so ours would stack a second hero directly above theirs. The page is
 * their board plus our footer CTA, so it still ends on a conversion.
 *
 * ⚠️ Height is fixed and deliberate — don't "fix" it by making it taller.
 * The embed sends no resize message (checked: no `postMessage` or
 * iframe-resizer in its markup), so the frame can't size itself. And the
 * embedded page pins its own layout to the frame's height: measured, its
 * content is always `frame height + ~600px` (a min-height filler plus its
 * "Powered by Manatal" footer). So every extra pixel of frame buys an extra
 * pixel of blank white, and a scrollbar remains either way. 1000px is sized to
 * the real content — hero, search, and the vacancy list — at both desktop and
 * phone widths. Revisit only if the live vacancy count grows enough that the
 * list itself needs more room.
 */
export default function JobsPage() {
  return (
    <>
      <section className="bg-white">
        <iframe
          src={CAREERS_URL}
          title={`${site.name} careers — live vacancies`}
          loading="eager"
          className="block h-[1000px] w-full border-0"
        />
      </section>

      {/* Belt and braces: if the frame is blocked (strict privacy settings, an
          extension, a corporate proxy), this is still a way through to the
          board rather than a blank page. */}
      <noscript>
        <p className="bg-surface p-6 text-center text-sm text-muted">
          Can&apos;t see our vacancies?{" "}
          <a
            href={CAREERS_URL}
            className="font-medium text-action hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open the job board in a new tab
          </a>
          .
        </p>
      </noscript>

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
