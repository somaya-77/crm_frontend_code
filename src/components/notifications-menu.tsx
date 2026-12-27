"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, CheckCheck, AlertTriangle, CheckSquare, FileText, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { call } from "@/lib/client-api";
import { dateFmt } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type NotificationType = "TASK_DUE" | "MESSAGE_FAILED" | "INVOICE_SENT";

export type NotificationItem = {
    id: string;
    type: NotificationType;
    title: string;
    description?: string;
    href: string;
    createdAt: string;
};

const STORAGE_KEY = "crm_read_notifications_v1";

function readStoredIds(): string[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
        return [];
    }
}

function writeStoredIds(ids: string[]) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(-200)));
    } catch {
        // ignore storage quota errors
    }
}

export default function NotificationsMenu() {
    const t = useTranslations("notifications");
    const locale = useLocale();

    const [open, setOpen] = useState(false);
    const [items, setItems] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [readIds, setReadIds] = useState<string[]>(() => readStoredIds());
    const containerRef = useRef<HTMLDivElement>(null);

    const readSet = useMemo(() => new Set(readIds), [readIds]);
    const unreadCount = useMemo(
        () => items.filter((item) => !readSet.has(item.id)).length,
        [items, readSet]
    );

    async function loadNotifications() {
        setLoading(true);
        const res = await call("notifications", "GET");
        setLoading(false);
        if (!res.ok) return;
        const list = (res.data as { notifications?: NotificationItem[] } | undefined)?.notifications;
        if (Array.isArray(list)) setItems(list);
    }

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 60_000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!open) return;
        loadNotifications();
        function onDocClick(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, [open]);

    function markAsRead(id: string) {
        setReadIds((prev) => {
            if (prev.includes(id)) return prev;
            const next = [...prev, id];
            writeStoredIds(next);
            return next;
        });
    }

    function markAllAsRead() {
        const merged = Array.from(new Set([...readIds, ...items.map((i) => i.id)]));
        setReadIds(merged);
        writeStoredIds(merged);
    }

    function renderIcon(type: NotificationType) {
        if (type === "MESSAGE_FAILED") {
            return <AlertTriangle className="h-4 w-4 text-destructive" />;
        }
        if (type === "INVOICE_SENT") {
            return <FileText className="h-4 w-4 text-primary" />;
        }
        return <CheckSquare className="h-4 w-4 text-amber-500" />;
    }

    return (
        <div ref={containerRef} className="relative shrink-0">
            <Button
                type="button"
                size="sm"
                // variant="outline"
                onClick={() => setOpen((v) => !v)}
                className="relative h-8 w-8 rounded-lg p-0"
                aria-label={t("title")}
            >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                    <span className="absolute -inset-e-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </Button>

            {open && (
                <div className="absolute inset-e-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border/80 bg-card text-popover-foreground shadow-lg sm:w-96">

                    <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">{t("title")}</span>
                            {unreadCount > 0 && (
                                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={markAllAsRead}
                                className="inline-flex items-center gap-1 text-xs text-muted-foreground transition hover:text-foreground"
                            >
                                <CheckCheck className="h-3.5 w-3.5" />
                                {t("markAllRead")}
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 custom-scrollbar divide-y divide-border/50 overflow-y-auto overscroll-contain scrollbar-gutter-stable">
                        {loading && items.length === 0 ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                            </div>
                        ) : items.length === 0 ? (
                            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                                {t("empty")}
                            </div>
                        ) : (
                            items.map((item) => {
                                const isRead = readSet.has(item.id);
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        onClick={() => {
                                            markAsRead(item.id);
                                            setOpen(false);
                                        }}
                                        className={`flex items-start gap-3 px-4 py-3 text-start transition hover:bg-muted/50 ${isRead ? "opacity-70" : "bg-primary/5"
                                            }`}
                                    >
                                        <div className="mt-0.5 shrink-0">{renderIcon(item.type)}</div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-xs font-semibold">{item.title}</p>
                                                {!isRead && (
                                                    <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                                                )}
                                            </div>
                                            {item.description && (
                                                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                                                    {item.description}
                                                </p>
                                            )}
                                            <p className="mt-1 text-[10px] text-muted-foreground">
                                                {dateFmt(item.createdAt, locale)}
                                            </p>
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}