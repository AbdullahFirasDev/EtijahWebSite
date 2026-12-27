"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FeaturedCard } from "@/components/achievements/FeaturedCard";
import { achievementsText } from "@/content/achievements";
import type { Locale } from "@/content/site";
import { localePath } from "@/content/travel";
import type { AchievementView } from "@/lib/achievements";
import { asset } from "@/lib/asset";

/**
 * The achievement staff marked as featured. Fetched in the browser like FeaturedPrograms, so
 * the home page stays static. Renders nothing while none is featured (or if the request fails).
 */
export function FeaturedAchievement({ locale }: { locale: Locale }) {
  const [item, setItem] = useState<AchievementView | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(asset(`/api/achievements/featured/?locale=${locale}`), { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<{ item: AchievementView | null }>) : { item: null }))
      .then((data) => setItem(data.item))
      .catch(() => undefined);
    return () => controller.abort();
  }, [locale]);

  if (!item) return null;
  return (
    <section id="achievements" aria-labelledby="achievement-title" className="bg-white pt-16 motion-safe:animate-[hero-fade_1s_var(--ease-out-expo)_both] sm:pt-24">
      <div className="container-site">
        <FeaturedCard
          item={item}
          locale={locale}
          titleId="achievement-title"
          action={
            <Link href={localePath(locale, "/achievements/")} prefetch={false} className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition-colors hover:bg-brand-700">
              {achievementsText[locale].all}
              <ArrowLeft className="size-4 transition-transform ltr:-scale-x-100 motion-safe:rtl:group-hover:-translate-x-1" aria-hidden="true" />
            </Link>
          }
        />
      </div>
    </section>
  );
}
