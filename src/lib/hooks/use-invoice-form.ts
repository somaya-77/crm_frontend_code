"use client";
// Imports
import { useEffect, useMemo, useState } from "react";
import { call } from "@/lib/client-api";
import { useRouter } from "@/i18n/navigation";
import { useForm } from "react-hook-form";
import {
    InvoiceDefaultValues,
    InvoiceFormValues,
    InvoiceSchema,
} from "@/lib/schemas/new-invoice.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { InvoiceFormProps } from "@/app/[locale]/(app)/invoices/_comp/invoice-form";
import { useTranslations } from "next-intl";

const INVOICE_STATUSES = ["DRAFT", "SENT", "PAID"] as const;
type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

function toInvoiceStatus(status?: string | null): InvoiceStatus {
    return INVOICE_STATUSES.includes(status as InvoiceStatus)
        ? (status as InvoiceStatus)
        : "DRAFT";
}


export const UseInvoiceForm = ({ mode = "create",
    customers,
    invoice = null,
    open: controlledOpen,
    onOpenChange, }: InvoiceFormProps) => {
    const t = useTranslations("invoices");
    const router = useRouter();
    const [internalOpen, setInternalOpen] = useState(false);

    const isEdit = mode === "edit";
    const isOpen = isEdit ? Boolean(controlledOpen) : internalOpen;

    const setOpen = (next: boolean) => {
        if (isEdit) {
            onOpenChange?.(next);
        } else {
            setInternalOpen(next);
        }
    };

    const form = useForm<InvoiceFormValues>({
        resolver: zodResolver(InvoiceSchema),
        defaultValues: InvoiceDefaultValues,
    });

    const { isSubmitting } = form.formState;

    useEffect(() => {
        if (!isOpen) return;

        if (isEdit && invoice) {
            const itemsList = Array.isArray(invoice)
                ? (invoice as Array<{
                    qty?: number;
                    price?: number;
                    description?: string;
                }>)
                : [];
            const firstItem = itemsList[0];

            form.reset({
                customerId: invoice.customer?.id ?? "",
                qty: Number(firstItem?.qty ?? 1),
                price: Number(firstItem?.price ?? invoice.amount ?? 0),
                status: toInvoiceStatus(invoice.status),
                description: firstItem?.description ?? "",
            });
        } else if (!isEdit) {
            form.reset(InvoiceDefaultValues);
        }
    }, [isOpen, isEdit, invoice, form]);

    const handleClose = () => {
        setOpen(false);
        form.reset(InvoiceDefaultValues);
    };

    async function onSubmit(data: InvoiceFormValues) {
        const qty = Number(data.qty);
        const price = Number(data.price);

        const items = [
            {
                description: data.description?.trim() || undefined,
                qty,
                price,
            },
        ];

        const payload = isEdit
            ? {
                customerId: data.customerId || undefined,
                status: data.status,
                amount: Number((qty * price).toFixed(2)),
                items,
            }
            : {
                customerId: data.customerId || undefined,
                status: data.status,
                items,
            };

        const res =
            isEdit && invoice
                ? await call(`invoices/${invoice.id}`, "PATCH", payload)
                : await call("invoices", "POST", payload);

        if (!res.ok) {
            toast.error(res.error || t("somethingWentWrong"));
            return;
        }

        toast.success(
            isEdit
                ? t("updatedSuccess") || "Invoice updated successfully"
                : t("createdSuccess") || "Invoice created successfully"
        );
        handleClose();
        router.refresh();
    }

    const invoiceInputs = useMemo(
        () => [
            {
                id: 1,
                label: "customer",
                type: "select",
                name: "customerId",
                required: true,
                options: [
                    { label: "—", value: "" },
                    ...customers.map((c) => ({
                        label: c.fullName,
                        value: c.id,
                    })),
                ],
            },
            {
                id: 3,
                label: "qty",
                type: "number",
                name: "qty",
                required: true,
            },
            {
                id: 4,
                label: "price",
                type: "number",
                name: "price",
                required: true,
            },
            {
                id: 5,
                label: "status",
                type: "select",
                name: "status",
                options: [
                    { label: "DRAFT", value: "DRAFT" },
                    { label: "SENT", value: "SENT" },
                    { label: "PAID", value: "PAID" },
                ],
            },
            {
                id: 2,
                label: "description",
                type: "textarea",
                name: "description",
                required: true,
            },
        ],
        [customers]
    );

    return { t, isEdit, setOpen, isOpen, handleClose, form, invoiceInputs, onSubmit, isSubmitting }

}