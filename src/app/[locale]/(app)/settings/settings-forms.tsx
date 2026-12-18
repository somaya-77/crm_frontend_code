"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { call } from "@/lib/client-api";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { FieldDef, StageDef, TenantData } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function useSave() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function run(fn: () => ReturnType<typeof call>, okText: string) {
    setMsg(null);
    const res = await fn();
    setMsg(res.ok ? { ok: true, text: okText } : { ok: false, text: res.error });
    if (res.ok) router.refresh();
    return res.ok;
  }
  return { msg, run };
}

function Msg({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return <p role="status" className={msg.ok ? "text-sm text-emerald-600" : "text-sm text-destructive"}>{msg.text}</p>;
}

export function SettingsForms({ tenant, fields, stages, webhookUrl }: { tenant: TenantData; fields: FieldDef[]; stages: StageDef[]; webhookUrl: string }) {
  const t = useTranslations("settings");
  const company = useSave();
  const integ = useSave();
  const cf = useSave();
  const st = useSave();

  const lim = (n: number | null) => (n == null ? "∞" : n);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>{t("plan")}</CardTitle><Badge variant="VIP">{tenant.plan.name}</Badge></CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>{t("users")}: {tenant.usage.users} / {lim(tenant.plan.maxUsers)}</p>
          <p>{t("customers")}: {tenant.usage.customers} / {lim(tenant.plan.maxCustomers)}</p>
          <p>WhatsApp: {tenant.plan.whatsapp ? t("included") : t("notIncluded")}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("company")}</CardTitle></CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            company.run(() => call("tenant", "PATCH", {
              name: f.get("name"), logoUrl: f.get("logoUrl") || "",
              vipThreshold: Number(f.get("vip")), normalThreshold: Number(f.get("normal"))
            }), t("saved"));
          }}>
            <Field label={t("companyName")}><Input name="name" defaultValue={tenant.name} required /></Field>
            <Field label={t("logoUrl")}><Input name="logoUrl" type="url" dir="ltr" defaultValue={tenant.logoUrl ?? ""} placeholder="https://..." /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("vipThreshold")}><Input name="vip" type="number" min={0} dir="ltr" defaultValue={Number(tenant.vipThreshold)} /></Field>
              <Field label={t("normalThreshold")}><Input name="normal" type="number" min={0} dir="ltr" defaultValue={Number(tenant.normalThreshold)} /></Field>
            </div>
            <p className="text-xs text-muted-foreground">{t("thresholdHint")}</p>
            <Msg msg={company.msg} />
            <Button type="submit">{t("save")}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("customFields")}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <ul className="divide-y text-sm">
            {fields.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-2">
                <span>{f.label} <span className="text-xs text-muted-foreground">({f.key} · {f.type})</span></span>
                <Button variant="ghost" size="icon" aria-label={t("delete")} onClick={() => cf.run(() => call(`tenant/custom-fields/${f.id}`, "DELETE"), t("saved"))}><Trash2 className="h-4 w-4" /></Button>
              </li>
            ))}
            {fields.length === 0 && <li className="py-2 text-muted-foreground">—</li>}
          </ul>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const f = new FormData(form);
            cf.run(() => call("tenant/custom-fields", "POST", { key: f.get("key"), label: f.get("label"), type: f.get("type") }), t("saved")).then((ok) => ok && form.reset());
          }}>
            <Input name="label" placeholder={t("fieldLabel")} required className="min-w-32 flex-1" />
            <Input name="key" placeholder="key_name" dir="ltr" pattern="[a-zA-Z0-9_]+" required className="w-36" />
            <Select name="type" defaultValue="text" className="w-28"><option value="text">text</option><option value="number">number</option><option value="date">date</option></Select>
            <Button type="submit" variant="outline">{t("add")}</Button>
          </form>
          <Msg msg={cf.msg} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("stages")}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <ul className="divide-y text-sm">
            {stages.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.name}{s.nameAr ? ` / ${s.nameAr}` : ""}{s.isWon && <Badge variant="success">won</Badge>}{s.isLost && <Badge variant="danger">lost</Badge>}</span>
                <Button variant="ghost" size="icon" aria-label={t("delete")} onClick={() => st.run(() => call(`tenant/stages/${s.id}`, "DELETE"), t("saved"))}><Trash2 className="h-4 w-4" /></Button>
              </li>
            ))}
          </ul>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const f = new FormData(form);
            st.run(() => call("tenant/stages", "POST", { name: f.get("name"), nameAr: f.get("nameAr") || undefined, color: f.get("color") }), t("saved")).then((ok) => ok && form.reset());
          }}>
            <Input name="name" placeholder="Name (EN)" required className="min-w-28 flex-1" />
            <Input name="nameAr" placeholder="الاسم (عربي)" className="min-w-28 flex-1" />
            <input name="color" type="color" defaultValue="#64748b" aria-label="Color" className="h-10 w-12 rounded-md border bg-card p-1" />
            <Button type="submit" variant="outline">{t("add")}</Button>
          </form>
          <Msg msg={st.msg} />
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>{t("integrations")}</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <form className="grid gap-3 md:grid-cols-2" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            integ.run(() => call("tenant", "PATCH", {
              sms: { apiUrl: String(f.get("smsUrl") ?? ""), apiKey: String(f.get("smsKey") ?? "") || undefined },
              whatsapp: { apiUrl: String(f.get("waUrl") ?? ""), apiKey: String(f.get("waKey") ?? "") || undefined }
            }), t("saved"));
          }}>
            <Field label={t("smsUrl")}><Input name="smsUrl" type="url" dir="ltr" defaultValue={tenant.settings?.sms.apiUrl} /></Field>
            <Field label={t("smsKey")} hint={tenant.settings?.sms.hasKey ? t("keyStored") : undefined}><Input name="smsKey" type="password" dir="ltr" autoComplete="off" /></Field>
            <Field label={t("waUrl")} hint={tenant.plan.whatsapp ? undefined : t("whatsappUpgrade")}><Input name="waUrl" type="url" dir="ltr" defaultValue={tenant.settings?.whatsapp.apiUrl} disabled={!tenant.plan.whatsapp} /></Field>
            <Field label={t("waKey")} hint={tenant.settings?.whatsapp.hasKey ? t("keyStored") : undefined}><Input name="waKey" type="password" dir="ltr" autoComplete="off" disabled={!tenant.plan.whatsapp} /></Field>
            <div className="md:col-span-2 space-y-2"><Msg msg={integ.msg} /><Button type="submit">{t("save")}</Button></div>
          </form>

          <div className="space-y-2 rounded-md bg-muted p-4 text-sm">
            <p className="font-medium">{t("webhookTitle")}</p>
            <p className="text-muted-foreground">{t("webhookHelp")}</p>
            <p dir="ltr" className="break-all font-mono text-xs">POST {webhookUrl}</p>
            <p dir="ltr" className="break-all font-mono text-xs">x-webhook-secret: {tenant.webhookSecret}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
