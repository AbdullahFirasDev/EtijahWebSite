import { AchievementsManager } from "@/components/staff/AchievementsManager";
import { PageHeader } from "@/components/staff/ui";
import { requireStaffPage } from "@/server/auth/session";
import { listAchievements } from "@/server/repo/achievements";

export const metadata = { title: "الإنجازات والشهادات" };

export default async function AchievementsAdminPage() {
  await requireStaffPage("achievements.edit");
  return (
    <>
      <PageHeader title="الإنجازات والشهادات" description="الجوائز وشهادات التقدير والاعتماد والمشاركة. ما تنشره يظهر في صفحة الإنجازات، والإنجاز المميز يظهر أيضاً في الصفحة الرئيسية." />
      <AchievementsManager items={await listAchievements()} />
    </>
  );
}
