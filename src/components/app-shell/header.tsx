"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
// Imports
import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "../ui/button";
import ActionIcons from "./action-icons";
import { useTranslations } from "next-intl";
import { AppShellProps } from "./app-shell";
import { logoutAction } from "@/lib/actions";
import { useSession } from "next-auth/react";
import { Dispatch, SetStateAction } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";

// Type definitions
interface Props extends AppShellProps {
    setOpen: Dispatch<SetStateAction<boolean>>
}

export default function Header({ setOpen, logoUrl, tenantName, planName }: Props) {
    // Translations
    const tc = useTranslations("common");
    // Session
    const { data: session } = useSession();

    return (
        <header className="flex items-center border-b bg-card  px-4">
            {/* Company Logo */}
            <div className="flex items-center gap-3 w-60 py-2 border-r">
                {logoUrl ? (
                    <Image src={logoUrl} alt="Logo" width={36} height={36} className="rounded-md object-cover" />
                ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary font-bold text-primary-foreground">{tenantName.charAt(0)}</div>
                )}
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{tenantName}</p>
                    {planName && <p className="text-xs opacity-70">{planName}</p>}
                </div>
            </div>

            <div className="flex  flex-1 items-center gap-3 py-2 px-4">
                {/* Mobile Menu Button */}
                <button className="rounded p-2 bg-background" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
                    <Menu className="h-5 w-5" />
                </button>
                {/* Search */}
                {/* pnpm dlx shadcn@latest add command */}

                <div className="flex flex-1 items-center justify-end gap-5">
                    {/* Action Icons => (setting page - notifications - messages) */}
                    <ActionIcons />

                    {/* logout */}
                    <div>
                        <form action={logoutAction}>
                            <Button size="sm">
                                {tc("logout")}
                            </Button>
                        </form>
                    </div>
                </div>

                <ThemeToggle />
                    <LanguageSwitcher />
            </div>

            {/* profile */}
            <div className="flex justify-end">
                <Link href="/profile" className="flex items-center gap-3 py-2 px-4 border-l">
                    <Avatar>
                        <AvatarImage src={session?.user?.image ?? undefined} />
                        <AvatarFallback>
                            {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                        </AvatarFallback>
                    </Avatar>

                    <div>
                        <h3 className="text-sm text-primary-foreground font-semibold">{session?.user?.name}</h3>
                        <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
                    </div>
                </Link>
            </div>
        </header>
    );
}