"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { call } from "@/lib/client-api";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/form";

export function ActivityForm({ customerId }: { customerId: string }) {
  const t = useTranslations("customers");
  const router = useRouter();
  const [type, setType] = useState("NOTE");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const res = await call("activities", "POST", { customerId, type, content });
    setBusy(false);
    if (res.ok) { setContent(""); router.refresh(); }
  }

  return (
    <div className="space-y-2">
      <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder={t("notePlaceholder")} />
      <div className="flex gap-2">
        <Select value={type} onChange={(e) => setType(e.target.value)} className="w-32">
          <option value="NOTE">{t("typeNote")}</option>
          <option value="CALL">{t("typeCall")}</option>
          <option value="EMAIL">{t("typeEmail")}</option>
        </Select>
        <Button onClick={submit} disabled={busy || !content.trim()}>{t("addActivity")}</Button>
      </div>
    </div>
  );
}



