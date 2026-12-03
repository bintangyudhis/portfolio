// Merged view for the admin "Repo GitHub" page: every public repo
// from the GitHub API, its raw override row (when one exists), and the
// effective presentation the public site shows. Reading the overrides
// is best-effort: when the table is not there yet the page still lists
// the repos, with a warning the UI surfaces.

import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin-route";
import { getGithubData } from "@/lib/github";
import {
  curatedRepo,
  featuredRepos,
  type RepoOverrides,
} from "@/lib/repo-curation";
import { rowToRepoOverride } from "@/lib/repo-admin";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export async function GET() {
  const { sb, error } = await adminDb();
  if (error) return error;

  const github = await getGithubData();

  const overrides: RepoOverrides = {};
  let overridesError: string | null = null;
  const { data, error: qError } = await sb
    .from("portfolio_repo_overrides")
    .select("repo, display_name, description, image_url, featured, sort");
  if (qError) {
    overridesError = qError.message;
  } else {
    for (const r of (data ?? []) as Row[]) {
      if (typeof r.repo === "string" && r.repo) {
        overrides[r.repo] = rowToRepoOverride(r);
      }
    }
  }

  const repos = github.repos ?? [];
  const featuredNames = new Set(
    featuredRepos(repos, overrides).map((r) => r.name)
  );

  const items = repos.map((r) => {
    const override = overrides[r.name] ?? null;
    const shown = curatedRepo(r, override ?? undefined);
    return {
      repo: r.name,
      url: r.url,
      language: r.language,
      stars: r.stars,
      githubDescription: r.description,
      hasOverride: override !== null,
      displayName: override?.displayName ?? null,
      description: override?.description ?? null,
      imageUrl: override?.imageUrl ?? null,
      featured: override?.featured ?? false,
      sort: override?.sort ?? null,
      effectiveName: shown.name,
      effectiveDescription: shown.description,
      effectiveImageUrl: override?.imageUrl ?? r.imageUrl ?? null,
      effectiveFeatured: featuredNames.has(r.name),
    };
  });

  return NextResponse.json({ items, overridesError });
}
