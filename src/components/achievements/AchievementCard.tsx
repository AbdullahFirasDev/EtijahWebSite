import type { Locale } from "@/content/site";
import type { AchievementView } from "@/lib/achievements";
import { CertificateViewer } from "./CertificateViewer";
import { YearsStrip } from "./YearsStrip";

export function AchievementCard({ item, locale }: { item: AchievementView; locale: Locale }) {
  return (
    <article data-achievement className="flex w-full flex-col overflow-hidden rounded-3xl border border-line bg-white">
      <CertificateViewer images={item.images} title={item.title} locale={locale} sizes="(min-width: 1280px) 24rem, (min-width: 768px) 45vw, 90vw" className="aspect-[4/3]" />
      <div className="flex flex-1 flex-col p-6">
        {item.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.logo.src} width={item.logo.width} height={item.logo.height} alt="" loading="lazy" decoding="async" className="mb-5 h-12 w-auto max-w-36 self-start object-contain ltr:object-left rtl:object-right" />
        ) : null}
        <h3 className="text-xl leading-[1.5] font-extrabold text-brand-950">{item.title}</h3>
        {item.issuer ? <p className="mt-1 font-semibold text-brand-700">{item.issuer}</p> : null}
        {item.description ? <p className="mt-3 leading-[1.85] whitespace-pre-line text-muted">{item.description}</p> : null}
        <div className="mt-auto pt-6">
          <YearsStrip item={item} locale={locale} />
        </div>
      </div>
    </article>
  );
}
