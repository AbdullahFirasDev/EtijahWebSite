import type { AchievementKind } from "@/lib/achievements";
import type { Locale } from "./site";

const ar = {
  nav: "الإنجازات والشهادات",
  navShort: "الإنجازات",
  metaTitle: "إنجازاتنا وشهاداتنا",
  metaDescription: "الجوائز وشهادات التقدير والاعتماد والمشاركة التي حصلت عليها شركة الاتجاه للسياحة والسفر في النجف الأشرف.",
  eyebrow: "إنجازات الاتجاه",
  title: "ثقة موثّقة، عاماً بعد عام",
  lead: "جوائز وشهادات حصلنا عليها من شركات الطيران والجهات التي عملنا معها.",
  featured: "إنجاز مميز",
  issuedBy: "من",
  all: "كل الإنجازات والشهادات",
  view: "عرض الشهادة",
  viewMany: (n: number) => `عرض الشهادات (${n})`,
  close: "إغلاق",
  previous: "السابقة",
  next: "التالية",
  empty: "ستُنشر إنجازاتنا وشهاداتنا هنا قريباً.",
  kinds: { award: "الجوائز", appreciation: "الشهادات التقديرية", accreditation: "شهادات الاعتماد", participation: "شهادات المشاركة" } satisfies Record<AchievementKind, string>,
};

export type AchievementsDict = typeof ar;

const en: AchievementsDict = {
  nav: "Achievements",
  navShort: "Awards",
  metaTitle: "Achievements and certificates",
  metaDescription: "Awards and certificates of appreciation, accreditation and participation received by Etijah Travel & Tourism in Najaf, Iraq.",
  eyebrow: "Etijah achievements",
  title: "Trust on record, year after year",
  lead: "Awards and certificates we have received from airlines and the organisations we work with.",
  featured: "Featured achievement",
  issuedBy: "From",
  all: "All achievements and certificates",
  view: "View certificate",
  viewMany: (n: number) => `View certificates (${n})`,
  close: "Close",
  previous: "Previous",
  next: "Next",
  empty: "Our achievements and certificates will be published here soon.",
  kinds: { award: "Awards", appreciation: "Certificates of appreciation", accreditation: "Accreditations", participation: "Certificates of participation" },
};

export const achievementsText: Record<Locale, AchievementsDict> = { ar, en };
