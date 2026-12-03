import type { GithubRepo } from "./github";

/**
 * Hand-written presentation for the repositories that best represent
 * Yudhis's work. The GitHub API supplies the raw list; repos named
 * here get a fuller display name and a description written from what
 * the project actually does (Yudhis asked on 2026-11-07 that project
 * names not simply copy the repo slug and that descriptions be
 * fleshed out, in plain words). Everything not listed here keeps its
 * GitHub name and description untouched.
 *
 * The featured list mirrors the repositories pinned on Yudhis's
 * GitHub profile, in pin order (his instruction on 2026-12-03). It is
 * a snapshot: GitHub exposes pins only through the authenticated
 * GraphQL API, so this list is updated by hand when his pins change.
 *
 * Since 2026-12-04 the admin CMS can override all of this per repo
 * (portfolio_repo_overrides, read by ./repo-overrides.ts): display
 * name, description, cover image, featured flag and order. This file
 * is the fallback that keeps the site identical when the table is
 * empty or unreachable.
 */
export const FEATURED_REPOS: string[] = [
  "menu-digital-saas",
  "flutter-frontend-laundry",
  "laravel-backend-laundry",
  "animequ",
  "portfolio",
  "tulisqu",
];

const OVERRIDES: Record<string, { displayName: string; description: string }> = {
  "menu-digital-saas": {
    displayName: "Menu Digital SaaS: Menu Digital untuk Banyak Toko",
    description:
      "SaaS menu digital untuk banyak toko, dibangun dengan Laravel 12. Setiap toko mengelola daftar menunya sendiri di dalam satu platform yang sama.",
  },
  "flutter-frontend-laundry": {
    displayName: "Frontend Laundry: Aplikasi Laundry Berbasis Flutter",
    description:
      "Sisi depan aplikasi laundry yang dibangun dengan Flutter, terhubung ke backend Laravel pendampingnya lewat API.",
  },
  "laravel-backend-laundry": {
    displayName: "Backend Laundry: API Laundry Berbasis Laravel",
    description:
      "Sisi server aplikasi laundry berbasis Laravel: menyediakan API dan mengelola data untuk aplikasi Flutter pendampingnya.",
  },
  portfolio: {
    displayName: "Portofolio: Website Portofolio dengan CMS Admin",
    description:
      "Website portofolio ini sendiri, dibangun dengan Next.js, Tailwind CSS, dan Supabase. Isinya dikelola lewat CMS admin: profil, pengalaman, proyek, keahlian, sertifikasi, dan publikasi.",
  },
  "dompetku-web": {
    displayName: "DompetKu: Pencatat Keuangan Berbasis Web",
    description:
      "Website untuk mencatat keuangan pribadi: pemasukan dan pengeluaran per kategori, anggaran bulanan, pemasukan rutin yang tercatat otomatis, serta impor dan ekspor CSV. Data tersimpan per akun dan bisa dibuka dari browser mana pun.",
  },
  animequ: {
    displayName: "Animequ: Katalog Anime dan Jadwal Tayang",
    description:
      "Website informasi anime yang datanya diambil langsung dari AniList: anime yang sedang tayang, peringkat, pencarian per genre, dan halaman detail berisi trailer serta tautan menonton resmi. Untuk judul yang tersedia di Muse Indonesia, videonya bisa diputar langsung di halaman detail.",
  },
  pendekin: {
    displayName: "Pendekin: Pemendek Tautan dan Analitik Klik",
    description:
      "Layanan pemendek tautan dengan slug yang bisa ditentukan sendiri. Setiap tautan tercatat jumlah kliknya dan ditampilkan di dasbor analitik, lengkap dengan kode QR. Pengguna mendaftar dengan email dan hanya bisa mengelola tautannya sendiri.",
  },
  tulisqu: {
    displayName: "Tulisqu: Catatan Kuliah, Berkas, dan Tugas Harian",
    description:
      "Aplikasi produktivitas untuk mahasiswa: catatan yang dikelompokkan per mata kuliah, lampiran berkas seperti PDF dan presentasi, tautan referensi yang disimpan beserta judul halamannya, dan daftar tugas harian. Berjalan sebagai aplikasi web yang datanya tersimpan di server.",
  },
  "topi-surya-iot": {
    displayName: "Topi Surya IoT: Kipas Topi Bertenaga Panel Surya",
    description:
      "Sistem IoT untuk kipas topi bertenaga panel surya. Dasbor web menampilkan telemetri dari ESP32 secara berkala, menyediakan kendali kipas, dan menyimpan riwayat pengukuran. Repo ini juga berisi firmware ESP32 dan simulator untuk mencoba alur datanya tanpa perangkat asli.",
  },
  "dompetku-app": {
    displayName: "DompetKu Mobile: Aplikasi Android Flutter",
    description:
      "Aplikasi Android pendamping DompetKu versi web, dibangun dengan Flutter. Pengguna masuk dengan akun yang sama dan data keuangannya tersambung ke API DompetKu web, jadi catatan di aplikasi dan di web adalah data yang sama.",
  },
};

