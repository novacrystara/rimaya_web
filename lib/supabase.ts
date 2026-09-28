/**
 * Minimal, typed access to the Supabase REST layer (PostgREST).
 *
 * Deliberately plain `fetch` rather than `@supabase/supabase-js`: the site only
 * ever *reads* public rows on the server, and going through Next's `fetch`
 * gives us its data cache for free — every call is tagged so a publish in the
 * Supabase dashboard can invalidate the board on demand (see
 * `app/api/revalidate/route.ts`) and otherwise refreshes on a timer.
 *
 * The anon/publishable key is designed to be public; Row Level Security on the
 * table decides what it can see (only `published` rows should be readable).
 * Never put the service-role key in a `NEXT_PUBLIC_*` variable.
 */

export const JOBS_CACHE_TAG = "jobs";

/** Seconds between background refreshes when nothing triggers a revalidate. */
export const JOBS_REVALIDATE_SECONDS = 60;

function config(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

/**
 * GET `/rest/v1/{table}?{query}` and parse the JSON body.
 *
 * Returns `null` (never throws) when Supabase isn't configured or the request
 * fails, so a build or a page render degrades to an empty board rather than a
 * 500. The failure is logged loudly — an empty board in production is lost
 * candidates, so it must not be silent.
 */
export async function supabaseSelect<T>(
  table: string,
  query: URLSearchParams,
): Promise<T[] | null> {
  const cfg = config();
  if (!cfg) {
    console.error(
      "[supabase] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set — the job board will render empty.",
    );
    return null;
  }

  const url = `${cfg.url}/rest/v1/${table}?${query.toString()}`;

  try {
    const res = await fetch(url, {
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: "application/json",
      },
      next: { revalidate: JOBS_REVALIDATE_SECONDS, tags: [JOBS_CACHE_TAG] },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[supabase] ${table} → HTTP ${res.status}: ${body.slice(0, 300)}`);
      return null;
    }

    return (await res.json()) as T[];
  } catch (err) {
    console.error(`[supabase] ${table} request failed:`, err);
    return null;
  }
}
