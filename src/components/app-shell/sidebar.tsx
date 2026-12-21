
"use client";

import { cn } from "@/lib/utils";
import { NAV } from "@/lib/constants";
import { AppShellProps } from "./app-shell";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { X, ChevronRight, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import ActionIcons from "./action-icons";

interface Props extends AppShellProps {
    collapsed?: boolean;
    isMobileDrawer?: boolean;
    onToggleCollapse?: () => void;
    onCloseMobile: () => void;
}

export default function Sidebar({
    role,
    userName,
    tenantName,
    planName,
    collapsed = false,
    isMobileDrawer = false,
    onCloseMobile,
}: Props) {
    const pathname = usePathname();
    const t = useTranslations("nav");

    const links = NAV.filter((n) => (n.roles as readonly string[]).includes(role));
    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    return (
        <aside
            className={cn(
                "flex h-full flex-col border-e border-border/70 bg-card/95 text-card-foreground transition-[width] duration-200",
                collapsed ? "w-18" : "w-64"
            )}
        >
            {/* Mobile Drawer Header with explicit Close button */}
            {isMobileDrawer && (
                <div className="flex items-center justify-between border-b border-border/70 px-4 py-3.5">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{tenantName}</p>
                        {planName && (
                            <p className="truncate text-[11px] text-muted-foreground">{planName}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close sidebar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background/70 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* Section label */}
            {!collapsed && (
                <div className="px-4 pt-4 pb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                        {t("menu") ?? "Menu"}
                    </span>
                </div>
            )}

            {/* Navigation items */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-2">
                {links.map(({ href, key, icon: Icon }) => {
                    const active = isActive(href);
                    const label = t(key);

                    return (
                        <Link
                            key={href}
                            href={href}
                            title={collapsed ? label : undefined}
                            onClick={onCloseMobile}
                            className={cn(
                                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                                collapsed && "justify-center px-0",
                                active
                                    ? "bg-primary/12 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.25)]"
                                    : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                            )}
                        >
                            {/* Active indicator bar */}
                            {active && !collapsed && (
                                <span className="absolute inset-s-0 h-5 w-1 rounded-e-full bg-primary" />
                            )}

                            <Icon
                                className={cn(
                                    "h-4 w-4 shrink-0 transition-transform group-hover:scale-105",
                                    active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                )}
                            />

                            {!collapsed && (
                                <>
                                    <span className="flex-1 truncate">{label}</span>
                                    {active && (
                                        <ChevronRight className="h-3.5 w-3.5 opacity-70 rtl:rotate-180" />
                                    )}
                                </>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Mobile-only quick actions (Theme, Language, ActionIcons) */}
            {isMobileDrawer && (
                <div className="space-y-2.5 border-t border-border/70 p-3 sm:hidden">
                    <div className="flex items-center justify-between gap-2">
                        <ActionIcons />
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <LanguageSwitcher />
                    </div>
                </div>
            )}

            {/* Footer user pill */}
            <div className="border-t border-border/70 p-2.5">
                <div
                    className={cn(
                        "flex items-center gap-2.5 rounded-xl bg-muted/50 px-3 py-2",
                        collapsed && "justify-center px-0"
                    )}
                >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
                    {!collapsed && (
                        <p className="truncate text-xs font-medium text-muted-foreground">{userName}</p>
                    )}
                </div>
            </div>
        </aside>
    );
}