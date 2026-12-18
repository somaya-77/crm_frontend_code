"use client";
// Imports
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { call } from "@/lib/client-api";
import { Label } from "@/components/ui/label";
import { useRouter } from "@/i18n/navigation";
import { HeadersCustomers } from "@/lib/constants";
import { Download, FileDown, Upload } from "lucide-react";

export default function ImportAndExportBtns({  t, length }: {  t: any, length: number }) {
    // Router
    const router = useRouter();

    function pick(row: Record<string, unknown>, keys: string[]): string {
        for (const k of keys) {
            const v = row[k];
            if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
        }
        return "";
    }
    // Handle onImport
    async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        try {
            const buffer = await file.arrayBuffer();
            const wb = XLSX.read(buffer, { type: "array" });
            const sheet = wb.Sheets[wb.SheetNames[0]];
            const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });

            // trim header names so " الاسم " still matches
            const normalized = data.map((row) =>
                Object.fromEntries(Object.entries(row).map(([k, v]) => [k.trim(), v]))
            );

            const rows = normalized
                .map((r) => ({
                    fullName: pick(r, HeadersCustomers.fullName),
                    phone: pick(r, HeadersCustomers.phone),
                    email: pick(r, HeadersCustomers.email) || undefined,
                    company: pick(r, HeadersCustomers.company) || undefined,
                    city: pick(r, HeadersCustomers.city) || undefined,
                    openingBalance: Number(pick(r, HeadersCustomers.balance).replace(/,/g, "")) || 0
                }))
                .filter((r) => r.fullName.length >= 2 && r.phone.length >= 6);

            if (rows.length === 0) return toast.error(t("noValidRows"));

            const res = await call<{
                imported: number;
                skipped: number;
                duplicatesInDb: number;
                duplicatesInFile: number;
            }>("customers/import", "POST", { rows });

            if (!res.ok) return toast.error(res.error);
            const { imported, skipped, duplicatesInDb, duplicatesInFile } = res.data;

            if (imported === 0) {
                // Nothing was added: explain why
                toast.warning(t("importNothingNew", { count: duplicatesInDb + duplicatesInFile }));
            } else if (skipped > 0) {
                toast.success(t("importPartial", { imported, skipped }), {
                    description: t("importSkippedDetails", { inDb: duplicatesInDb, inFile: duplicatesInFile })
                });
            } else {
                toast.success(t("importSuccess", { imported }));
            }
            router.refresh();
        } catch {
            toast.error(t("invalidFile"));
        }
    }

    return (
        <div className="space-x-2">
            {/* Import btn */}
            <Label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border bg-card px-4 text-sm font-medium hover:bg-muted">
                <Upload className="h-4 w-4" /> {t("import")}
                <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={onImport} />
            </Label>

            {length > 0 ? (
                // Export btn 
                <a href="/api/proxy/customers/export" className="inline-flex h-10 items-center gap-2 rounded-md border bg-card px-4 text-sm font-medium hover:bg-muted">
                    <Download className="h-4 w-4" /> {t("export")}
                </a>
            ) : (
                // Template btn 
                <a href="/api/proxy/customers/template" className="inline-flex h-10 items-center gap-2 rounded-md border bg-card px-4 text-sm font-medium hover:bg-muted" >
                    <FileDown className="h-4 w-4" /> {t("template")}
                </a>
            )
            }
        </div >
    )
}