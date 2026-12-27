"use client";

import { Award, ExternalLink, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { achievementsText } from "@/content/achievements";
import { partners, type PartnerLogo } from "@/content/partners";
import { ACHIEVEMENT_KINDS, consecutiveLabel, yearCount, yearsLabel, type AchievementKind } from "@/lib/achievements";
import { asset } from "@/lib/asset";
import type { MediaRef } from "@/lib/media";
import { deleteAchievementAction, featureAchievementAction, saveAchievementAction } from "@/server/actions/achievements";
import { Bilingual, NumberInput } from "./fields";
import { ImagePicker } from "./ImagePicker";
import { Modal } from "./Modal";
import { Badge, Button, buttonClass, Card, EmptyState, Field, Input, Select, Table, Toggle } from "./ui";
import { useActionRunner } from "./useActionRunner";

interface AchievementForm {
  id?: number;
  kind: AchievementKind;
  title_ar: string;
  title_en: string | null;
  issuer_ar: string | null;
  issuer_en: string | null;
  description_ar: string | null;
  description_en: string | null;
  year_from: number | null;
  year_to: number | null;
  consecutive: boolean;
  partner_logo: PartnerLogo | null;
  logo: MediaRef | null;
  images: MediaRef[];
  published: boolean;
  featured: boolean;
}

const KINDS = achievementsText.ar.kinds;
const BLANK: AchievementForm = {
  kind: "award",
  title_ar: "",
  title_en: null,
  issuer_ar: null,
  issuer_en: null,
  description_ar: null,
  description_en: null,
  year_from: null,
  year_to: null,
  consecutive: false,
  partner_logo: null,
  logo: null,
  images: [],
  published: true,
  featured: false,
};

export function AchievementsManager({ items }: { items: (AchievementForm & { id: number; year_from: number; year_to: number })[] }) {
  const [form, setForm] = useState<AchievementForm | null>(null);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const { run, pending } = useActionRunner();
  const patch = (p: Partial<AchievementForm>) => setForm((f) => (f ? { ...f, ...p } : f));

  const needle = q.trim().toLowerCase();
  const rows = items.filter((a) => (!kind || a.kind === kind) && (!needle || [a.title_ar, a.title_en, a.issuer_ar, a.issuer_en, yearsLabel(a)].some((v) => v?.toLowerCase().includes(needle))));

  const save = () => {
    if (!form) return;
    const { logo, images, year_from, year_to, ...rest } = form;
    // One year only: the end year may be left empty.
    const from = year_from ?? 0;
    run(() => saveAchievementAction({ ...rest, year_from: from, year_to: year_to ?? from, logo_media_id: logo?.id ?? null, media: images.map((m) => m.id) }), { onOk: () => setForm(null) });
  };

  /** Choosing a partner fills in the issuer unless staff already typed one. */
  const pickPartner = (value: string) => {
    const partner = partners.find((p) => p.logo === value);
    const previous = partners.find((p) => p.logo === form?.partner_logo);
    patch({
      partner_logo: partner?.logo ?? null,
      ...(partner && (!form?.issuer_ar || form.issuer_ar === previous?.nameAr) ? { issuer_ar: partner.nameAr } : {}),
      ...(partner && (!form?.issuer_en || form.issuer_en === previous?.nameEn) ? { issuer_en: partner.nameEn } : {}),
    });
  };

  const isRange = !!form?.year_from && !!form.year_to && form.year_to > form.year_from;

  return (
    <>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" aria-hidden="true" />
              <Input aria-label="بحث في الإنجازات" placeholder="بحث بالعنوان أو الجهة أو السنة…" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 w-64 ps-9" />
            </div>
            <Select aria-label="النوع" value={kind} onChange={(e) => setKind(e.target.value)} className="h-10 w-48">
              <option value="">كل الأنواع</option>
              {ACHIEVEMENT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {KINDS[k]}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={asset("/achievements/")} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "sm")}>
              <ExternalLink className="size-4" aria-hidden="true" /> الصفحة العامة
            </a>
            <Button variant="primary" size="sm" data-new-achievement onClick={() => setForm(BLANK)}>
              <Plus className="size-4" aria-hidden="true" /> إنجاز جديد
            </Button>
          </div>
        </div>
        {rows.length ? (
          <Table label="الإنجازات والشهادات">
            <thead>
              <tr>
                <th>الإنجاز</th>
                <th>النوع</th>
                <th>السنة</th>
                <th>الصور</th>
                <th>الحالة</th>
                <th className="w-0" />
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} data-achievement-row={a.id}>
                  <td>
                    <p className="font-bold text-brand-950">{a.title_ar}</p>
                    {a.issuer_ar ? <p className="text-xs text-muted">{a.issuer_ar}</p> : null}
                  </td>
                  <td className="text-muted">{KINDS[a.kind]}</td>
                  <td>
                    <span dir="ltr" className="num font-bold">
                      {yearsLabel(a)}
                    </span>
                    {a.consecutive ? <p className="text-xs text-muted">{consecutiveLabel(yearCount(a), "ar")}</p> : null}
                  </td>
                  <td className="num text-muted">{a.images.length || "—"}</td>
                  <td>
                    <span className="flex flex-wrap gap-1">
                      {a.published ? <Badge tone="success">منشور</Badge> : <Badge tone="muted">مخفي</Badge>}
                      {a.featured ? <Badge tone="accent">مميز</Badge> : null}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        data-feature
                        aria-pressed={a.featured}
                        aria-label={`إظهار ${a.title_ar} في الصفحة الرئيسية`}
                        title={a.featured ? "إزالة من الصفحة الرئيسية" : "تعيين كإنجاز مميز في الصفحة الرئيسية"}
                        onClick={() => run(() => featureAchievementAction({ id: a.id, featured: !a.featured }))}
                      >
                        <Star className={`size-4 ${a.featured ? "fill-accent-500 text-accent-600" : ""}`} aria-hidden="true" />
                      </Button>
                      <Button size="sm" variant="ghost" data-edit aria-label={`تعديل ${a.title_ar}`} onClick={() => setForm(a)}>
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <Button size="sm" variant="ghost" data-delete className="text-danger" aria-label={`حذف ${a.title_ar}`} onClick={() => run(() => deleteAchievementAction(a.id), { confirm: `حذف «${a.title_ar}» نهائياً؟` })}>
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState icon={<Award className="size-6" />} title={items.length ? "لا توجد نتائج" : "لا توجد إنجازات بعد"} text={items.length ? "جرّب كلمة بحث أخرى أو نوعاً آخر." : "أضف الجوائز والشهادات مع سنواتها وصورها، ثم اختر بالنجمة ما يظهر في الصفحة الرئيسية."} />
        )}
      </Card>

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? "تعديل الإنجاز" : "إنجاز جديد"}
        wide
        footer={
          <>
            <Button onClick={() => setForm(null)}>إلغاء</Button>
            <Button variant="primary" loading={pending} data-save-achievement onClick={save}>
              حفظ
            </Button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-5">
            <Bilingual label="العنوان" required ar={form.title_ar} en={form.title_en} onAr={(v) => patch({ title_ar: v })} onEn={(v) => patch({ title_en: v || null })} maxLength={200} name="achievement-title" />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="النوع" required htmlFor="ach-kind">
                <Select id="ach-kind" value={form.kind} onChange={(e) => patch({ kind: e.target.value as AchievementKind })}>
                  {ACHIEVEMENT_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {KINDS[k]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="السنة (أو سنة البداية)" required htmlFor="ach-from">
                <NumberInput id="ach-from" nullable value={form.year_from} onChange={(v) => patch({ year_from: v })} />
              </Field>
              <Field label="سنة النهاية" htmlFor="ach-to" hint="اتركها فارغة لسنة واحدة.">
                <NumberInput id="ach-to" nullable value={form.year_to} onChange={(v) => patch({ year_to: v })} />
              </Field>
            </div>
            {isRange ? <Toggle id="ach-consecutive" checked={form.consecutive} onChange={(v) => patch({ consecutive: v })} label="في كل سنة على التوالي" description={`يظهر في الموقع: ${consecutiveLabel(form.year_to! - form.year_from! + 1, "ar")}.`} /> : null}
            <Field label="شعار الجهة من شركاء الموقع" htmlFor="ach-partner" hint="إن لم تكن الجهة في القائمة، ارفع شعارها في الأسفل.">
              <Select id="ach-partner" value={form.partner_logo ?? ""} onChange={(e) => pickPartner(e.target.value)}>
                <option value="">بدون</option>
                {partners.map((p) => (
                  <option key={p.logo} value={p.logo}>
                    {p.nameAr}
                  </option>
                ))}
              </Select>
            </Field>
            <Bilingual label="الجهة المانحة" ar={form.issuer_ar} en={form.issuer_en} onAr={(v) => patch({ issuer_ar: v || null })} onEn={(v) => patch({ issuer_en: v || null })} maxLength={160} name="achievement-issuer" />
            <Bilingual label="وصف مختصر" multiline ar={form.description_ar} en={form.description_en} onAr={(v) => patch({ description_ar: v || null })} onEn={(v) => patch({ description_en: v || null })} maxLength={1500} />
            <ImagePicker label="صور الشهادات" hint="صورة واضحة لكل شهادة (JPG أو PNG). الصورة الأولى هي التي تظهر في البطاقة." max={30} coverFirst value={form.images} onChange={(images) => patch({ images })} />
            <ImagePicker label="شعار مرفوع (اختياري)" hint="يُستخدم بدلاً من شعار القائمة." kind="logo" max={1} value={form.logo ? [form.logo] : []} onChange={(v) => patch({ logo: v[0] ?? null })} />
            <Toggle id="ach-published" checked={form.published} onChange={(v) => patch(v ? { published: true } : { published: false, featured: false })} label="منشور" description="يظهر في صفحة الإنجازات العامة." />
            <Toggle id="ach-featured" checked={form.featured} onChange={(v) => patch(v ? { featured: true, published: true } : { featured: false })} label="إنجاز مميز" description="يظهر في الصفحة الرئيسية، ويحل محل الإنجاز المميز الحالي." />
          </div>
        ) : null}
      </Modal>
    </>
  );
}
