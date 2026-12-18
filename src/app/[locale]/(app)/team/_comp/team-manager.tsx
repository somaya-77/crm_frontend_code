"use client";
// Imports
import TeamForm from "./team-form";
import { Member } from "@/lib/types";
import { call } from "@/lib/client-api";
import { CirclePlus } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/table/data-table";

export function TeamManager({ members, canEdit, maxUsers, used, meId }: { members: Member[]; canEdit: boolean; maxUsers: number | null; used: number; meId: string }) {
  // Router
  const router = useRouter();
  // Translations
  const t = useTranslations("team");
  const tt = useTranslations("table");
  // State
  const [open, setOpen] = useState(false);
  // Managers
  const managers = members.filter((m) => m.role === "MANAGER" || m.role === "COMPANY_ADMIN");
  // Roles
  const roleLabel: Record<string, string> = { COMPANY_ADMIN: t("roleAdmin"), MANAGER: t("roleManager"), AGENT: t("roleAgent") };

  // Handle patch
  async function patch(id: string, body: Record<string, unknown>) {
    const res = await call(`users/${id}`, "PATCH", body);
    if (!res.ok) alert(res.error);
    router.refresh();
  }

  // Columns
  const columns = useMemo<ColumnDef<Member, any>[]>(
    () => [
      {
        accessorKey: "name",
        header: t("name"),
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: "email",
        header: t("email"),
        cell: ({ row }) => <span dir="ltr">{row.original.email}</span>,
      },
      {
        accessorKey: "role",
        header: t("role"),
        cell: ({ row }) => {
          const m = row.original;
          return canEdit && m.id !== meId ? (
            <Select
              value={m.role}
              onChange={(e) => patch(m.id, { role: e.target.value })}
              className="h-8 w-36"
            >
              <option value="COMPANY_ADMIN">{t("roleAdmin")}</option>
              <option value="MANAGER">{t("roleManager")}</option>
              <option value="AGENT">{t("roleAgent")}</option>
            </Select>
          ) : (
            roleLabel[m.role]
          );
        },
      },
      {
        accessorKey: "managerId",
        header: t("manager"),
        cell: ({ row }) => {
          const m = row.original;
          return canEdit && m.role === "AGENT" ? (
            <Select
              value={m.managerId ?? ""}
              onChange={(e) => patch(m.id, { managerId: e.target.value || null })}
              className="h-8 w-40"
            >
              <option value="">—</option>
              {managers.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
          ) : (
            managers.find((x) => x.id === m.managerId)?.name ?? "—"
          );
        },
      },
      {
        accessorKey: "isActive",
        header: t("status"),
        cell: ({ row }) => {
          const m = row.original;
          return canEdit && m.id !== meId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => patch(m.id, { isActive: !m.isActive })}
            >
              {m.isActive ? t("deactivate") : t("activate")}
            </Button>
          ) : (
            <Badge variant={m.isActive ? "success" : "danger"}>
              {m.isActive ? t("active") : t("inactive")}
            </Badge>
          );
        },
      },
    ],
    [canEdit, meId, managers, patch, roleLabel, t]
  );

  // Table label
  const tableLabels = {
    search: tt("search"),
    all: tt("all"),
    reset: tt("reset"),
    columns: tt("columns"),
    actions: tt("actions"),
    empty: tt("empty"),
    showing: tt("showing"),
    of: tt("of"),
    perPage: tt("perPage"),
    first: tt("first"),
    prev: tt("prev"),
    next: tt("next"),
    last: tt("last"),
  };

  return (
    <>
      <div className="flex items-center justify-between">
        {/* TODO ?? */}
        <p className="text-sm text-muted-foreground">{t("seats", { used, max: maxUsers ?? "∞" })}</p>
        {canEdit && <Button className="py-5!" onClick={() => setOpen(true)}><CirclePlus />{t("add")}</Button>}
      </div>

      {/* Table */}
      <DataTable data={members} columns={columns} labels={tableLabels} />
      {/* Add user form */}
      <TeamForm open={open} setOpen={setOpen} managers={managers} />
    </>
  );
}
