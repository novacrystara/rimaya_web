/**
 * Minimal, typed access to Sanity's query API.
 *
 * Deliberately plain `fetch` rather than `@sanity/client`: the site only ever
 * *reads* published documents on the server, and going through Next's `fetch`
 * gives us its data cache for free — every call is tagged so a publish can
 * refresh the board on demand (see `app/api/revalidate/route.ts`) and otherwise
 * refreshes on a timer.
 *
 * The project ID and dataset name are public identifiers, not secrets. The
 * dataset is public too, and needs no token: `perspective=published` keeps
 * drafts out.
 */

export const JOBS_CACHE_TAG = "jobs";

/** Seconds between background refreshes when nothing triggers a revalidate. */
export const JOBS_REVALIDATE_SECONDS = 60;

/** Pins Sanity's API behaviour. Any past date works; changing it is an upgrade. */
const API_VERSION = "2025-02-19";

/**
 * Run a GROQ query.
 *
 * Returns `null` when Sanity isn't configured — it's optional, and the board
 * then shows only the jobs in `content/jobs/`. When it *is* configured, a failed request **throws**
 * on purpose: Next then keeps serving the last good page instead of caching an
 * empty board over it, and a broken build leaves the previous deploy live.
 */
export async function sanityQuery<T>(
  query: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  const projectId = process.env.SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET || "production";
  if (!projectId) return null;

  const search = new URLSearchParams({ query, perspective: "published" });
  for (const [key, value] of Object.entries(params)) {
    search.set(`$${key}`, JSON.stringify(value));
  }

  const res = await fetch(
    `https://${projectId}.api.sanity.io/v${API_VERSION}/data/query/${dataset}?${search}`,
    { next: { revalidate: JOBS_REVALIDATE_SECONDS, tags: [JOBS_CACHE_TAG] } },
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`[sanity] HTTP ${res.status}: ${body.slice(0, 300)}`);
  }

  return ((await res.json()) as { result: T }).result;
}
