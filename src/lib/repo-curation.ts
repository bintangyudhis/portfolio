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

/** Display name and description for one repo, curated when available. */
export function curatedRepo(repo: GithubRepo): {
  name: string;
  description: string | null;
} {
  const o = OVERRIDES[repo.name];
  return o
    ? { name: o.displayName, description: o.description }
    : { name: humanizeRepoName(repo.name), description: repo.description };
}

/** The featured subset of a repo list, in curated order. */
export function featuredRepos(repos: GithubRepo[]): GithubRepo[] {
  const byName = new Map(repos.map((r) => [r.name, r]));
  return FEATURED_REPOS.map((n) => byName.get(n)).filter(
    (r): r is GithubRepo => Boolean(r)
  );
}
