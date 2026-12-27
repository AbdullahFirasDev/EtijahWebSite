import type { Metadata } from "next";
import { AchievementsListing } from "@/components/achievements/AchievementsListing";
import { TravelShell } from "@/components/travel/TravelShell";
import { achievementsText } from "@/content/achievements";
import { ar } from "@/content/ar";
import { travelPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = travelPageMetadata({ locale: "ar", title: achievementsText.ar.metaTitle, description: achievementsText.ar.metaDescription, path: "/achievements/" });

export default function AchievementsPage() {
  return (
    <TravelShell dict={ar} languageHref="/en/achievements/" current="achievements">
      <AchievementsListing locale="ar" />
    </TravelShell>
  );
}
