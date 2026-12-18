"use client";
// Imports
import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { call } from "@/lib/client-api";
import { useRouter } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/form";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Plan, TenantRow } from "@/lib/types";
import ModalCompany from "./modal-company";


export function TenantsManager({ tenants, plans }: { tenants: TenantRow[]; plans: Plan[] }) {
  // Router
  const router = useRouter();

  // Translations
  const t = useTranslations("admin");

  // Status
  const [open, setOpen] = useState(false);

  // Handle patch
  async function patch(id: string, body: Record<string, unknown>) {
    await call(`admin/tenants/${id}`, "PATCH", body);
    router.refresh();
  }

  return (
    <>
      <div className="flex justify-end"><Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> {t("addCompany")}</Button></div>
      <Card>
        <Table>
          <THead><TR><TH>{t("company")}</TH><TH>{t("plan")}</TH><TH>{t("users")}</TH><TH>{t("customers")}</TH><TH>{t("status")}</TH></TR></THead>
          <TBody>
            {tenants.map((x) => (
              <TR key={x.id}>
                <TD><p className="font-medium">{x.name}</p><p className="text-xs text-muted-foreground" dir="ltr">{x.slug}</p></TD>
                <TD>
                  <Select value={x.planId} onChange={(e) => patch(x.id, { planId: e.target.value })} className="h-8 w-40">
                    {plans.map((p) => <option key={p.id} value={p.id}>{p.name} (${p.priceMonthly})</option>)}
                  </Select>
                </TD>
                <TD>{x._count.users}</TD>
                <TD>{x._count.customers}</TD>
                <TD>
                  <div className="flex items-center gap-2">
                    <Badge variant={x.status === "ACTIVE" ? "success" : "danger"}>{x.status === "ACTIVE" ? t("active") : t("suspended")}</Badge>
                    <Button size="sm" variant="outline" onClick={() => patch(x.id, { status: x.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" })}>
                      {x.status === "ACTIVE" ? t("suspend") : t("activate")}
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      {/* Modal company */}
      <ModalCompany open={open} setOpen={setOpen} plans={plans} />
    </>
  );
}
