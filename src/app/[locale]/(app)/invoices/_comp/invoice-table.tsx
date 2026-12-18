"use client";
// Imports
import { useMemo } from "react";
import { Invoice } from "@/lib/types";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { dateFmt, money } from "@/lib/utils";
import type { RowAction } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, CheckCircle, Trash2 } from "lucide-react";
import { DataTable } from "@/components/table/data-table";

export default function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
    // Locale
    const locale = useLocale();
    // Router
    const router = useRouter();
    // Translations
    const tt = useTranslations("table");
    const t = useTranslations("invoices");
    // Type
    type InvoiceRow = (typeof invoices)[number];

    // Columns
    const columns = useMemo<ColumnDef<InvoiceRow, Invoice>[]>(
        () => [
            {
                accessorKey: "number",
                header: t("number"),
                cell: ({ row }) => <span className="font-medium">{row.original.number}</span>,
            },
            {
                id: "customer",
                accessorFn: (row) => row.customer.fullName,
                header: t("customer"),
                cell: ({ row }) => (
                    <Link
                        href={`/customers/${row.original.customer.id}`}
                        className="hover:underline"
                    >
                        {row.original.customer.fullName}
                    </Link>
                ),
            },
            {
                accessorKey: "issuedAt",
                header: t("date"),
                cell: ({ row }) => dateFmt(row.original.issuedAt, locale),
            },
            {
                accessorKey: "amount",
                header: t("amount"),
                cell: ({ row }) => money(row.original.amount, locale),
            },
            {
                accessorKey: "status",
                header: t("status"),
                cell: ({ row }) => (
                    <Badge variant={row.original.status === "PAID" ? "success" : "neutral"}>
                        {row.original.status}
                    </Badge>
                ),
            },
        ],
        [locale, t]
    );

    const tableLabels = {
        search: tt("search"),
        all: tt("all"),
        reset: tt("reset"),
        columns: tt("columns"),
        actions: tt("actions"),
        empty: t("empty"),
        showing: tt("showing"),
        of: tt("of"),
        perPage: tt("perPage"),
        first: tt("first"),
        prev: tt("prev"),
        next: tt("next"),
        last: tt("last"),
    };

    const rowActions: RowAction<InvoiceRow>[] = [
        {
            label: t("view"), 
            icon: <Eye size={14} />,
            onClick: (row) => router.push(`/invoices/${row.id}`),
        },
        {
            label: t("markPaid"),
            icon: <CheckCircle size={14} />,
            // onClick: (row) => markAsPaid(row.id),
            onClick: (row) => router.push(`/invoices/${row.id}`),
        },
        {
            label: t("delete"),
            icon: <Trash2 size={14} />,
            danger: true,
            // onClick: (row) => handleDelete(row.id),
            onClick: (row) => router.push(`/invoices/${row.id}`),

        },
    ];


    return (<DataTable data={invoices} columns={columns} labels={tableLabels} rowActions={rowActions} />)
}