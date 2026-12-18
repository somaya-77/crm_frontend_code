"use client";
import { call } from "@/lib/client-api";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function DeleteCustomer({ customerId }: { customerId: string }) {
    // Router
    const router = useRouter();
    // Translations
    const t = useTranslations("customers");
    // Handle Remove Customers
    async function remove() {
        if (!confirm(t("confirmDelete"))) return;
        const res = await call(`customers/${customerId}`, "DELETE");
        if (res.ok) router.replace("/customers");
    }
    
    return <Button variant="destructive" onClick={remove} className="w-full">{t("delete")}</Button>;
}