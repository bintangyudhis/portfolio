import Image from "next/image";
import { StarIcon } from "./icons";
import { pick, type Locale } from "@/lib/i18n";
import type { ProjectItem } from "@/lib/content";
import type { GithubRepo } from "@/lib/github";
import {
  curatedRepo,
  repoImageUrl,
  type RepoOverrides,
} from "@/lib/repo-curation";

const DATE_LOCALE: Record<Locale, string> = {
  id: "id-ID",
  en: "en-US",
  jp: "ja-JP",
};

function formatDate(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Repository rows inside the shared rounded container: bold name,
 * gray description, mono meta (language, stars, updated). Featured
 * repos show their curated name and description; the rest show the
 * GitHub name and description as they are. An admin override (when
 * the overrides table supplied one) wins field by field, and a repo
 * with a cover image shows it above its row in the same treatment
 * the CMS project cards use; without an image the row is unchanged.
 */
export function RepoList({
  repos,
  locale,
  overrides,
}: {
  repos: GithubRepo[];
  locale: Locale;
  overrides?: RepoOverrides | null;
}) {
  return (
    <ul className="divide-y divide-line">
      {repos.map((r) => {
        const override = overrides?.[r.name];
        const shown = curatedRepo(r, override);
        const image = repoImageUrl(r, override);
        return (
          <li key={r.name} className="px-6 py-5 md:px-8">
            {image && (
              <Image
                src={image}
                alt={shown.name}
                width={640}
                height={400}
                className="mb-4 aspect-[16/10] w-full rounded-2xl border border-line object-cover"
              />
            )}
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
              <div className="min-w-0 flex-1">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-bold text-ink transition-colors wrap-anywhere hover:text-flame"
                >
                  {shown.name}
                </a>
                {shown.description && (
                  <p className="mt-1 leading-relaxed text-faded">
                    {shown.description}
                  </p>
                )}
              </div>
              <p className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs whitespace-nowrap text-faded">
                {r.language && <span>{r.language}</span>}
                <span className="inline-flex items-center gap-1.5">
                  <StarIcon />
                  {r.stars}
                </span>
                <span>{formatDate(r.updatedAt, locale)}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Same rows, fed from the CMS project list when the GitHub API is down. */
export function FallbackRepoList({
  projects,
  locale,
}: {
  projects: ProjectItem[];
  locale: Locale;
}) {
  return (
    <ul className="divide-y divide-line">
      {projects.map((p) => (
        <li
          key={p.slug}
          className="flex flex-col gap-1.5 px-6 py-5 md:px-8 sm:flex-row sm:items-baseline sm:gap-6"
        >
          <div className="min-w-0 flex-1">
            {p.repoUrl || p.liveUrl ? (
              <a
                href={p.repoUrl ?? p.liveUrl ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-bold text-ink transition-colors wrap-anywhere hover:text-flame"
              >
                {p.title}
              </a>
            ) : (
              <span className="text-lg font-bold text-ink">{p.title}</span>
            )}
            <p className="mt-1 leading-relaxed text-faded">
              {pick(p.description, locale)}
            </p>
            {p.tech.length > 0 && (
              <p className="mt-1.5 font-mono text-xs text-faded">
                {p.tech.join(" · ")}
              </p>
            )}
          </div>
          <p className="shrink-0 font-mono text-xs whitespace-nowrap text-faded">
            {p.year}
          </p>
        </li>
      ))}
    </ul>
  );
}
