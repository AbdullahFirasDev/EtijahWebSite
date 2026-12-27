import type { Locale } from "@/content/site";
import type { MediaRef } from "./media";

/** Kinds of recognition, in the order they appear on the public page. */
export const ACHIEVEMENT_KINDS = ["award", "appreciation", "accreditation", "participation"] as const;
export type AchievementKind = (typeof ACHIEVEMENT_KINDS)[number];

export const FIRST_YEAR = 1990;

/** What public pages show (one language, published records only). */
export interface AchievementView {
  id: number;
  kind: AchievementKind;
  title: string;
  issuer: string | null;
  description: string | null;
  year_from: number;
  year_to: number;
  /** Received every year from year_from to year_to. */
  consecutive: boolean;
  featured: boolean;
  logo: { src: string; width: number; height: number } | null;
  images: MediaRef[];
}

export const yearsLabel = (a: { year_from: number; year_to: number }) => (a.year_from === a.year_to ? String(a.year_from) : `${a.year_from} – ${a.year_to}`);

export const yearCount = (a: { year_from: number; year_to: number }) => a.year_to - a.year_from + 1;

/** Unit that follows the number: "12 عاماً على التوالي" / "12 consecutive years". */
export function consecutiveUnit(n: number, locale: Locale) {
  if (locale === "en") return "consecutive years";
  const tail = n % 100;
  return `${tail >= 3 && tail <= 10 ? "أعوام" : tail >= 11 ? "عاماً" : "عام"} على التوالي`;
}

/** Whole phrase; Arabic uses the dual form for two years instead of a number. */
export const consecutiveLabel = (n: number, locale: Locale) => (locale === "ar" && n === 2 ? "عامان على التوالي" : `${n} ${consecutiveUnit(n, locale)}`);
