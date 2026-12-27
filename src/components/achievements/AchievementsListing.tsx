import { Award } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { RouteLines } from "@/components/travel/TravelShell";
import { achievementsText } from "@/content/achievements";
import type { Locale } from "@/content/site";
import { ACHIEVEMENT_KINDS } from "@/lib/achievements";
import { publicAchievements } from "@/server/repo/achievements";
import { AchievementCard } from "./AchievementCard";
import { FeaturedCard } from "./FeaturedCard";

/** Public achievements page: the featured record, then the rest grouped by kind. */
export async function AchievementsListing({ locale }: { locale: Locale }) {
  const t = achievementsText[locale];
  const items = await publicAchievements(locale);
  const featured = items.find((a) => a.featured);
  const groups = ACHIEVEMENT_KINDS.map((kind) => ({ kind, items: items.filter((a) => a.kind === kind && a !== featured) })).filter((g) => g.items.length);

  return (
    <>
      <section id="top" aria-labelledby="achievements-title" className={`surface-dark relative overflow-hidden bg-brand-950 pt-32 sm:pt-40 ${featured ? "pb-40 sm:pb-48" : "pb-20 sm:pb-24"}`}>
        <RouteLines className="opacity-60" />
        <div className="container-site relative">
          <p data-hero-fade className="flex items-center gap-3 text-sm font-bold text-accent-400 ltr:tracking-[0.16em] ltr:uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-current" />
            {t.eyebrow}
          </p>
          <h1 id="achievements-title" data-hero-fade style={{ ["--delay" as string]: "80ms" }} className="mt-5 max-w-3xl text-[2.4rem] leading-[1.2] font-black text-balance text-white sm:text-[3.4rem] lg:text-[4rem]">
            {t.title}
          </h1>
          <p data-hero-fade style={{ ["--delay" as string]: "160ms" }} className="mt-6 max-w-2xl text-[1.05rem] leading-[1.95] text-brand-100/85 sm:text-lg">
            {t.lead}
          </p>
        </div>
      </section>

      <div className="container-site relative pb-24 sm:pb-32">
        {featured ? (
          <section aria-labelledby="featured-title" className="-mt-24 sm:-mt-28">
            <FeaturedCard item={featured} locale={locale} titleId="featured-title" />
          </section>
        ) : null}
        {groups.map((g) => (
          <Reveal as="section" key={g.kind} aria-labelledby={`kind-${g.kind}`} className="pt-16 sm:pt-20">
            <h2 id={`kind-${g.kind}`} className="text-2xl font-extrabold text-brand-950 sm:text-3xl">
              {t.kinds[g.kind]}
            </h2>
            <ul role="list" className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {g.items.map((a) => (
                <li key={a.id} data-reveal className="flex">
                  <AchievementCard item={a} locale={locale} />
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
        {items.length ? null : (
          <div className="flex flex-col items-center pt-20 text-center">
            <Award className="size-12 text-brand-400" strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-5 text-xl font-extrabold text-brand-950">{t.empty}</p>
          </div>
        )}
      </div>
    </>
  );
}
