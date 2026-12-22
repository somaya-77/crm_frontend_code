import { notFound } from "next/navigation";
import { getTranslations  } from "next-intl/server";
import { auth } from "@/auth";
import { api } from "@/lib/api";
import { dateFmt, money } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityForm } from "../_comp/activity-form";
import { Detail, Field } from "@/lib/types";
import DeleteCustomer from "../_comp/delete-customer";
import SendMessageForm from "../_comp/send-message";


export default async function CustomerPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const t = await getTranslations("customers");
  const session = await auth();
  const role = session!.user.role;

  let c: Detail;

  try {
    c = await api<Detail>(`/customers/${id}`);
  } catch {
    notFound();
  }
  const fields = await api<Field[]>("/tenant/custom-fields");
  const tierLabel = { VIP: "VIP", NORMAL: t("tierNormal"), LOW: t("tierLow") };
  const waEnabled = !!session!.user.tenant?.plan.whatsapp;
console.log("waEnabled",waEnabled)
console.log("waEnabled",session!.user)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {/* Customer data by id */}
        <Card>
          <CardHeader className="pt-5">
            <div>
              <h1 className="text-xl font-semibold">{c.fullName}</h1>
              <p className="text-sm text-muted-foreground">{c.company ?? ""}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={c.tier}>{tierLabel[c.tier]}</Badge>
              <Badge>{t("score")}: {c.leadScore}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 text-sm">
            <p><span className="text-muted-foreground">{t("phone")}: </span><span dir="ltr">{c.phone}</span></p>
            <p><span className="text-muted-foreground">{t("email")}: </span><span dir="ltr">{c.email ?? "—"}</span></p>
            <p><span className="text-muted-foreground">{t("city")}: </span>{c.city ?? "—"}</p>
            <p><span className="text-muted-foreground">{t("agent")}: </span>{c.assignedAgent?.name ?? "—"}</p>
            <p><span className="text-muted-foreground">{t("purchases")}: </span>{money(c.totalPurchases, locale)}</p>
            <p><span className="text-muted-foreground">{t("invoicesCount")}: </span>{c.invoiceCount}</p>
            {fields.map((f) => (
              <p key={f.id}><span className="text-muted-foreground">{f.label}: </span>{c.customFields?.[f.key] ?? "—"}</p>
            ))}
          </CardContent>
        </Card>

        {/* Activity */}
        <Card>
          <CardHeader><CardTitle>{t("timeline")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <ActivityForm customerId={c.id} />
            {c.activities.length === 0 && <p className="text-sm text-muted-foreground">{t("noActivity")}</p>}
            <ol className="space-y-3 border-s ps-4">
              {c.activities.map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="text-xs text-muted-foreground">{a.type} · {a.user?.name ?? "System"} · {dateFmt(a.createdAt, locale)}</p>
                  <p>{a.content}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Invoice */}
        <Card>
          <CardHeader><CardTitle>{t("invoices")}</CardTitle></CardHeader>
          <CardContent>
            {c.invoices.length === 0 && <p className="text-sm text-muted-foreground">—</p>}
            {c.invoices.map((i) => (
              <div key={i.id} className="flex justify-between border-b py-2 text-sm last:border-0">
                <span>{i.number} · {dateFmt(i.issuedAt, locale)}</span>
                <span>{money(i.amount, locale)} <Badge variant={i.status === "PAID" ? "success" : "neutral"}>{i.status}</Badge></span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {/* Send message */}
        <Card>
          <CardHeader><CardTitle>{t("sendMessage")}</CardTitle></CardHeader>
          <CardContent><SendMessageForm customerId={c.id} whatsappEnabled={waEnabled} /></CardContent>
        </Card>

        {/* Deals */}
        <Card>
          <CardHeader><CardTitle>{t("deals")}</CardTitle></CardHeader>
          <CardContent>
            {c.deals.length === 0 && <p className="text-sm text-muted-foreground">—</p>}
            {c.deals.map((d) => (
              <div key={d.id} className="flex justify-between border-b py-2 text-sm last:border-0">
                <span>{d.title}</span>
                <span className="text-muted-foreground">{locale === "ar" && d.stage.nameAr ? d.stage.nameAr : d.stage.name} · {money(d.value, locale)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Message log */}
        <Card>
          <CardHeader><CardTitle>{t("messageLog")}</CardTitle></CardHeader>
          <CardContent>
            {c.messages.length === 0 && <p className="text-sm text-muted-foreground">—</p>}
            {c.messages.map((m) => (
              <div key={m.id} className="border-b py-2 text-sm last:border-0">
                <p className="text-xs text-muted-foreground">{m.channel} · <Badge variant={m.status === "SENT" ? "success" : "danger"}>{m.status}</Badge> · {dateFmt(m.createdAt, locale)}</p>
                <p>{m.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {role !== "AGENT" && <DeleteCustomer customerId={c.id} />}
      </div>
    </div>
  );
}
