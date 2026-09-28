import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { JOBS_CACHE_TAG } from "@/lib/supabase";

/**
 * On-demand refresh of the job board.
 *
 * Every Supabase read is tagged `jobs` and refreshes on a timer anyway, so
 * this is an accelerator, not a requirement: point a Supabase Database Webhook
 * (Database → Webhooks → on INSERT/UPDATE/DELETE of `public.jobs`) at
 * `POST /api/revalidate?secret=…` and a role you publish is live within
 * seconds instead of at the next timed refresh.
 *
 * Guarded by `REVALIDATE_SECRET`; with no secret configured the route refuses
 * rather than letting anyone on the internet churn the cache.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "REVALIDATE_SECRET is not configured." },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const provided =
    url.searchParams.get("secret") ?? request.headers.get("x-revalidate-secret");

  if (provided !== secret) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  // "max" = stale-while-revalidate: visitors keep getting the cached board
  // while the fresh one is fetched, so a publish never causes a slow request.
  revalidateTag(JOBS_CACHE_TAG, "max");

  return NextResponse.json({ revalidated: true, tag: JOBS_CACHE_TAG, at: new Date().toISOString() });
}
