"use client";

// Imports
import { cn } from "@/lib/utils";
import { LogOut } from "lucide-react";
import { NAV } from "@/lib/constants";
import { AppShellProps } from "./app-shell";
import { useTranslations } from "next-intl";
import { Dispatch, SetStateAction } from "react";
import { Link, usePathname } from "@/i18n/navigation";

// Type definitions
interface Props extends AppShellProps {
    setOpen: Dispatch<SetStateAction<boolean>>
}

export default function Sidebar({ role, userName, tenantName, logoUrl, planName, setOpen }: Props) {
    // Hooks
    const pathname = usePathname();

    // Translations
    const t = useTranslations("nav");
    const tc = useTranslations("common");
    
    // Filter links based on role
    const links = NAV.filter((n) => (n.roles as readonly string[]).includes(role));
    const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

    return (
        <aside className="flex h-full w-64 flex-col bg-card text-sidebar-foreground border-r">
            {/* <div className="flex items-center gap-3 border-b border-white/10 p-5">
                {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt="" className="h-9 w-9 rounded-md object-cover" />
                ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary font-bold text-primary-foreground">{tenantName.charAt(0)}</div>
                )}
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{tenantName}</p>
                    {planName && <p className="text-xs opacity-70">{planName}</p>}
                </div>
            </div> */}
            <nav className="flex-1 space-y-1 p-3">
                {links.map(({ href, key, icon: Icon }) => (
                    <Link
                        key={href}
                        href={href}
                        onClick={() => setOpen(false)}
                        className={cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                            isActive(href) ? "bg-white/10 text-white" : "hover:bg-white/5"
                        )}
                    >
                        <Icon className="h-4 w-4" />
                        {t(key)}
                    </Link>
                ))}
            </nav>
            <div className="border-t border-white/10 p-3">
                <p className="truncate px-3 pb-2 text-xs opacity-70">{userName}</p>
            
            </div>
        </aside>
    );
}