/**
 * Turn a raw GitHub repo slug into a readable display name: kebab-case
 * and snake_case become spaced, capitalized words ("gaiden-pos" becomes
 * "Gaiden Pos"). Yudhis asked on 2026-12-03 that project names on the
 * site never show the slug's dashes. Only the display changes; the repo
 * name and its URL stay exactly as they are on GitHub.
 */
export function humanizeRepoName(name: string): string {
  return name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * One row of the portfolio_repo_overrides table: the admin-editable
 * presentation of a single GitHub repo. Every field is optional in
 * effect — a null display name or description falls back to the code
 * curation below, then to the raw GitHub data.
 */
export interface RepoOverride {
  displayName: string | null;
  description: string | null;
  imageUrl: string | null;
  featured: boolean;
  sort: number | null;
}

export type RepoOverrides = Record<string, RepoOverride>;

/**
 * Display name and description for one repo. An admin override wins
 * field by field; without one the code curation applies, and without
 * that the repo renders from its GitHub name and description.
 */
export function curatedRepo(
  repo: GithubRepo,
  override?: RepoOverride
): {
  name: string;
  description: string | null;
} {
  const o = OVERRIDES[repo.name];
  return {
    name: override?.displayName ?? o?.displayName ?? humanizeRepoName(repo.name),
    description:
      override?.description ?? o?.description ?? repo.description,
  };
}

/** Cover image for one repo: only ever set by an admin override. */
export function repoImageUrl(
  repo: GithubRepo,
  override?: RepoOverride
): string | null {
  return override?.imageUrl ?? repo.imageUrl ?? null;
}

/**
 * The featured subset of a repo list. When the overrides table gave
 * at least one repo the featured flag, those repos win, ordered by
 * their override sort (unset sorts last, code order breaks ties).
 * With no featured override at all — an empty or unreadable table —
 * the code list above decides, so the homepage never depends on the
 * table existing.
 */
export function featuredRepos(
  repos: GithubRepo[],
  overrides?: RepoOverrides | null
): GithubRepo[] {
  const byName = new Map(repos.map((r) => [r.name, r]));
  if (overrides) {
    const flagged = Object.entries(overrides)
      .filter(([, o]) => o.featured)
      .sort((a, b) => {
        const sa = a[1].sort ?? Number.MAX_SAFE_INTEGER;
        const sb = b[1].sort ?? Number.MAX_SAFE_INTEGER;
        if (sa !== sb) return sa - sb;
        return FEATURED_REPOS.indexOf(a[0]) - FEATURED_REPOS.indexOf(b[0]);
      })
      .map(([name]) => byName.get(name))
      .filter((r): r is GithubRepo => Boolean(r));
    if (flagged.length > 0) return flagged;
  }
  return FEATURED_REPOS.map((n) => byName.get(n)).filter(
    (r): r is GithubRepo => Boolean(r)
  );
}
