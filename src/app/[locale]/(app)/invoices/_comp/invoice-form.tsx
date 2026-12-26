"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, CirclePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { call } from "@/lib/client-api";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Path, useForm } from "react-hook-form";
import {
  InvoiceDefaultValues,
  InvoiceFormValues,
  InvoiceSchema,
} from "@/lib/schemas/new-invoice.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import DynamicForm from "@/components/text-fields/dynamic-form";
import { toast } from "sonner";
import { ItemsInv } from "@/lib/types";

const INVOICE_STATUSES = ["DRAFT", "SENT", "PAID"] as const;
type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

function toInvoiceStatus(status?: string | null): InvoiceStatus {
  return INVOICE_STATUSES.includes(status as InvoiceStatus)
    ? (status as InvoiceStatus)
    : "DRAFT";
}

export type InvoiceFormProps =
  | {
      mode?: "create";
      customers: { id: string; fullName: string }[];
      invoice?: never;
      open?: boolean;
      onOpenChange?: (open: boolean) => void;
    }
  | {
      mode: "edit";
      customers: { id: string; fullName: string }[];
      invoice: ItemsInv | null;
      open: boolean;
      onOpenChange: (open: boolean) => void;
    };

export function InvoiceForm({
  mode = "create",
  customers,
  invoice = null,
  open: controlledOpen,
  onOpenChange,
}: InvoiceFormProps) {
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

  return (
    <>
      {!isEdit && (
        <Button className="py-5!" onClick={() => setOpen(true)}>
          <CirclePlus />
          {t("create")}
        </Button>
      )}

      <Modal
        open={isOpen}
        onClose={handleClose}
        title={isEdit ? t("edit") : t("create")}
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          {invoiceInputs.map((input) => (
            <DynamicForm
              key={input.id}
              form={form}
              type={input.type}
              label={t(input.label)}
              name={input.name as Path<InvoiceFormValues>}
              options={input.options}
              required={input.required}
            />
          ))}

          <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? t("saving") : isEdit ? t("update") : t("save")}
          </Button>
        </form>
      </Modal>
    </>
  );
}