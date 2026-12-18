"use client";
// Imports
import { Field, User } from "@/lib/types";
import { CirclePlus } from "lucide-react";
import CustomerForm from "./customer-form";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useSearchParams } from "next/navigation";
import { Toolbar } from "@/components/table/toolbar";
import { usePathname, useRouter } from "@/i18n/navigation";
import ImportAndExportBtns from "@/components/import-and-export-btns";

// Types
interface Props { q: string; tier: string, fields: Field[], users: User[] , canAssign: boolean}

// URL-driven search + tier filter. Any change resets to page 1. 
export function CustomerToolbar({ q, tier, fields, users, canAssign }: Props) {
    // Router
    const router = useRouter();
    // Pathname
    const pathname = usePathname();
    // Search Params
    const params = useSearchParams();
    // Translations
    const t = useTranslations("customers");
    // States
    const [text, setText] = useState(q);
    const [open, setOpen] = useState(false);

    // Push new query params to the URL, resetting page to 1.
    const push = (patch: Record<string, string>) => {
        const sp = new URLSearchParams(params.toString());
        Object.entries(patch).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
        sp.set("page", "1");
        router.push(`${pathname}?${sp.toString()}`);
    };

    // Keep the input in sync when the URL changes from elsewhere (e.g. reset button).
    useEffect(() => setText(q), [q]);

    // Debounce typing before touching the URL.
    useEffect(() => {
        if (text === q) return;
        const id = setTimeout(() => push({ q: text }), 400);
        return () => clearTimeout(id);
    }, [text]);


    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Title */}
                <h1 className="text-xl font-semibold"> {t("title")}</h1>
                <div className="flex flex-wrap gap-2">
                    {/* Import & Export btns */}
                    <ImportAndExportBtns t={t} length={fields.length}/>
                    {/* Add new customer */}
                    <Button className="py-5!" onClick={() => setOpen(true)}><CirclePlus />{t("add")}</Button>
                </div>
            </div>

            <div className="flex flex-col gap-2 md:flex-row md:items-center">
                {/* dynamic toolbar */}
                <Toolbar q={q} tier={tier} module="customers" />
                {/* customer form */}
                {open && <CustomerForm open={open} setOpen={setOpen} fields={fields} users={users} canAssign={canAssign}/>}
            </div>
        </div>
    );
}