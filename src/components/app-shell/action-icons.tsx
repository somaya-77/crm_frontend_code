"use client";

import Link from "next/link";
import { MailSearch, Settings } from "lucide-react";
import NotificationsMenu from "../notifications-menu";

const actionLinks = [
    { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
    { id: "messages", label: "Messages", icon: MailSearch, href: "/messages" },
];

export default function ActionIcons() {
    return (
        <ul className="flex items-center gap-4">
            {actionLinks.map((action) => {
                const Icon = action.icon;
                return (
                    <li key={action.id}>
                        <Link
                            href={action.href}
                            aria-label={action.label}
                            className="inline-flex items-center justify-center text-muted-foreground transition-colors delay-75 hover:text-primary-foreground"
                        >
                            <Icon className="h-5 w-5" />
                        </Link>
                    </li>
                );
            })}
            <li>
                <NotificationsMenu />
            </li>
        </ul>
    );
}