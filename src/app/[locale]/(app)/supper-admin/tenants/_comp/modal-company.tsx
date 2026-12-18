"use client";
// Imports
import { Field, Input, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { call } from "@/lib/client-api";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useState, Dispatch, SetStateAction } from "react";
import { Plan } from "@/lib/types";

interface Props {
    open: boolean,
    setOpen: Dispatch<SetStateAction<boolean>>,
    plans: Plan[]
};

export default function ModalCompany({ open, setOpen, plans }: Props) {
    const [error, setError] = useState<string | null>(null);

    // Router
    const router = useRouter();
    // Translations
    const t = useTranslations("admin");
    // Handle Create
    async function create(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        const f = new FormData(e.currentTarget);
        const res = await call("admin/tenants", "POST", Object.fromEntries(f.entries()));
        if (!res.ok) return setError(res.error);
        setOpen(false);
        router.refresh();
    }

    return (
        <Modal open={open} onClose={() => setOpen(false)} title={t("addCompany")}>
            <form onSubmit={create} className="space-y-3">
                <Field label={t("company")}><Input name="name" required /></Field>
                <Field label="Slug" hint={t("slugHint")}><Input name="slug" dir="ltr" pattern="[a-z0-9\-]+" required /></Field>
                <Field label={t("plan")}>
                    <Select name="planId" required defaultValue={plans[0]?.id}>{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                </Field>
                <Field label={t("adminName")}><Input name="adminName" required /></Field>
                <Field label={t("adminEmail")}><Input name="adminEmail" type="email" dir="ltr" required /></Field>
                <Field label={t("adminPassword")}><Input name="adminPassword" type="password" dir="ltr" minLength={8} required /></Field>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full">{t("save")}</Button>
            </form>
        </Modal>
    )
}