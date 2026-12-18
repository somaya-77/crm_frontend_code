"use client";
// Imports
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { call } from "@/lib/client-api";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Modal } from "@/components/ui/modal";
import { Member, OpenState } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Path, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DynamicForm from "@/components/text-fields/dynamic-form";
import { UserDefaultValues, UserFormValues, UserSchema } from "@/lib/schemas/new-user.schema";
import { UsersInputs } from "@/lib/constants/data-forms.constants";

interface Props extends OpenState {
    managers: Member[];
}
export default function TeamForm({ open, setOpen, managers }: Props) {
    // Router
    const router = useRouter();
    // Translations
    const t = useTranslations("team");
    // Data
    const data = UsersInputs(managers);

    // React form hook
    const form = useForm<UserFormValues>({
        resolver: zodResolver(UserSchema),
        defaultValues: UserDefaultValues,
    });
    // Is submitting
    const { isSubmitting } = form.formState;

    // Handle close
    const handleClose = () => {
        setOpen(false);
        form.reset();
    };

    // Handle onSubmit
    async function onSubmit(data: UserFormValues) {
        const res = await call("users", "POST", {
            ...data,
            managerId: data.managerId || undefined,
        });

        if (!res.ok) {
            toast.error(res.error || t("somethingWentWrong"));
            return;
        }

        toast.success(t("createdSuccess") || "Customer added successfully");
        handleClose();
        router.refresh();
    }


    return (
        <Modal open={open} onClose={() => setOpen(false)} title={t("add")}>
            {/* Add new user */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                {data.map((input) => {
                    return (
                        <DynamicForm
                            key={input.id}
                            form={form}
                            type={input.type}
                            label={t(input.label)}
                            name={input.name as Path<UserFormValues>}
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
    )
}