// Item handlers for one repo's presentation override. PUT upserts the
// row in portfolio_repo_overrides (creating it on first save); DELETE
// removes it, which is the admin "reset": the repo goes back to its
// GitHub data plus the code curation.

import { NextRequest, NextResponse } from "next/server";
import { adminDb, afterWrite, badRequest, dbError } from "@/lib/admin-route";
import { invalidateRepoOverridesCache } from "@/lib/repo-overrides";
import {
  isValidRepoName,
  parseRepoOverride,
  repoOverrideToRow,
} from "@/lib/repo-admin";

const INVALID_MESSAGE =
  "Data override tidak valid: periksa nama tampilan, deskripsi, foto, status unggulan, dan urutan.";

function written(): void {
  invalidateRepoOverridesCache();
  afterWrite();
}

export async function PUT(
  req: NextRequest,
  ctx: { params: Promise<{ repo: string }> }
) {
  const { sb, error } = await adminDb();
  if (error) return error;
  const { repo } = await ctx.params;
  const name = decodeURIComponent(repo);
  if (!isValidRepoName(name)) {
    return badRequest("Nama repo tidak valid.");
  }
  const body = await req.json().catch(() => null);
  const item = parseRepoOverride(body);
  if (!item) return badRequest(INVALID_MESSAGE);
  const { error: qError } = await sb
    .from("portfolio_repo_overrides")
    .upsert(repoOverrideToRow(name, item), { onConflict: "repo" });
  if (qError) return dbError(qError.message);
  written();
  return NextResponse.json({ ok: true, item: { repo: name, ...item } });
}

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ repo: string }> }
) {
  const { sb, error } = await adminDb();
  if (error) return error;
  const { repo } = await ctx.params;
  const name = decodeURIComponent(repo);
  if (!isValidRepoName(name)) {
    return badRequest("Nama repo tidak valid.");
  }
  const { data, error: qError } = await sb
    .from("portfolio_repo_overrides")
    .delete()
    .eq("repo", name)
    .select("repo");
  if (qError) return dbError(qError.message);
  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Override untuk repo ini tidak ditemukan." },
      { status: 404 }
    );
  }
  written();
  return NextResponse.json({ ok: true });
}
