import { api } from "@/lib/api";
import { Invoice } from "@/lib/types";
import InvoiceTable from "./_comp/invoice-table";
import { getTranslations } from "next-intl/server";
import { InvoiceForm } from "./_comp/invoice-form";

export default async function InvoicesPage({ params }: { params: Promise<{ locale: string }> }) {

  // Translations
  const t = await getTranslations("invoices");

  // Fetch [invoices, customers]
  const [invoices, customers] = await Promise.all([
    api<Invoice[]>("/invoices"),
    api<{ items: { id: string; fullName: string }[] }>("/customers?pageSize=100")
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <InvoiceForm customers={customers.items} />
      </div>
      <InvoiceTable invoices={invoices}/>
    </div>
  );
}
