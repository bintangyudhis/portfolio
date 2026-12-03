// Server-side reader for portfolio_repo_overrides, the admin-editable
// presentation layer over the GitHub repo list (migration 0006).
//
// Reads go through the anon client: the table carries the same public
// SELECT policy as the other portfolio content tables. Any failure —
// table not migrated yet, Supabase unreachable — returns null and the
// callers fall back to the code curation in ./repo-curation.ts, so the
// public pages render exactly as they did before this table existed.

import { getAnonClient } from "./supabase";
import type { RepoOverride, RepoOverrides } from "./repo-curation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

function mapRow(r: Row): RepoOverride {
  return {
    displayName:
      typeof r.display_name === "string" && r.display_name ? r.display_name : null,
    description:
      typeof r.description === "string" && r.description ? r.description : null,
    imageUrl:
      typeof r.image_url === "string" && r.image_url ? r.image_url : null,
    featured: r.featured === true,
    sort: typeof r.sort === "number" ? r.sort : null,
  };
}

// Small in-process cache, same pattern and TTL as the content cache in
// ./db.ts; the admin API invalidates it after every write.
let cache: { at: number; data: RepoOverrides | null } | null = null;
const CACHE_MS = 300_000;

/** Drop the in-process overrides cache (called by the admin API after a write). */
export function invalidateRepoOverridesCache(): void {
  cache = null;
}

/**
 * All overrides keyed by GitHub repo name, or null when the table
 * cannot be read at all. An empty object means the table read fine
 * and simply has no rows yet.
 */
export async function getRepoOverrides(): Promise<RepoOverrides | null> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.data;
  }
  let data: RepoOverrides | null = null;
  const sb = getAnonClient();
  if (sb) {
    try {
      const { data: rows, error } = await sb
        .from("portfolio_repo_overrides")
        .select("repo, display_name, description, image_url, featured, sort");
      if (!error && rows) {
        data = {};
        for (const r of rows as Row[]) {
          if (typeof r.repo === "string" && r.repo) {
            data[r.repo] = mapRow(r);
          }
        }
      }
    } catch {
      data = null;
    }
  }
  cache = { at: Date.now(), data };
  return data;
}
