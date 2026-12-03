import Link from "next/link";
import SectionHead from "./SectionHead";
import { RepoList, FallbackRepoList } from "./RepoList";
import { ArrowUpRightIcon } from "./icons";
import { t, type Locale } from "@/lib/i18n";
import type { ProjectItem } from "@/lib/content";
import type { GithubData } from "@/lib/github";
import { featuredRepos } from "@/lib/repo-curation";

/**
 * Homepage GitHub section: only the featured repositories, in
 * curated order with hand-written names and descriptions, plus a
 * button to the /proyek page with the complete list. Yudhis asked
 * for this on 2026-11-07 (the old section dumped every public repo
 * onto the homepage). When the GitHub API is unreachable the first
 * CMS projects take over so the section is never empty.
 */
export default function GithubProjects({
  locale,
  data,
  fallbackProjects,
}: {
  locale: Locale;
  data: GithubData;
  fallbackProjects: ProjectItem[];
}) {
  const total = data.repos?.length ?? fallbackProjects.length;
  const featured = data.repos
    ? featuredRepos(data.repos, data.repoOverrides)
    : null;

  return (
    <section id="github-projects" className="scroll-mt-24">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <SectionHead
          label={t("githubLabel", locale)}
          title={t("githubFeaturedTitle", locale)}
          intro={t("githubFeaturedIntro", locale)}
        />

        <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-panel shadow-card">
          {featured ? (
            <RepoList
              repos={featured}
              locale={locale}
              overrides={data.repoOverrides}
            />
          ) : (
            <FallbackRepoList
              projects={fallbackProjects.slice(0, 6)}
              locale={locale}
            />
          )}
        </div>

        <p className="mt-8 text-center">
          <Link
            href="/proyek"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-6 py-3 font-mono text-sm font-semibold text-ink shadow-card transition-colors hover:text-flame"
          >
            {t("viewAll", locale)} ({total})
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
        </p>
      </div>
    </section>
  );
}
