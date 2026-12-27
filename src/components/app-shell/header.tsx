
"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import Link from "next/link";
import Image from "next/image";
import { Menu, PanelLeftClose, PanelLeftOpen, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import ActionIcons from "./action-icons";
import { useLocale, useTranslations } from "next-intl";
import { AppShellProps } from "./app-shell";
import { logoutAction } from "@/lib/actions";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Dispatch, SetStateAction } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";

interface Props extends AppShellProps {
    mobileOpen: boolean;
    setMobileOpen: Dispatch<SetStateAction<boolean>>;
    collapsed: boolean;
    setCollapsed: Dispatch<SetStateAction<boolean>>;
}

export default function Header({
    logoUrl,
    tenantName,
    planName,
    mobileOpen,
    setMobileOpen,
    collapsed,
    setCollapsed,
}: Props) {
    const tc = useTranslations("common");
    const locale = useLocale();
    const { data: session } = useSession();
    const logoutWithLocale = logoutAction.bind(null, locale);

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border/70 bg-card/95 backdrop-blur supports-backdrop-filter:bg-card/80">
            {/* Brand / Sidebar-aligned block */}
            <div
                className={cn(
                    "flex h-full items-center gap-2.5 px-3 transition-[width] duration-200 md:shrink-0 md:border-e md:border-border/70",
                    collapsed ? "md:w-18 md:justify-center md:px-2" : "md:w-64 md:px-4"
                )}
            >
                {/* Mobile Menu Trigger */}
                <button
                    type="button"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background/70 text-foreground hover:bg-accent md:hidden"
                    aria-label="Toggle navigation"
                    aria-expanded={mobileOpen}
                    onClick={() => setMobileOpen((v) => !v)}
                >
                    <Menu className="h-4 w-4" />
                </button>

                <Link href="/" className="flex min-w-0 items-center gap-2.5">
                    {logoUrl ? (
                        <Image
                            src={logoUrl}
                            alt="Logo"
                            width={34}
                            height={34}
                            className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-border"
                        />
                    ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary/70 text-sm font-bold text-primary-foreground shadow-sm">
                            {tenantName.charAt(0).toUpperCase()}
                        </div>
                    )}

                    <div className={cn("min-w-0 leading-tight", collapsed && "md:hidden")}>
                        <p className="truncate text-sm font-semibold text-foreground">{tenantName}</p>
                        {planName && (
                            <p className="truncate text-[11px] text-muted-foreground">{planName}</p>
                        )}
                    </div>
                </Link>
            </div>

            {/* Toolbar */}
            <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 px-2.5 sm:gap-2.5 sm:px-4">
                {/* Desktop Collapse/Expand Sidebar */}
                <button
                    type="button"
                    onClick={() => setCollapsed((v) => !v)}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className="me-auto hidden h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-background/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:inline-flex"
                >
                    {collapsed ? (
                        <PanelLeftOpen className="h-4 w-4" />
                    ) : (
                        <PanelLeftClose className="h-4 w-4" />
                    )}
                </button>

                <div className="hidden sm:flex items-center gap-1.5">
                    <ActionIcons />
                </div>

                <div className="hidden md:flex items-center gap-1.5">
                    <ThemeToggle />
                    {/* <LanguageSwitcher /> */}
                </div>


                <form action={logoutWithLocale} className="shrink-0">
                    <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1.5 rounded-lg px-2.5 text-xs sm:px-3"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{tc("logout")}</span>
                    </Button>
                </form>

                <Link
                    href="/profile"
                    className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 ps-1.5 sm:border-s sm:border-border/70 sm:ps-3 hover:bg-accent/60 transition-colors"
                >
                    <Avatar className="h-8 w-8 ring-1 ring-border">
                        <AvatarImage src={session?.user?.image ?? undefined} />
                        <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                            {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                        </AvatarFallback>
                    </Avatar>

                    <div className="hidden xl:block min-w-0 leading-tight">
                        <p className="truncate text-sm font-semibold text-foreground">
                            {session?.user?.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                            {session?.user?.email}
                        </p>
                    </div>
                </Link>
            </div>
        </header>
    );
}