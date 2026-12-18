"use client";
// Imports
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { call } from "@/lib/client-api";
import { Field, Agent, User, OpenState } from "@/lib/types";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Modal } from "@/components/ui/modal";
import { useForm, Path } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import DynamicForm from "@/components/text-fields/dynamic-form";
import { CustomerDefaultValues, CustomerFormValues, CustomerSchema } from "@/lib/schemas/new-customer.schema";

// Types
interface CustomerFormProps extends OpenState{
    fields?: Field[];
    users?: User[];
    canAssign?: boolean;
}

export default function CustomerForm({ fields = [], users = [], canAssign, open, setOpen }: CustomerFormProps) {

    // Router
    const router = useRouter();
    // Translations
    const t = useTranslations("customers");
    const tc = useTranslations("common");

    // React form hook
    const form = useForm<CustomerFormValues>({
        resolver: zodResolver(CustomerSchema),
        defaultValues: CustomerDefaultValues,
    });
    // Is submitting
    const { isSubmitting } = form.formState;

    // Handle close
    const handleClose = () => {
        setOpen(false);
        form.reset();
    };

    // Handle submit
    async function onSubmit(data: CustomerFormValues) {
        const sanitizedCustomFields: Record<string, string | number> = {};

        if (data.customFields) {
            fields.forEach((fd) => {
                const rawValue = data.customFields?.[fd.key];
                if (rawValue !== undefined && rawValue !== "") {
                    sanitizedCustomFields[fd.key] =
                        fd.type === "number" ? Number(rawValue) : String(rawValue);
                }
            });
        }

        const res = await call("customers", "POST", {
            ...data,
            email: data.email || undefined,
            company: data.company || undefined,
            city: data.city || undefined,
            assignedAgentId: data.assignedAgentId || undefined,
            customFields: sanitizedCustomFields,
        });

        if (!res.ok) {
            toast.error(res.error || tc("somethingWentWrong"));
            return;
        }

        toast.success(t("createdSuccess") || "Customer added successfully");
        handleClose();
        router.refresh();
    }

    const CustomersInputs = [
        { id: 1, label: "name-label", type: "text", name: "fullName", required: true },
        { id: 2, label: "phone-label", type: "phone", name: "phone", required: true },
        { id: 3, label: "email-label", type: "text", name: "email" },
        { id: 4, label: "company-label", type: "text", name: "company" },
        { id: 5, label: "city-label", type: "text", name: "city" },
        { id: 6, label: "openingBalance-label", type: "number", name: "openingBalance" },
        {
            id: 7, label: "assignedAgentId-label", type: "select", name: "assignedAgentId", options: [ { label: "—", value: "" }, ...users?.map((user) => ({
                label: user.name,
                value: user.id,
            }))],
        },
    ];

    return (
        <Modal open={open} onClose={handleClose} title={t("add")}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                <div className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 1. Fixed fields */}
                    {CustomersInputs.map((input) => {
                        if (input.name === "assignedAgentId" && !canAssign) return null;

                        return (
                            <DynamicForm
                                key={input.id}
                                form={form}
                                type={input.type}
                                label={t(input.label)}
                                name={input.name as Path<CustomerFormValues>}
                                options={input.options}
                                required={input.required}
                            />
                        );
                    })}

                    {/* 2. Dynamic fields */}
                    {fields.map((fd) => (
                        <DynamicForm
                            key={fd.id}
                            form={form}
                            type={fd.type}
                            label={fd.label}
                            name={`customFields.${fd.key}` as Path<CustomerFormValues>}
                        />
                    ))}
                </div>

                <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
                    {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                    {isSubmitting ? tc("saving") : t("save")}
                </Button>
            </form>
        </Modal>
    );
}