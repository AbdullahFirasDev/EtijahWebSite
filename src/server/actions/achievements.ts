"use server";

import { z } from "zod";
import { ACHIEVEMENT_KINDS, FIRST_YEAR } from "@/lib/achievements";
import { ok, type ActionResult } from "@/lib/action-result";
import { mediaExist } from "../media";
import { deleteAchievement, getAchievement, isPartnerLogo, saveAchievement, setFeaturedAchievement } from "../repo/achievements";
import { audit } from "../security";
import { id, int, mediaId, optText, reqText } from "../validation";
import { staffAction } from "./guard";

const NOT_FOUND = { ok: false as const, error: "الإنجاز غير موجود." };
const year = (label: string) => int(FIRST_YEAR, new Date().getFullYear() + 1, label);

const achievementSchema = z
  .object({
    id: id.optional(),
    kind: z.enum(ACHIEVEMENT_KINDS),
    title_ar: reqText(3, 200, "عنوان الإنجاز بالعربية"),
    title_en: optText(200),
    issuer_ar: optText(160),
    issuer_en: optText(160),
    description_ar: optText(1500),
    description_en: optText(1500),
    year_from: year("سنة البداية"),
    year_to: year("سنة النهاية"),
    consecutive: z.boolean(),
    partner_logo: z.string().refine(isPartnerLogo, { message: "الشعار غير معروف." }).nullable(),
    logo_media_id: mediaId.nullable(),
    media: z.array(mediaId).max(30, "الحد الأقصى 30 صورة."),
    published: z.boolean(),
    featured: z.boolean(),
  })
  .refine((v) => v.year_to >= v.year_from, { path: ["year_to"], message: "سنة النهاية قبل سنة البداية." })
  .refine((v) => !v.featured || v.published, { path: ["featured"], message: "انشر الإنجاز أولاً ليظهر في الصفحة الرئيسية." });

export async function saveAchievementAction(input: z.input<typeof achievementSchema>): Promise<ActionResult<{ id: number }>> {
  return staffAction("achievements.edit", achievementSchema, input, async (data, staff) => {
    if (data.id && !(await getAchievement(data.id))) return NOT_FOUND;
    if (!(await mediaExist([data.logo_media_id, ...data.media]))) return { ok: false, error: "إحدى الصور غير موجودة. أعد رفعها." };
    const savedId = await saveAchievement({ ...data, consecutive: data.consecutive && data.year_to > data.year_from }, staff.id);
    await audit(staff.id, data.id ? "update" : "create", "achievement", savedId);
    return ok({ id: savedId }, "تم حفظ الإنجاز.");
  });
}

const featureSchema = z.object({ id, featured: z.boolean() });

export async function featureAchievementAction(input: z.input<typeof featureSchema>): Promise<ActionResult<null>> {
  return staffAction("achievements.edit", featureSchema, input, async (data, staff) => {
    if (!(await getAchievement(data.id))) return NOT_FOUND;
    await setFeaturedAchievement(data.id, data.featured);
    await audit(staff.id, data.featured ? "feature" : "unfeature", "achievement", data.id);
    return ok(null, data.featured ? "أصبح الإنجاز مميزاً في الصفحة الرئيسية." : "أُزيل الإنجاز من الصفحة الرئيسية.");
  });
}

export async function deleteAchievementAction(achievementId: number): Promise<ActionResult<null>> {
  return staffAction("achievements.edit", id, achievementId, async (aid, staff) => {
    if (!(await getAchievement(aid))) return NOT_FOUND;
    await deleteAchievement(aid);
    await audit(staff.id, "delete", "achievement", aid);
    return ok(null, "تم حذف الإنجاز.");
  });
}
