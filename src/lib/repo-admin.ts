// Shared plumbing for the /api/admin/repo-overrides routes: payload
// validation and the row shape of portfolio_repo_overrides. The public
// read path lives in ./repo-overrides.ts; writes go through the
// service-role client handed out by adminDb().

import type { RepoOverride } from "./repo-curation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

/** GitHub repo names: letters, digits, dot, underscore, hyphen. */
const REPO_NAME = /^[A-Za-z0-9._-]{1,100}$/;

export function isValidRepoName(name: string): boolean {
  return REPO_NAME.test(name) && name !== "." && name !== "..";
}

function optText(value: unknown, max: number): string | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return undefined;
  const v = value.trim();
  if (v.length > max) return undefined;
  return v === "" ? null : v;
}

/**
 * Validate an override payload from the admin form. Returns the
 * normalized fields, or null when anything is malformed. Empty
 * strings become null (the field then falls back to GitHub/curation).
 */
export function parseRepoOverride(body: unknown): RepoOverride | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Row;
  const displayName = optText(b.displayName, 200);
  const description = optText(b.description, 2000);
  const imageUrl = optText(b.imageUrl, 1000);
  if (displayName === undefined || description === undefined || imageUrl === undefined) {
    return null;
  }
  if (imageUrl !== null && !/^https?:\/\//i.test(imageUrl)) return null;
  if (typeof b.featured !== "boolean") return null;
  let sort: number | null = null;
  if (b.sort !== null && b.sort !== undefined && b.sort !== "") {
    if (typeof b.sort !== "number" || !Number.isInteger(b.sort)) return null;
    sort = b.sort;
  }
  return { displayName, description, imageUrl, featured: b.featured, sort };
}

export function repoOverrideToRow(repo: string, o: RepoOverride): Row {
  return {
    repo,
    display_name: o.displayName,
    description: o.description,
    image_url: o.imageUrl,
    featured: o.featured,
    sort: o.sort,
  };
}

export function rowToRepoOverride(r: Row): RepoOverride {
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
