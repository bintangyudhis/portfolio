import type { Metadata } from "next";
import Link from "next/link";
import SectionHead from "@/components/SectionHead";
import { RepoList, FallbackRepoList } from "@/components/RepoList";
import { getPortfolioContent } from "@/lib/db";
import { getGithubData } from "@/lib/github";
import { getLocale } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Semua Proyek di GitHub · Bintang Yudhistira",
  description:
    "Setiap repositori publik di GitHub Bintang Yudhistira, dari yang paling baru diperbarui.",
};

/**
 * All-projects page: every public GitHub repository in the same row
 * list the homepage section uses for its featured subset. Reached
 * from the "Lihat semua" links on the homepage.
 */
export default async function ProyekPage() {
  const locale = await getLocale();
  const [content, github] = await Promise.all([
    getPortfolioContent(),
    getGithubData(),
  ]);

  return (
    <section>
      <div className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <Link
          href="/"
          className="font-mono text-sm font-semibold text-flame transition-opacity hover:opacity-80"
        >
          ← {t("backHome", locale)}
        </Link>

        <div className="mt-8">
          <SectionHead
            label={t("githubLabel", locale)}
            title={t("githubProjectsTitle", locale)}
            intro={t("githubProjectsIntro", locale)}
          />
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-panel shadow-card">
          {github.repos ? (
            <RepoList
              repos={github.repos}
              locale={locale}
              overrides={github.repoOverrides}
            />
          ) : (
            <FallbackRepoList projects={content.projects} locale={locale} />
          )}
        </div>
      </div>
    </section>
  );
}
