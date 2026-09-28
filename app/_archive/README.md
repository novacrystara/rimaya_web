# `app/_archive/` — parked, not deleted

An underscore-prefixed folder is a **private folder**: Next opts it and every
subfolder out of routing, so nothing in here is reachable as a URL. The code is
kept whole and still type-checks with the rest of the project, so it can be put
back without archaeology.

## `supabase-job-board/`

The job board that read live roles from Supabase (`public.jobs`). Replaced on
the client's instruction by the hosted Manatal careers embed now rendered at
`app/jobs/page.tsx` — see CLAUDE.md §6.

| File here | Was |
| --- | --- |
| `board-page.tsx` | `app/jobs/page.tsx` — filterable board (`JobsExplorer`) |
| `[slug]/page.tsx` | `app/jobs/[slug]/page.tsx` — detail page + apply form + JobPosting schema |

**Still live and untouched** (nothing was deleted, only unlinked):

- `lib/jobs.ts`, `lib/supabase.ts` — the data layer and row → `Job` mapping
- `components/jobs/*` — `JobsExplorer`, `JobCard`, `ApplicationForm`
- `app/api/revalidate/route.ts` — the cache webhook
- the Supabase env vars in `.env` / `.env.example`

### To restore

1. `git mv app/_archive/supabase-job-board/board-page.tsx app/jobs/page.tsx`
   and `git mv app/_archive/supabase-job-board/[slug] "app/jobs/[slug]"`.
2. Delete the iframe page that replaced it.
3. Put back the three places that were unlinked so nothing pointed at the
   now-dead `/jobs/[slug]` routes — each is marked with a
   `NOTE: archived job board` comment:
   - `app/recruitment/page.tsx` — the "Live vacancies" teaser
   - `app/submit-cv/page.tsx` — the live-role count
   - `app/sitemap.ts` — the per-job URLs
