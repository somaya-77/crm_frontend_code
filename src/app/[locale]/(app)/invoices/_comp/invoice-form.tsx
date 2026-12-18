"use client";
// Imports
import { useMemo, useState } from "react";
import { Loader2, CirclePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { call } from "@/lib/client-api";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Path, useForm } from "react-hook-form";
import { InvoiceDefaultValues, InvoiceFormValues, InvoiceSchema } from "@/lib/schemas/new-invoice.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import DynamicForm from "@/components/text-fields/dynamic-form";
import { toast } from "sonner";

export function InvoiceForm({ customers }: { customers: { id: string; fullName: string }[] }) {
  const t = useTranslations("invoices");
  const router = useRouter();
  const [open, setOpen] = useState(false);


  // React form hook
  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(InvoiceSchema),
    defaultValues: InvoiceDefaultValues,
  });

  // Is submitting
  const { isSubmitting } = form.formState;

  // Handle close
  const handleClose = () => {
    setOpen(false);
    form.reset();
  };

  async function onSubmit(data: InvoiceFormValues) {
    const res = await call("invoices", "POST", {
      ...data,
      customerId: data.customerId || undefined
    })

    if (!res.ok) {
      toast.error(res.error || t("somethingWentWrong"));
      return;
    }

    toast.success(t("createdSuccess") || "Customer added successfully");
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
 <Button className="py-5!" onClick={() => setOpen(true)}><CirclePlus />{t("create")}</Button>     
  <Modal open={open} onClose={() => setOpen(false)} title={t("create")}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          {invoiceInputs.map((input) => {

            return (
              <DynamicForm
                key={input.id}
                form={form}
                type={input.type}
                label={t(input.label)}
                name={input.name as Path<InvoiceFormValues>}
                options={input.options}
                required={input.required}
              />
            );
          })}

          <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? t("saving") : t("save")}
          </Button>
        </form>
      </Modal>
    </>
  );
}
