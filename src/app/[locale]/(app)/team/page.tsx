import { auth } from "@/auth";
import { api } from "@/lib/api";
import { Member } from "@/lib/types";
import { TeamManager } from "./_comp/team-manager";
import { getTranslations } from "next-intl/server";


export default async function TeamPage() {
  // Session
  const session = await auth();

  // Translations
  const t = await getTranslations("team");
  
  // fetch [members, tenant]
  const [members, tenant] = await Promise.all([
    api<Member[]>("/users"),
    api<{ plan: { maxUsers: number | null }; usage: { users: number } }>("/tenant")
  ]);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <TeamManager members={members} canEdit={session!.user.role === "COMPANY_ADMIN"} maxUsers={tenant.plan.maxUsers} used={tenant.usage.users} meId={session!.user.id} />
    </div>
  );
}
