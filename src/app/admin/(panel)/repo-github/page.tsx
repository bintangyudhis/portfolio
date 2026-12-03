"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ApiError,
  DbOff,
  LoadingNote,
  StatusLine,
  TextAreaField,
  TextField,
  api,
  btnDanger,
  btnPrimary,
  btnSmall,
  labelCls,
  type SaveState,
} from "@/components/admin/ui";
import ImageUpload from "@/components/admin/ImageUpload";

interface RepoItem {
  repo: string;
  url: string;
  language: string | null;
  stars: number;
  githubDescription: string | null;
  hasOverride: boolean;
  displayName: string | null;
  description: string | null;
  imageUrl: string | null;
  featured: boolean;
  sort: number | null;
  effectiveName: string;
  effectiveDescription: string | null;
  effectiveImageUrl: string | null;
  effectiveFeatured: boolean;
}

interface EditState {
  repo: string;
  displayName: string;
  description: string;
  imageUrl: string;
  featured: boolean;
  sort: string;
  githubDescription: string | null;
  fallbackName: string;
}

export default function RepoGithubPage() {
  const [items, setItems] = useState<RepoItem[] | null>(null);
  const [overridesError, setOverridesError] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [save, setSave] = useState<SaveState>({ kind: "idle" });

  const load = useCallback(() => {
    api<{ items: RepoItem[]; overridesError: string | null }>(
      "/api/admin/repo-overrides"
    )
      .then(({ items: list, overridesError: warn }) => {
        setItems(list);
        setOverridesError(warn);
      })
      .catch((err: unknown) => setError(err as ApiError));
  }, []);

  useEffect(load, [load]);

  if (error) {
    return error.status === 503 ? (
      <DbOff message={error.message} />
    ) : (
      <p className="border border-flame/60 bg-flame/10 px-3 py-2 text-sm font-medium text-flame">
        {error.message}
      </p>
    );
  }
  if (!items) return <LoadingNote />;

  const set = <K extends keyof EditState>(key: K, value: EditState[K]) =>
    setEditing((e) => (e ? { ...e, [key]: value } : e));

  function startEdit(item: RepoItem) {
    setEditing({
      repo: item.repo,
      displayName: item.displayName ?? "",
      description: item.description ?? "",
      imageUrl: item.imageUrl ?? "",
      featured: item.featured,
      sort: item.sort === null ? "" : String(item.sort),
      githubDescription: item.githubDescription,
      fallbackName: item.effectiveName,
    });
    setSave({ kind: "idle" });
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!editing) return;
    setSave({ kind: "saving" });
    try {
      await api(`/api/admin/repo-overrides/${encodeURIComponent(editing.repo)}`, {
        method: "PUT",
        body: JSON.stringify({
          displayName: editing.displayName,
          description: editing.description,
          imageUrl: editing.imageUrl,
          featured: editing.featured,
          sort: editing.sort.trim() === "" ? null : Number(editing.sort),
        }),
      });
      setSave({ kind: "ok", message: "Override tersimpan." });
      setEditing(null);
      load();
    } catch (err) {
      setSave({
        kind: "error",
        message: err instanceof Error ? err.message : "Gagal menyimpan.",
      });
    }
  }

  async function reset(item: RepoItem) {
    if (
      !window.confirm(
        `Reset tampilan "${item.repo}" ke bawaan GitHub? Nama tampilan, deskripsi, foto, dan status unggulan hasil edit akan dihapus.`
      )
    )
      return;
    try {
      await api(`/api/admin/repo-overrides/${encodeURIComponent(item.repo)}`, {
        method: "DELETE",
      });
      if (editing?.repo === item.repo) setEditing(null);
      load();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Gagal mereset.");
    }
  }

  return (
    <div>
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Repo GitHub</h1>
        <p className="mt-2 leading-relaxed text-faded">
          Semua repo publik dari GitHub, diambil otomatis. Nama tampilan,
          deskripsi, foto sampul, dan status unggulan tiap repo bisa diubah
          di sini; bidang yang dikosongkan kembali ke bawaan GitHub.
        </p>
      </div>

      {overridesError && (
        <p className="mt-4 border border-flame/60 bg-flame/10 px-3 py-2 text-sm font-medium text-flame">
          Tabel override belum bisa dibaca ({overridesError}). Daftar repo
          tetap tampil dari GitHub, tetapi hasil edit belum bisa disimpan
          sampai migrasi tabelnya teraplikasi.
        </p>
      )}

      <div className="mt-6 border-t border-line">
        {items.map((item) => (
          <div
            key={item.repo}
            className="flex flex-wrap items-center gap-3 border-b border-line py-3"
          >
            <div className="min-w-52 flex-1">
              <p className="font-semibold text-ink">
                {item.effectiveName}
                {item.effectiveFeatured && (
                  <span className="ml-2 bg-flame/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-flame">
                    Unggulan
                  </span>
                )}
                {item.hasOverride && (
                  <span className="ml-2 bg-panel px-2 py-0.5 font-mono text-[11px] font-semibold text-faded">
                    Diubah
                  </span>
                )}
              </p>
              <p className="font-mono text-xs text-faded">
                {item.repo}
                {item.language ? ` · ${item.language}` : ""} · ★ {item.stars}
              </p>
              {item.effectiveDescription && (
                <p className="mt-1 line-clamp-2 text-sm text-faded">
                  {item.effectiveDescription}
                </p>
              )}
            </div>
            <button type="button" className={btnSmall} onClick={() => startEdit(item)}>
              Ubah
            </button>
            {item.hasOverride && (
              <button type="button" className={btnDanger} onClick={() => reset(item)}>
                Reset
              </button>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <p className="py-6 text-sm text-faded">
            Daftar repo dari GitHub belum bisa dimuat.
          </p>
        )}
      </div>

      {editing && (
        <form onSubmit={submit} className="mt-8 space-y-4 border border-line p-5">
          <h2 className="font-display text-xl font-semibold text-ink">
            Ubah tampilan: {editing.repo}
          </h2>
          <TextField
            label="Nama tampilan (kosongkan untuk bawaan)"
            value={editing.displayName}
            onChange={(v) => set("displayName", v)}
            placeholder={editing.fallbackName}
            hint="Nama yang tampil di situs. Kosong berarti memakai nama kurasi atau nama repo GitHub."
          />
          <TextAreaField
            label="Deskripsi (kosongkan untuk bawaan)"
            value={editing.description}
            onChange={(v) => set("description", v)}
            rows={4}
            hint={
              editing.githubDescription
                ? `Deskripsi di GitHub saat ini: ${editing.githubDescription}`
                : "Repo ini belum punya deskripsi di GitHub."
            }
          />
          <ImageUpload
            label="Foto sampul (opsional)"
            value={editing.imageUrl}
            onChange={(url) => set("imageUrl", url)}
            purpose="repo-image"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>Status unggulan</span>
              <span className="mt-2 flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={editing.featured}
                  onChange={(e) => set("featured", e.target.checked)}
                />
                Tampilkan di proyek unggulan beranda
              </span>
            </label>
            <TextField
              label="Urutan unggulan (boleh kosong)"
              type="number"
              value={editing.sort}
              onChange={(v) => set("sort", v)}
              hint="Angka kecil tampil lebih dulu."
            />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button type="submit" className={btnPrimary} disabled={save.kind === "saving"}>
              Simpan
            </button>
            <button type="button" className={btnSmall} onClick={() => setEditing(null)}>
              Batal
            </button>
          </div>
          <StatusLine state={save} />
        </form>
      )}
    </div>
  );
}
