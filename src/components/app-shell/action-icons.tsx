"use client";
// Imports
import Link from "next/link";
import { actionIcons } from "@/lib/constants";


export default function ActionIcons() {
    return (
        <ul className="flex items-center gap-4">
            {/* Actions */}
            {actionIcons.map((action) => (
                <li key={action.id}>
                    <Link href={action.href}>
                    <action.icon className="h-5 w-5 cursor-pointer text-muted-foreground hover:text-primary-foreground transition-colors delay-75" />
                    </Link>
                </li>
            ))}
        </ul>
    );
}