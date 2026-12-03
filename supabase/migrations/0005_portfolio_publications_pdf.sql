-- Portfolio: optional PDF file per publication.
--   pdf_url — public URL of the paper's PDF, uploaded from the admin
--   CMS into the portfolio-media bucket. Nullable: most publications
--   have no PDF attached.
-- Idempotent: safe to re-run. Applied to the shared `dompetku`
-- database via the tulis repo's Prisma migration
-- 0010_portfolio_publications_pdf (same statement).

begin;

alter table public.portfolio_publications
  add column if not exists pdf_url text;

commit;
