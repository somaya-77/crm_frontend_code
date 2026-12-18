import { getTranslations, setRequestLocale } from "next-intl/server";
import { api } from "@/lib/api";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/auth";
import { SettingsForms } from "./settings-forms";
import { FieldDef, StageDef, TenantData } from "@/lib/types";



export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await auth();
  if (session?.user.role !== "COMPANY_ADMIN") return redirect({ href: "/", locale });
  const t = await getTranslations("settings");
  // Fetch [tenant, fields, stages]
  const [tenant, fields, stages] = await Promise.all([
    api<TenantData>("/tenant"),
    api<FieldDef[]>("/tenant/custom-fields"),
    api<StageDef[]>("/tenant/stages")
  ]);
  const apiBase = process.env.PUBLIC_API_URL ?? process.env.BACKEND_URL ?? "http://localhost:4000/api/v1";
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <SettingsForms tenant={tenant} fields={fields} stages={stages} webhookUrl={`${apiBase}/webhooks/invoices/${tenant.slug}`} />
    </div>
  );
}
