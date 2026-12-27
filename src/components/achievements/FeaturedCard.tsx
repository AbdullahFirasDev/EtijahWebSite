import { Award } from "lucide-react";
import type { ReactNode } from "react";
import { achievementsText } from "@/content/achievements";
import type { Locale } from "@/content/site";
import type { AchievementView } from "@/lib/achievements";
import { CertificateViewer } from "./CertificateViewer";
import { YearsStrip } from "./YearsStrip";

/** The featured achievement, large: issuer logo, title and the years it was received. */
export function FeaturedCard({ item, locale, titleId, action }: { item: AchievementView; locale: Locale; titleId: string; action?: ReactNode }) {
  const t = achievementsText[locale];
  return (
    <div data-featured-achievement className="grid overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift lg:grid-cols-12">
      <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-14">
        <p className="flex items-center gap-2 text-sm font-bold text-accent-700">
          <Award className="size-5" strokeWidth={1.8} aria-hidden="true" />
          {t.featured}
        </p>
        <h2 id={titleId} className="mt-4 text-[1.75rem] leading-[1.35] font-extrabold text-balance text-brand-950 sm:text-4xl sm:leading-[1.3]">
          {item.title}
        </h2>
        {item.issuer ? (
          <p className="mt-3 text-lg font-semibold text-brand-700">
            {t.issuedBy} {item.issuer}
          </p>
        ) : null}
        {item.description ? <p className="mt-4 max-w-xl leading-[1.95] whitespace-pre-line text-muted">{item.description}</p> : null}
        {action ? <div className="mt-8">{action}</div> : null}
      </div>
      <div className="flex flex-col justify-center gap-10 border-t border-line bg-mist p-6 sm:p-10 lg:col-span-5 lg:border-s lg:border-t-0 lg:p-12">
        {item.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.logo.src} width={item.logo.width} height={item.logo.height} alt={item.issuer ?? ""} className="mx-auto h-auto max-h-28 w-auto max-w-[min(100%,16rem)] object-contain" />
        ) : null}
        <YearsStrip item={item} locale={locale} large />
        <CertificateViewer images={item.images} title={item.title} locale={locale} sizes="(min-width: 1024px) 28rem, 90vw" className="aspect-[16/9] rounded-2xl" />
      </div>
    </div>
  );
}
