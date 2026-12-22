
import { Dispatch, SetStateAction } from "react";

// Common

export type OpenState = {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
}
// Dashboard
export type Dashboard = {
    totals: { customers: number; vip: number; revenue: number; openDeals: number; tasksOpen: number; messagesSent: number; conversionRate: number };
    tiers: { tier: string; count: number }[];
    revenueByMonth: { month: string; revenue: number }[];
    pipeline: { id: string; name: string; nameAr: string | null; color: string; count: number; value: number }[];
    topAgents: { name: string; value: number; deals: number }[];
};


// Table
export interface RowAction<T> { label: string; icon?: React.ReactNode; danger?: boolean; onClick: (row: T) => void }
export interface TableFilter { columnId: string; label: string; options: { value: string; label: string }[] }
export interface TableLabels {
    search: string; all: string; reset: string; columns: string; showing: string; of: string;
    perPage: string; first: string; prev: string; next: string; last: string; empty: string; actions: string;
}
export interface ServerTable {
    total: number; page: number; pageSize: number; search: string;
    filterValues: Record<string, string>;
    onChange: (next: { page?: number; pageSize?: number; search?: string; filters?: Record<string, string> }) => void;
}
export enum Tier {
    VIP = "VIP",
    NORMAL = "NORMAL",
    LOW = "LOW",
}





export type Plan = { id: string; code: string; name: string; priceMonthly: number };
export type TenantRow = { id: string; name: string; slug: string; status: "ACTIVE" | "SUSPENDED"; planId: string; plan: Plan; _count: { users: number; customers: number } };

export type Customer = { id: string; fullName: string; phone: string; company: string | null; city: string | null; tier: Tier; totalPurchases: string; leadScore: number; assignedAgent: { name: string } | null };
export type Field = { id: string; key: string; label: string; type?: string };
export type User = { id: string; name: string; role: string };

export type Agent = { id: string; name: string };



export type Detail = {
    id: string; fullName: string; phone: string; email: string | null; company: string | null; city: string | null;
    tier: Tier; leadScore: number; totalPurchases: string; invoiceCount: number;
    customFields: Record<string, string | number>;
    assignedAgent: { name: string } | null;
    activities: { id: string; type: string; content: string; createdAt: string; user: { name: string } | null }[];
    invoices: { id: string; number: string; amount: string; status: string; issuedAt: string }[];
    messages: { id: string; channel: string; status: string; body: string; createdAt: string }[];
    deals: { id: string; title: string; value: string; stage: { name: string; nameAr: string | null } }[];
};


export type Stage = { id: string; name: string; nameAr: string | null; color: string; isWon: boolean; isLost: boolean };
export type Deal = { id: string; title: string; value: string; stageId: string; customer: { id: string; fullName: string }; owner: { name: string } | null };



export type TenantData = {
    name: string; slug: string; logoUrl: string | null; vipThreshold: string; normalThreshold: string; webhookSecret?: string;
    plan: { name: string; maxUsers: number | null; maxCustomers: number | null; whatsapp: boolean };
    usage: { users: number; customers: number };
    settings?: { sms: { apiUrl: string; hasKey: boolean }; whatsapp: { apiUrl: string; hasKey: boolean } };
};
export type FieldDef = { id: string; key: string; label: string; type: string };
export type StageDef = { id: string; name: string; nameAr: string | null; color: string; isWon: boolean; isLost: boolean };


// Items
export type ItemsTasks = { id: string; title: string; dueAt: string | null; done: boolean; customer: { id: string; fullName: string } | null; assignee: { id: string; name: string } | null };

// Task
export type Task = {items: ItemsTasks[]}

// Team
export type Member = { id: string; name: string; email: string; role: string; isActive: boolean; managerId: string | null };


// Invoice
export type ItemsInv = { id: string; number: string; amount: string; status: string; issuedAt: string; customer: { id: string; fullName: string } };

export type Invoice = {items: ItemsInv[]}

