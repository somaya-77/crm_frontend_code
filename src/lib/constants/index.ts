import { Building2, CheckSquare, FileText, KanbanSquare, LayoutDashboard, Bell, MailSearch, Settings, UserCog, Users } from "lucide-react";

export const ASSIGN_ROLES = ["COMPANY_ADMIN"];
// Header
export const actionIcons = [
    { id: 1, icon: Settings, href: '/settings' },
    { id: 2, icon: Bell, href: '/notifications' },
    { id: 3, icon: MailSearch, href: '/messages' },
]

// Dashboard
export const TIER_COLORS: Record<string, string> = { VIP: "#e9b44c", NORMAL: "#5b8def", LOW: "#94a3b8" };

// customers
export const HeadersCustomers = {
    fullName: ["fullName", "name", "الاسم"],
    phone: ["phone", "الموبايل", "التليفون", "الهاتف"],
    email: ["email", "الإيميل", "الايميل"],
    company: ["company", "الشركة"],
    city: ["city", "المدينة"],
    balance: ["openingBalance", "totalPurchases", "الرصيد الافتتاحي", "إجمالي المشتريات"]
};

// NAV
export const NAV = [
    { href: "/", key: "dashboard", icon: LayoutDashboard, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    { href: "/customers", key: "customers", icon: Users, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    { href: "/pipeline", key: "pipeline", icon: KanbanSquare, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    { href: "/tasks", key: "tasks", icon: CheckSquare, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    { href: "/invoices", key: "invoices", icon: FileText, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    //   { href: "/messages", key: "messages", icon: FileText, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    //   { href: "/notifications", key: "notifications", icon: FileText, roles: ["COMPANY_ADMIN", "MANAGER", "AGENT"] },
    { href: "/team", key: "team", icon: UserCog, roles: ["COMPANY_ADMIN", "MANAGER"] },
    { href: "/settings", key: "settings", icon: Settings, roles: ["COMPANY_ADMIN"] },
    { href: "/admin/tenants", key: "tenants", icon: Building2, roles: ["SUPER_ADMIN"] }
] as const;

// 

export const accountsBtn = [
    { label: "Login as Super Admin", email: "superadmin@example.com", password: "SuperAdmin@123" },
    { label: "Login as Company Admin", email: "admin@demo.com", password: "Admin@12345" },
    // { label: "Login as Super Manager", email: "manager@empops.io", password: "Manager@2026!" },
    // { label: "Login as Super Employee", email: "employee@empops.io", password: "Employee@2026!" },
];