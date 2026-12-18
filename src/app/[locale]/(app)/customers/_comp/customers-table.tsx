


"use client";
import { useMemo, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Copy, Eye } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { money } from "@/lib/utils";
import type { Customer, RowAction, ServerTable, TableLabels } from "@/lib/types";
import { DataTable } from "@/components/table/data-table";

interface Props { items: Customer[]; total: number; page: number; pageSize: number; q: string; tier: string }

export function CustomersTable({ items, total, page, pageSize, q, tier }: Props) {
  const t = useTranslations("customers");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const tierLabel = { VIP: "VIP", NORMAL: t("tierNormal"), LOW: t("tierLow") } as const;

  const columns = useMemo<ColumnDef<Customer>[]>(() => [
    { accessorKey: "fullName", header: t("name"), cell: (c) => <Link href={`/customers/${c.row.original.id}`} className="font-medium hover:underline">{c.getValue<string>()}</Link> },
    { accessorKey: "phone", header: t("phone"), cell: (c) => <span dir="ltr">{c.getValue<string>()}</span> },
    { accessorKey: "company", header: t("company"), cell: (c) => c.getValue<string | null>() ?? "—" },
    { accessorKey: "tier", header: t("tier"), cell: (c) => <Badge variant={c.getValue<Customer["tier"]>()}>{tierLabel[c.getValue<Customer["tier"]>()]}</Badge> },
    { accessorKey: "totalPurchases", header: t("purchases"), cell: (c) => money(c.getValue<number>(), locale) },
    { accessorKey: "leadScore", header: t("score") },
    { id: "agent", accessorFn: (r) => r.assignedAgent?.name ?? "—", header: t("agent") },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t, locale]);

  const actions: RowAction<Customer>[] = [
    { label: t("view"), icon: <Eye size={14} />, onClick: (r) => router.push(`/customers/${r.id}`) },
    { label: t("copyPhone"), icon: <Copy size={14} />, onClick: (r) => navigator.clipboard.writeText(r.phone) },
  ];

  const labels: TableLabels = {
    search: t("search"), all: t("all"), reset: t("reset"), columns: t("columns"), showing: t("showing"), of: t("of"),
    perPage: t("perPage"), first: t("first"), prev: t("prev"), next: t("next"), last: t("last"), empty: t("empty"), actions: t("actions"),
  };

  /** Writes table state into the URL; the Server Component re-fetches from the API. */
  const onChange: ServerTable["onChange"] = (next) => {
    const sp = new URLSearchParams(params.toString());
    const set = (k: string, v: string) => (v ? sp.set(k, v) : sp.delete(k));
    if (next.search !== undefined) set("q", next.search);
    if (next.filters) Object.entries(next.filters).forEach(([k, v]) => set(k, v));
    if (next.pageSize) set("pageSize", String(next.pageSize));
    set("page", String(next.page ?? 1));
    startTransition(() => router.push(`${pathname}?${sp.toString()}`));
  };

  return (
    <DataTable<Customer>
      data={items} columns={columns} labels={labels} rowActions={actions} loading={pending}
      filters={[{ columnId: "tier", label: t("tier"), options: Object.entries(tierLabel).map(([value, label]) => ({ value, label })) }]}
      server={{ total, page, pageSize, search: q, filterValues: { tier }, onChange }}
    />
  );
}