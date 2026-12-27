import { cookies } from "next/headers";
import MessagesView, { MessageThread, TemplateItem } from "./message-view";


type SearchParams = Promise<{ customerId?: string }>;

async function getJson<T>(path: string, cookieHeader: string): Promise<T | null> {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    try {
        const res = await fetch(`${baseUrl}/api/proxy/${path}`, {
            headers: { cookie: cookieHeader },
            cache: "no-store",
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

export default async function MessagesPage({
    searchParams,
}: {
    searchParams: SearchParams;
}) {
    const { customerId } = await searchParams;
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    const [threadsRes, templatesRes, tenantRes] = await Promise.all([
        getJson<{ threads?: MessageThread[] }>("messages/threads", cookieHeader),
        getJson<{ templates?: TemplateItem[] }>("messages/templates", cookieHeader),
        getJson<{ plan?: { whatsapp?: boolean }; whatsapp?: boolean }>("tenant/me", cookieHeader),
    ]);

    const threads = Array.isArray(threadsRes?.threads) ? threadsRes.threads : [];
    const templates = Array.isArray(templatesRes?.templates) ? templatesRes.templates : [];
    const whatsappEnabled = Boolean(
        tenantRes?.plan?.whatsapp ?? tenantRes?.whatsapp ?? false
    );

    return (
        <MessagesView
            initialThreads={threads}
            templates={templates}
            initialCustomerId={customerId}
            whatsappEnabled={whatsappEnabled}
        />
    );
}