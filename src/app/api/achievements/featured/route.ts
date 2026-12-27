import type { AchievementView } from "@/lib/achievements";
import { featuredAchievement } from "@/server/repo/achievements";

export const dynamic = "force-dynamic";

/** The achievement featured on the home page (published data only), or null. */
export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale") === "en" ? "en" : "ar";
  let item: AchievementView | null = null;
  try {
    item = await featuredAchievement(locale);
  } catch (error) {
    console.error("[featured achievement]", error);
  }
  return Response.json({ item }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
