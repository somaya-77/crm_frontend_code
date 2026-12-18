"use client";
// Imports
import { useState } from "react";
import { call } from "@/lib/client-api";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/form";

export default function SendMessageForm({ customerId, whatsappEnabled }: { customerId: string; whatsappEnabled: boolean }) {
    // Router
    const router = useRouter();
    // Translations
    const t = useTranslations("customers");
    // States
    const [body, setBody] = useState("");
    const [busy, setBusy] = useState(false);
    const [channel, setChannel] = useState(whatsappEnabled ? "WHATSAPP" : "SMS");
    const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

    // Handle send
    async function send() {
        setBusy(true);
        setResult(null);
        const res = await call("messages/send", "POST", { customerId, channel, body });
        setBusy(false);
        if (res.ok) { setBody(""); setResult({ ok: true, text: t("sent") }); }
        else setResult({ ok: false, text: res.error });
        router.refresh();
    }

    return (
        <div className="space-y-2">
            <Select value={channel} onChange={(e) => setChannel(e.target.value)}>
                <option value="WHATSAPP" disabled={!whatsappEnabled}>WhatsApp{whatsappEnabled ? "" : ` (${t("upgradeNeeded")})`}</option>
                <option value="SMS">SMS</option>
            </Select>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Enter your Message..." />

            <Button onClick={send} disabled={busy || !body.trim()} className="w-full">{t("send")}</Button>
            
            {result && <p role="status" className={result.ok ? "text-sm text-emerald-600" : "text-sm text-destructive"}>{result.text}</p>}
        </div>
    );
}