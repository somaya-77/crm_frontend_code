"use client";
// Imports
import { useState } from "react";
import { Task } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { dateFmt } from "@/lib/utils";
import { call } from "@/lib/client-api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { Input, Select } from "@/components/ui/form";
import { useLocale, useTranslations } from "next-intl";

export function TasksView({ tasks, users, customers, canAssign }: { tasks: Task[]; users: { id: string; name: string }[]; customers: { id: string; fullName: string }[]; canAssign: boolean }) {
  // Locale
  const locale = useLocale();
  // Router
  const router = useRouter();
  // Translations
  const t = useTranslations("tasks");
  // State
  const [error, setError] = useState<string | null>(null);

  // Handle add
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setError(null);
    const due = f.get("dueAt");
    const res = await call("tasks", "POST", {
      title: f.get("title"),
      dueAt: due ? new Date(String(due)).toISOString() : undefined,
      customerId: f.get("customerId") || undefined,
      assigneeId: f.get("assigneeId") || undefined
    });
    if (!res.ok) return setError(res.error);
    form.reset();
    router.refresh();
  }

  // Handle Toggle
  async function toggle(task: Task) {
    await call(`tasks/${task.id}`, "PATCH", { done: !task.done });
    router.refresh();
  }
  // Handle Remove
  async function remove(task: Task) {
    await call(`tasks/${task.id}`, "DELETE");
    router.refresh();
  }

  const overdue = (task: Task) => !task.done && task.dueAt && new Date(task.dueAt) < new Date();

  return (
    <>
      <Card className="p-4">
        <form onSubmit={add} className="flex flex-wrap gap-2">
          <Input name="title" required placeholder={t("titlePlaceholder")} className="min-w-56 flex-1" />
          <Input name="dueAt" type="datetime-local" dir="ltr" className="w-52" aria-label={t("due")} />
          <Select name="customerId" defaultValue="" className="w-44" aria-label={t("customer")}>
            <option value="">{t("noCustomer")}</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}
          </Select>
          {canAssign && (
            <Select name="assigneeId" defaultValue="" className="w-40" aria-label={t("assignee")}>
              <option value="">{t("me")}</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          )}
          <Button type="submit">{t("add")}</Button>
        </form>
        {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      </Card>
      {/* Tasks */}
      <Card>
        {tasks.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">{t("empty")}</p>}
        <ul className="divide-y">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <input type="checkbox" checked={task.done} onChange={() => toggle(task)} className="h-4 w-4 accent-primary" aria-label={task.title} />
              <div className="min-w-0 flex-1">
                <p className={task.done ? "text-muted-foreground line-through" : "font-medium"}>{task.title}</p>
                <p className="text-xs text-muted-foreground">
                  {task.customer && <Link href={`/customers/${task.customer.id}`} className="hover:underline">{task.customer.fullName} · </Link>}
                  {task.assignee?.name}
                </p>
              </div>
              {task.dueAt && <Badge variant={overdue(task) ? "danger" : "neutral"}>{dateFmt(task.dueAt, locale)}</Badge>}
              <Button variant="ghost" size="icon" onClick={() => remove(task)} aria-label={t("delete")}><Trash2 className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
