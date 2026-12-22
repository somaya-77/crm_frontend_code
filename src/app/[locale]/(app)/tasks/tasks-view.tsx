"use client";
// Imports
import { useState } from "react";
import { Edit, Trash2 } from "lucide-react";
import { dateFmt } from "@/lib/utils";
import { call } from "@/lib/client-api";
import { ItemsTasks } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { Input, Select } from "@/components/ui/form";
import { useLocale, useTranslations } from "next-intl";

function toDatetimeLocal(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function TasksView({
  tasks,
  users,
  customers,
  canAssign,
}: {
  tasks: ItemsTasks[];
  users: { id: string; name: string }[];
  customers: { id: string; fullName: string }[];
  canAssign: boolean;
}) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("tasks");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Inline edit state
  const [editingTask, setEditingTask] = useState<ItemsTasks | null>(null);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");

  // Delete modal state
  const [deletingTask, setDeletingTask] = useState<ItemsTasks | null>(null);
  const [deleting, setDeleting] = useState(false);

  function startEdit(task: ItemsTasks) {
    setError(null);
    setEditingTask(task);
    setTitle(task.title);
    setDueAt(toDatetimeLocal(task.dueAt));
    setCustomerId(task.customer?.id ?? "");
    setAssigneeId(task.assignee?.id ?? "");
  }

  function cancelEdit() {
    setError(null);
    setEditingTask(null);
    setTitle("");
    setDueAt("");
    setCustomerId("");
    setAssigneeId("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload = {
      title: title.trim(),
      dueAt: dueAt ? new Date(dueAt).toISOString() : null,
      customerId: customerId || null,
      assigneeId: canAssign ? assigneeId || null : undefined,
    };

    const res = editingTask
      ? await call(`tasks/${editingTask.id}`, "PATCH", payload)
      : await call("tasks", "POST", {
          ...payload,
          dueAt: dueAt ? new Date(dueAt).toISOString() : undefined,
          customerId: customerId || undefined,
          assigneeId: canAssign ? assigneeId || undefined : undefined,
        });

    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    cancelEdit();
    router.refresh();
  }

  async function toggle(task: ItemsTasks) {
    await call(`tasks/${task.id}`, "PATCH", { done: !task.done });
    router.refresh();
  }

  async function confirmRemove() {
    if (!deletingTask) return;
    setDeleting(true);
    const res = await call(`tasks/${deletingTask.id}`, "DELETE");
    setDeleting(false);

    if (!res.ok) {
      setError(res.error);
      setDeletingTask(null);
      return;
    }

    if (editingTask?.id === deletingTask.id) {
      cancelEdit();
    }
    setDeletingTask(null);
    router.refresh();
  }

  const overdue = (task: ItemsTasks) =>
    !task.done && task.dueAt && new Date(task.dueAt) < new Date();

  return (
    <>
      <Card className="p-4">
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
          <Input
            name="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("titlePlaceholder")}
            className="min-w-56 flex-1"
          />
          <Input
            name="dueAt"
            type="datetime-local"
            dir="ltr"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            className="w-52"
            aria-label={t("due")}
          />
          <Select
            name="customerId"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-44"
            aria-label={t("customer")}
          >
            <option value="">{t("noCustomer")}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </Select>
          {canAssign && (
            <Select
              name="assigneeId"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-40"
              aria-label={t("assignee")}
            >
              <option value="">{t("me")}</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>
          )}
          <Button type="submit" disabled={submitting} className="h-auto! self-stretch">
            {editingTask ? t("update") : t("add")}
          </Button>
          {editingTask && (
            <Button
              type="button"
              variant="outline"
              onClick={cancelEdit}
              className="h-auto! self-stretch"
            >
              {t("cancel")}
            </Button>
          )}
        </form>
        {error && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </Card>

      {/* Tasks */}
      <Card>
        {tasks?.length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        )}
        <ul className="divide-y">
          {tasks?.map((task) => {
            const isEditing = editingTask?.id === task.id;
            return (
              <li
                key={task.id}
                className={`flex items-center gap-3 px-4 py-3 text-sm ${
                  isEditing ? "bg-primary/5" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggle(task)}
                  className="h-4 w-4 accent-primary"
                  aria-label={task.title}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={
                      task.done ? "text-muted-foreground line-through" : "font-medium"
                    }
                  >
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {task.customer && (
                      <Link
                        href={`/customers/${task.customer.id}`}
                        className="hover:underline"
                      >
                        {task.customer.fullName} ·{" "}
                      </Link>
                    )}
                    {task.assignee?.name}
                  </p>
                </div>
                {task.dueAt && (
                  <Badge variant={overdue(task) ? "danger" : "neutral"}>
                    {dateFmt(task.dueAt, locale)}
                  </Badge>
                )}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => startEdit(task)}
                    aria-label={t("edit")}
                  >
                    <Edit className="h-4 w-4 text-green-400" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingTask(task)}
                    aria-label={t("delete")}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deletingTask}
        onClose={() => setDeletingTask(null)}
        title={t("deleteTitle")}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t("deleteConfirm", { title: deletingTask?.title ?? "" })}
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingTask(null)}
              disabled={deleting}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmRemove}
              disabled={deleting}
            >
              {t("delete")}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}