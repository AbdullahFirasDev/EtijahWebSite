import type { Locale } from "@/content/site";
import { consecutiveLabel, consecutiveUnit, yearCount, yearsLabel, type AchievementView } from "@/lib/achievements";

/** The year(s) of a record. Consecutive awards show the count and one mark per year. */
export function YearsStrip({ item, locale, large }: { item: Pick<AchievementView, "year_from" | "year_to" | "consecutive">; locale: Locale; large?: boolean }) {
  const count = yearCount(item);
  if (!item.consecutive) {
    return (
      <p dir="ltr" className="num w-fit text-sm font-bold text-accent-700">
        {yearsLabel(item)}
      </p>
    );
  }
  return (
    <div>
      <p className={`flex flex-wrap items-baseline gap-x-3 font-extrabold text-brand-950 ${large ? "text-2xl sm:text-3xl" : "text-lg"}`}>
        {locale === "ar" && count === 2 ? (
          consecutiveLabel(count, locale)
        ) : (
          <>
            <span className={`num leading-none font-black text-accent-700 ${large ? "text-6xl sm:text-7xl" : "text-3xl"}`}>{count}</span>
            {consecutiveUnit(count, locale)}
          </>
        )}
      </p>
      <div className={large ? "mt-6" : "mt-4"}>
        <div aria-hidden="true" className="flex gap-1 sm:gap-1.5">
          {Array.from({ length: Math.min(count, 40) }, (_, i) => (
            <span key={i} className={`flex-1 rounded-full bg-accent-500 ${large ? "h-2" : "h-1.5"}`} />
          ))}
        </div>
        <p className="num mt-2 flex justify-between text-sm font-bold text-muted">
          <span>{item.year_from}</span>
          <span className="sr-only"> – </span>
          <span>{item.year_to}</span>
        </p>
      </div>
    </div>
  );
}
