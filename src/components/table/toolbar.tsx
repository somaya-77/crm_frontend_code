"use client";
// Imports
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";

// Types
interface Props { q: string; tier: string, module: string }

// Style
const field = "h-10 rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

// URL-driven search + tier filter. Any change resets to page 1. 
export function Toolbar({ q, tier, module }: Props) {
    // Router
    const router = useRouter();
    // Pathname
    const pathname = usePathname();
    // Search Params
    const params = useSearchParams();
    // States
    const [text, setText] = useState(q);
    // Translations
    const t = useTranslations(module);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text]);

    return (
        <div className="flex flex-col gap-2 md:flex-row 0 w-[70%]">
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
                {/* Search input */}
                <div className="relative flex-1 w-90">
                    <Search size={16} className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input className={`${field} w-full ps-9`} placeholder={t("search")} value={text} onChange={(e) => setText(e.target.value)} />
                </div>

                {/* Select tier */}
                <Select
                    value={tier || "all"}
                    onValueChange={(value) => push({ tier: value === "all" ? "" : value })}
                >
                    <SelectTrigger className={field} aria-label={t("tier")}>
                        <SelectValue placeholder={t("all")} />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                        <SelectItem value="all">{t("all")}</SelectItem>
                        <SelectItem value="VIP">VIP</SelectItem>
                        <SelectItem value="NORMAL">{t("tierNormal")}</SelectItem>
                        <SelectItem value="LOW">{t("tierLow")}</SelectItem>
                    </SelectContent>
                </Select>

                {(q || tier) && (
                    <button className="flex items-center gap-1 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted" onClick={() => { setText(""); push({ q: "", tier: "" }); }}>
                        <X size={14} />{t("reset")}
                    </button>
                )}
            </div>
        </div>
    );
}