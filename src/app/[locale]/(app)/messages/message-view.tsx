"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
    Send,
    Loader2,
    MessageSquare,
    Search,
    AlertCircle,
    ExternalLink,
    Smartphone,
    MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { call } from "@/lib/client-api";
import { dateFmt } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";

export type Channel = "SMS" | "WHATSAPP";
export type MsgStatus = "PENDING" | "SENT" | "FAILED";

export type MessageItem = {
    id: string;
    channel: Channel;
    status: MsgStatus;
    body: string;
    error?: string | null;
    sentAt?: string | null;
    createdAt: string;
};

export type MessageThread = {
    customerId: string;
    customerName: string;
    phone: string;
    lastMessage?: string | null;
    lastChannel?: Channel | null;
    lastStatus?: MsgStatus | null;
    lastAt?: string | null;
};

export type TemplateItem = {
    id: string;
    name: string;
    body: string;
};

function toWaUrl(phone: string) {
    const digits = phone.replace(/[^\d]/g, "");
    return digits ? `https://wa.me/${digits}` : null;
}

function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export default function MessagesView({
    initialThreads,
    templates = [],
    initialCustomerId,
    whatsappEnabled = true,
}: {
    initialThreads: MessageThread[];
    templates?: TemplateItem[];
    initialCustomerId?: string;
    whatsappEnabled?: boolean;
}) {
    const t = useTranslations("messages");
    const locale = useLocale();

    const safeThreads = Array.isArray(initialThreads) ? initialThreads : [];
    const [threads, setThreads] = useState<MessageThread[]>(safeThreads);
    const [selectedId, setSelectedId] = useState<string>(
        initialCustomerId || safeThreads[0]?.customerId || ""
    );
    const [query, setQuery] = useState("");
    const [messages, setMessages] = useState<MessageItem[]>([]);
    const [loadingThreads, setLoadingThreads] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);

    const [channel, setChannel] = useState<Channel>(
        whatsappEnabled ? "WHATSAPP" : "SMS"
    );
    const [draft, setDraft] = useState("");
    const [sending, setSending] = useState(false);

    async function fetchThreads(q = "") {
        setLoadingThreads(true);
        const suffix = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
        const res = await call(`messages/threads${suffix}`, "GET");
        setLoadingThreads(false);
        if (res.ok) {
            const list = (res.data as { threads?: MessageThread[] } | undefined)?.threads;
            if (Array.isArray(list)) setThreads(list);
        }
    }

    async function fetchMessages(customerId: string) {
        if (!customerId) return;
        setLoadingMessages(true);
        const res = await call(
            `messages/customer/${encodeURIComponent(customerId)}`,
            "GET"
        );
        setLoadingMessages(false);
        if (!res.ok) {
            toast.error(res.error || t("loadFailed"));
            return;
        }
        const list = (res.data as { messages?: MessageItem[] } | undefined)?.messages;
        setMessages(Array.isArray(list) ? list : []);
    }

    useEffect(() => {
        if (selectedId) {
            fetchMessages(selectedId);
        }
    }, [selectedId]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchThreads(query);
        }, 250);
        return () => clearTimeout(timer);
    }, [query]);

    async function handleSend(e: React.FormEvent) {
        e.preventDefault();
        const text = draft.trim();
        if (!selectedId || !text || sending) return;

        setSending(true);
        const res = await call("messages/send", "POST", {
            customerId: selectedId,
            channel,
            body: text,
        });
        setSending(false);

        if (!res.ok) {
            toast.error(res.error || t("sendFailed"));
            return;
        }

        const data = res.data as MessageItem | { message?: MessageItem } | undefined;
        const saved: MessageItem | undefined =
            data && ("id" in data ? data : data.message);

        if (saved) {
            setMessages((prev) => [...prev, saved]);
            setThreads((prev) =>
                prev.map((th) =>
                    th.customerId === selectedId
                        ? {
                            ...th,
                            lastMessage: saved.body,
                            lastChannel: saved.channel,
                            lastStatus: saved.status,
                            lastAt: saved.createdAt,
                        }
                        : th
                )
            );
        }

        setDraft("");
        toast.success(t("sent"));
    }

    const activeThread = threads.find((th) => th.customerId === selectedId);
    const waHref = activeThread ? toWaUrl(activeThread.phone) : null;

    return (
        <div className="grid h-[calc(100vh-8.5rem)] min-h-[560px] grid-cols-1 gap-4 md:grid-cols-12">
            {/* قائمة العملاء */}
            <aside className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 md:col-span-4">
                <div className="border-b border-border/70 p-3">
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-2.5 start-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t("search")}
                            className="h-9 ps-9 bg-background/60"
                        />
                    </div>
                </div>

                <div className="min-h-0 flex-1 divide-y divide-border/50 overflow-y-auto">
                    {loadingThreads && threads.length === 0 ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                    ) : threads.length === 0 ? (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                            {t("noThreads")}
                        </div>
                    ) : (
                        threads.map((th) => {
                            const active = th.customerId === selectedId;
                            return (
                                <button
                                    key={th.customerId}
                                    type="button"
                                    onClick={() => setSelectedId(th.customerId)}
                                    className={`flex w-full items-center gap-3 p-3.5 text-start transition ${active
                                            ? "bg-primary/12 border-s-2 border-s-primary"
                                            : "hover:bg-muted/40"
                                        }`}
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                                        {getInitials(th.customerName) || "?"}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-medium">
                                                {th.customerName}
                                            </span>
                                            {th.lastAt && (
                                                <span className="shrink-0 text-[11px] text-muted-foreground">
                                                    {dateFmt(th.lastAt, locale)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-0.5 flex items-center justify-between gap-2">
                                            <p className="truncate text-xs text-muted-foreground" dir="ltr">
                                                {th.lastMessage || th.phone}
                                            </p>
                                            {th.lastChannel && (
                                                <Badge variant="neutral" className="text-[10px]">
                                                    {th.lastChannel}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </aside>

            {/* نافذة المحادثة والإرسال */}
            <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 md:col-span-8">
                {!activeThread ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
                        <MessageSquare className="h-8 w-8 opacity-70" />
                        <p className="text-sm">{t("selectThread")}</p>
                    </div>
                ) : (
                    <>
                        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                                    {getInitials(activeThread.customerName) || "?"}
                                </div>
                                <div>
                                    <h2 className="text-sm font-semibold leading-tight">
                                        {activeThread.customerName}
                                    </h2>
                                    <p className="text-xs text-muted-foreground" dir="ltr">
                                        {activeThread.phone}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {templates.length > 0 && (
                                    <Select
                                        value=""
                                        className="h-9 text-xs"
                                        onChange={(e) => {
                                            const tpl = templates.find((x) => x.id === e.target.value);
                                            if (tpl) {
                                                setDraft(
                                                    tpl.body.replaceAll("{{name}}", activeThread.customerName)
                                                );
                                            }
                                        }}
                                    >
                                        <option value="">{t("templates")}</option>
                                        {templates.map((tpl) => (
                                            <option key={tpl.id} value={tpl.id}>
                                                {tpl.name}
                                            </option>
                                        ))}
                                    </Select>
                                )}

                                {/* تبديل القناة بشكل أوضح من dropdown مقفول */}
                                <div className="inline-flex rounded-lg border border-border/70 bg-background/60 p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setChannel("SMS")}
                                        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${channel === "SMS"
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <Smartphone className="h-3.5 w-3.5" />
                                        SMS
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!whatsappEnabled}
                                        onClick={() => setChannel("WHATSAPP")}
                                        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${channel === "WHATSAPP"
                                                ? "bg-emerald-600 text-white"
                                                : "text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                            }`}
                                    >
                                        <MessageCircle className="h-3.5 w-3.5" />
                                        WhatsApp
                                    </button>
                                </div>

                                {waHref && (
                                    <a
                                        href={waHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 px-3 text-xs text-muted-foreground transition hover:bg-muted/50 hover:text-foreground"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                        wa.me
                                    </a>
                                )}
                            </div>
                        </header>

                        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
                            {loadingMessages ? (
                                <div className="flex justify-center py-12">
                                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-sm text-muted-foreground">
                                    <p>{t("emptyThread")}</p>
                                    <p className="text-xs opacity-75">
                                        {t("placeholder")}
                                    </p>
                                </div>
                            ) : (
                                messages.map((m) => (
                                    <div key={m.id} className="flex justify-end">
                                        <div className="max-w-[78%] rounded-2xl rounded-ee-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-sm">
                                            <p className="whitespace-pre-wrap break-words leading-relaxed">
                                                {m.body}
                                            </p>
                                            <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] opacity-80">
                                                <span>{m.channel}</span>
                                                <span>·</span>
                                                <span>{m.status}</span>
                                                <span>·</span>
                                                <span>{dateFmt(m.createdAt, locale)}</span>
                                            </div>
                                            {m.status === "FAILED" && m.error && (
                                                <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-destructive/25 px-2.5 py-1.5 text-[11px]">
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                    <span>{m.error}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <form
                            onSubmit={handleSend}
                            className="flex items-center gap-2.5 border-t border-border/70 bg-background/40 p-3.5"
                        >
                            <Input
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                placeholder={t("placeholder")}
                                disabled={sending}
                                className="h-10 bg-background/80"
                            />
                            <Button
                                type="submit"
                                disabled={sending || !draft.trim()}
                                className="h-10 shrink-0 gap-2 px-4"
                            >
                                {sending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                                <span>{t("send")}</span>
                            </Button>
                        </form>
                    </>
                )}
            </section>
        </div>
    );
}