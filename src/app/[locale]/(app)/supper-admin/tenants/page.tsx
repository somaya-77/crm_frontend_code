import { auth } from "@/auth";
import { api } from "@/lib/api";
import { redirect } from "@/i18n/navigation";
import { Plan, TenantRow } from "@/lib/types";
import { TenantsManager } from "./_comp/tenants-manager";
import { Card, CardContent } from "@/components/ui/card";
import { getTranslations, setRequestLocale } from "next-intl/server";


export default async function TenantsPage({ params }: { params: Promise<{ locale: string }> }) {
  // Locale
  const { locale } = await params;
  setRequestLocale(locale);

  // Translations
  const t = await getTranslations("admin");
  // Session
  const session = await auth();
  if (session?.user.role !== "SUPER_ADMIN") return redirect({ href: "/", locale });

  // Get Promise [tenants, plans, stats]
  const [tenants, plans, stats] = await Promise.all([
    api<TenantRow[]>("/admin/tenants"),
    api<Plan[]>("/admin/plans"),
    api<{ tenants: number; active: number; suspended: number; users: number; customers: number }>("/admin/stats")
  ]);

  // Cards
  const cards = [
    [t("companies"), stats.tenants], [t("active"), stats.active], [t("suspended"), stats.suspended], [t("users"), stats.users], [t("customers"), stats.customers]
  ] as const;


  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {cards.map(([label, n]) => (
          <Card key={label}><CardContent className="pt-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{n}</p></CardContent></Card>
        ))}
      </div>
      <TenantsManager tenants={tenants} plans={plans} />
    </div>
  );
}
