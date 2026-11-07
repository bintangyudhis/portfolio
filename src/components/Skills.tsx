import SectionHead from "./SectionHead";
import { pick, t, type Locale } from "@/lib/i18n";
import type { SkillGroup } from "@/lib/content";

/**
 * Technical skills as cards: one per group, with a short description
 * and a plain list of the skills in it. No proficiency levels are
 * shown (Yudhis asked on 2026-11-07 that the section list what he
 * works with instead of claiming how expert he is); the section
 * intro carries his own summary of what he does. Certifications and
 * spoken languages live in the Education section.
 */
export default function Skills({
  locale,
  groups,
}: {
  locale: Locale;
  groups: SkillGroup[];
}) {
  return (
    <section id="skills" className="scroll-mt-24">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <SectionHead
          label={t("technicalLabel", locale)}
          title={t("navSkills", locale)}
          intro={t("skillsIntro", locale)}
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {groups.map((g) => (
            <div
              key={g.slug}
              className="rounded-3xl border border-line bg-panel p-6 shadow-card md:p-7"
            >
              <h3 className="text-xl font-extrabold tracking-tight text-ink">
                {pick(g.name, locale)}
              </h3>
              <p className="mt-1.5 leading-relaxed text-faded">
                {pick(g.blurb, locale)}
              </p>
              <ul className="mt-4 divide-y divide-line">
                {g.skills.map((s) => (
                  <li key={s.name} className="py-2.5">
                    <span className="min-w-0 font-medium text-ink wrap-anywhere">
                      {s.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
