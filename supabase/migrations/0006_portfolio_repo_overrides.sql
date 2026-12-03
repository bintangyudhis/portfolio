-- Portfolio: admin-editable display overrides for GitHub repositories.
--   portfolio_repo_overrides — one row per GitHub repo whose public
--   presentation the admin CMS overrides: display name, description,
--   cover image, featured flag and featured order. The repo list itself
--   keeps coming from the GitHub API; a missing row means the repo
--   renders from GitHub data plus the code curation, exactly as before.
--   RLS is on with a public SELECT policy for anon, mirroring the other
--   six public portfolio content tables; writes go through the service
--   role from the admin API only. The seed rows copy the six pinned
--   repos' curated names and descriptions out of repo-curation.ts so
--   the public pages do not change when this table starts being read.
-- Idempotent: safe to re-run. Applied to the shared `dompetku`
-- database via the tulis repo's Prisma migration
-- 0011_portfolio_repo_overrides (same statements).

begin;

create table if not exists public.portfolio_repo_overrides (
  repo text primary key,
  display_name text,
  description text,
  image_url text,
  featured boolean not null default false,
  sort int
);

alter table public.portfolio_repo_overrides enable row level security;

grant select on public.portfolio_repo_overrides to anon;
grant all on public.portfolio_repo_overrides to service_role;

drop policy if exists anon_read on public.portfolio_repo_overrides;
create policy anon_read on public.portfolio_repo_overrides
  for select to anon using (true);

insert into public.portfolio_repo_overrides (repo, display_name, description, featured, sort) values
  ('menu-digital-saas', 'Menu Digital SaaS: Menu Digital untuk Banyak Toko', 'SaaS menu digital untuk banyak toko, dibangun dengan Laravel 12. Setiap toko mengelola daftar menunya sendiri di dalam satu platform yang sama.', true, 1),
  ('flutter-frontend-laundry', 'Frontend Laundry: Aplikasi Laundry Berbasis Flutter', 'Sisi depan aplikasi laundry yang dibangun dengan Flutter, terhubung ke backend Laravel pendampingnya lewat API.', true, 2),
  ('laravel-backend-laundry', 'Backend Laundry: API Laundry Berbasis Laravel', 'Sisi server aplikasi laundry berbasis Laravel: menyediakan API dan mengelola data untuk aplikasi Flutter pendampingnya.', true, 3),
  ('animequ', 'Animequ: Katalog Anime dan Jadwal Tayang', 'Website informasi anime yang datanya diambil langsung dari AniList: anime yang sedang tayang, peringkat, pencarian per genre, dan halaman detail berisi trailer serta tautan menonton resmi. Untuk judul yang tersedia di Muse Indonesia, videonya bisa diputar langsung di halaman detail.', true, 4),
  ('portfolio', 'Portofolio: Website Portofolio dengan CMS Admin', 'Website portofolio ini sendiri, dibangun dengan Next.js, Tailwind CSS, dan Supabase. Isinya dikelola lewat CMS admin: profil, pengalaman, proyek, keahlian, sertifikasi, dan publikasi.', true, 5),
  ('tulisqu', 'Tulisqu: Catatan Kuliah, Berkas, dan Tugas Harian', 'Aplikasi produktivitas untuk mahasiswa: catatan yang dikelompokkan per mata kuliah, lampiran berkas seperti PDF dan presentasi, tautan referensi yang disimpan beserta judul halamannya, dan daftar tugas harian. Berjalan sebagai aplikasi web yang datanya tersimpan di server.', true, 6)
on conflict (repo) do nothing;

commit;
