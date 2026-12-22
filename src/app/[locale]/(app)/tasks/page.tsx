import { auth } from "@/auth";
import { api } from "@/lib/api";
import { Task } from "@/lib/types";
import { TasksView } from "./tasks-view";
import { getTranslations } from "next-intl/server";


export default async function TasksPage() {
  // Session
  const session = await auth();

  // Translate
  const t = await getTranslations("tasks");

  // Fetch
  const [tasks, users, customers] = await Promise.all([
    api<Task>("/tasks"),
    api<{ id: string; name: string }[]>("/users"),
    api<{ items: { id: string; fullName: string }[] }>("/customers?pageSize=100")
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <TasksView tasks={tasks?.items} users={users} customers={customers.items} canAssign={session!.user.role !== "AGENT"} />
    </div>
  );
}
