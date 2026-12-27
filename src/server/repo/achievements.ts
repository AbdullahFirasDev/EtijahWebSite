import "server-only";
import { partnerLogoSize, partners, type PartnerLogo } from "@/content/partners";
import type { Locale } from "@/content/site";
import type { AchievementKind, AchievementView } from "@/lib/achievements";
import { asset } from "@/lib/asset";
import { mediaSrc, type MediaRef } from "@/lib/media";
import { col, nextId, now, tx } from "../db";
import { mediaByIds } from "../media";

/** Awards and certificates shown on /achievements; one of them can be featured on the home page. */
export interface AchievementDoc {
  _id: number;
  kind: AchievementKind;
  title_ar: string;
  title_en: string | null;
  issuer_ar: string | null;
  issuer_en: string | null;
  description_ar: string | null;
  description_en: string | null;
  year_from: number;
  year_to: number;
  consecutive: boolean;
  /** Logo of a known partner (public/partners); an uploaded logo wins over it. */
  partner_logo: PartnerLogo | null;
  logo_media_id: string | null;
  /** Certificate scans or photos, in display order. */
  media: string[];
  published: boolean;
  /** At most one record (see saveAchievement); shown on the home page while published. */
  featured: boolean;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export type AchievementInput = Omit<AchievementDoc, "_id" | "created_by" | "created_at" | "updated_at"> & { id?: number };

const achievements = () => col<AchievementDoc>("achievements");
const NEWEST = { featured: -1, year_to: -1, year_from: 1, _id: -1 } as const;

export const isPartnerLogo = (v: string): v is PartnerLogo => partners.some((p) => p.logo === v);

/** Every record with its images, for the staff page. */
export async function listAchievements() {
  const rows = await (await achievements()).find({}).sort(NEWEST).toArray();
  const media = await mediaByIds(rows.flatMap((r) => [r.logo_media_id, ...r.media]));
  return rows.map(({ _id, created_by: _c, created_at: _a, updated_at: _u, logo_media_id, media: ids, ...r }) => ({
    id: _id,
    ...r,
    logo: logo_media_id ? (media.get(logo_media_id) ?? null) : null,
    images: ids.map((m) => media.get(m)).filter((m): m is MediaRef => !!m),
  }));
}
export type AchievementItem = Awaited<ReturnType<typeof listAchievements>>[number];

async function views(rows: AchievementDoc[], locale: Locale): Promise<AchievementView[]> {
  const media = await mediaByIds(rows.flatMap((r) => [r.logo_media_id, ...r.media]));
  // English falls back to the Arabic text until a translation is entered.
  const text = (ar: string | null, en: string | null) => (locale === "en" ? (en ?? ar) : ar);
  return rows.map((r) => {
    const uploaded = r.logo_media_id ? media.get(r.logo_media_id) : undefined;
    return {
      id: r._id,
      kind: r.kind,
      title: text(r.title_ar, r.title_en)!,
      issuer: text(r.issuer_ar, r.issuer_en),
      description: text(r.description_ar, r.description_en),
      year_from: r.year_from,
      year_to: r.year_to,
      consecutive: r.consecutive,
      featured: r.featured,
      logo: uploaded
        ? { src: mediaSrc(uploaded, 480), width: uploaded.width, height: uploaded.height }
        : r.partner_logo && isPartnerLogo(r.partner_logo)
          ? { src: asset(`/partners/${r.partner_logo}.webp`), ...partnerLogoSize(r.partner_logo) }
          : null,
      images: r.media.map((m) => media.get(m)).filter((m): m is MediaRef => !!m),
    };
  });
}

export async function publicAchievements(locale: Locale): Promise<AchievementView[]> {
  return views(await (await achievements()).find({ published: true }).sort(NEWEST).toArray(), locale);
}

export async function featuredAchievement(locale: Locale): Promise<AchievementView | null> {
  const row = await (await achievements()).findOne({ featured: true, published: true });
  return row ? (await views([row], locale))[0] : null;
}

export async function getAchievement(id: number) {
  return (await achievements()).findOne({ _id: id });
}

/** Saves a record. Featuring one takes the place of the previously featured one. */
export async function saveAchievement(input: AchievementInput, userId: number): Promise<number> {
  const { id, ...fields } = input;
  const c = await achievements();
  const t = now();
  const savedId = id ?? (await nextId("achievements"));
  await tx(async (session) => {
    if (fields.featured) await c.updateMany({ featured: true, _id: { $ne: savedId } }, { $set: { featured: false, updated_at: t } }, { session });
    if (id) await c.updateOne({ _id: id }, { $set: { ...fields, updated_at: t } }, { session });
    else await c.insertOne({ _id: savedId, ...fields, created_by: userId, created_at: t, updated_at: t }, { session });
  });
  return savedId;
}

/** Features one record on the home page (publishing it), or clears it. */
export async function setFeaturedAchievement(id: number, featured: boolean) {
  const c = await achievements();
  const t = now();
  await tx(async (session) => {
    if (featured) await c.updateMany({ featured: true, _id: { $ne: id } }, { $set: { featured: false, updated_at: t } }, { session });
    await c.updateOne({ _id: id }, { $set: { featured, ...(featured ? { published: true } : {}), updated_at: t } }, { session });
  });
}

export async function deleteAchievement(id: number) {
  await (await achievements()).deleteOne({ _id: id });
}
