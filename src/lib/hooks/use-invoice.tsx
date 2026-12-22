"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle, Edit, Eye, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { call } from "@/lib/client-api";
import { dateFmt, money } from "@/lib/utils";
import { Link, useRouter } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Invoice, ItemsInv, RowAction } from "@/lib/types";


export const UseInvoicesHook = (invoices: ItemsInv[]) => {
    const locale = useLocale();
    const router = useRouter();
    const tt = useTranslations("table");
    const t = useTranslations("invoices");

    type InvoiceRow = (typeof invoices)[number];

    // Delete modal state
    const [deletingRow, setDeletingRow] = useState<InvoiceRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Edit modal state
    const [editingRow, setEditingRow] = useState<InvoiceRow | null>(null);

    async function markAsPaid(id: string) {
        const res = await call(`invoices/${id}`, "PATCH", { status: "PAID" });
        if (!res.ok) {
            toast.error(res.error || t("somethingWentWrong"));
            return;
        }
        toast.success(t("markPaid"));
        router.refresh();
    }

    function openEdit(row: InvoiceRow) {
        setEditingRow(row);
    }

    async function confirmDelete() {
        if (!deletingRow) return;
        setDeleting(true);

        const res = await call(`invoices/${deletingRow.id}`, "DELETE");
        setDeleting(false);

        if (!res.ok) {
            toast.error(res.error || t("somethingWentWrong"));
            return;
        }

        toast.success(t("deletedSuccess") || "Deleted");
        setDeletingRow(null);
        router.refresh();
    }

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
            onClick: (row) => markAsPaid(row.id),
        },
        {
            label: t("edit"),
            icon: <Edit size={14} />,
            onClick: (row) => openEdit(row),
        },
        {
            label: t("delete"),
            icon: <Trash2 size={14} />,
            danger: true,
            onClick: (row) => setDeletingRow(row),
        },
    ];


    return { columns, tableLabels, rowActions, t, editingRow, setEditingRow, deletingRow, setDeletingRow, deleting, confirmDelete }
}