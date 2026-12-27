import type { Metadata } from "next";
import { AchievementsListing } from "@/components/achievements/AchievementsListing";
import { TravelShell } from "@/components/travel/TravelShell";
import { achievementsText } from "@/content/achievements";
import { en } from "@/content/en";
import { travelPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = travelPageMetadata({ locale: "en", title: achievementsText.en.metaTitle, description: achievementsText.en.metaDescription, path: "/achievements/" });

export default function AchievementsPageEn() {
  return (
    <TravelShell dict={en} languageHref="/achievements/" current="achievements">
      <AchievementsListing locale="en" />
    </TravelShell>
  );
}
