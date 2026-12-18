import { api } from "@/lib/api";
import type { Customer, Field, User } from "@/lib/types";
import { CustomersTable } from "./_comp/customers-table";
import { CustomerToolbar } from "./_comp/customer-toolbar";
import { ASSIGN_ROLES } from "@/lib/constants";
import { auth } from "@/auth";
// Types
interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; tier?: string; page?: string; pageSize?: string }>;
}

export default async function CustomersPage({ params, searchParams }: PageProps) {
  // Filters
  const { q = "", tier = "", page = "1", pageSize = "20" } = await searchParams;

  const qs = new URLSearchParams({ page, pageSize, ...(q && { q }), ...(tier && { tier }) });

  const session = await auth(); const canAssign = ASSIGN_ROLES.includes(session?.user?.role ?? "");

  const [list, fields, users] = await Promise.all([
    api<{ items: Customer[]; total: number; page: number; pageSize: number }>(`/customers?${qs}`),
    api<Field[]>("/tenant/custom-fields"),
    canAssign ? api<User[]>("/users") : Promise.resolve([]),]);

  return (
    <div className="space-y-4">
      <CustomerToolbar q={q} tier={tier} fields={fields} users={users} canAssign={canAssign} />
      <CustomersTable items={list.items} total={list.total} page={list.page} pageSize={list.pageSize} q={q} tier={tier} />
    </div>
  );
}
