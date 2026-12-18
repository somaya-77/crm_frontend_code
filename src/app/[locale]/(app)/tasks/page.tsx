import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@/auth";
import { api } from "@/lib/api";
import { TasksView } from "./tasks-view";
import { Task } from "@/lib/types";



export default async function TasksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("tasks");
  const session = await auth();
  const [tasks, users, customers] = await Promise.all([
    api<Task[]>("/tasks"),
    api<{ id: string; name: string }[]>("/users"),
    api<{ items: { id: string; fullName: string }[] }>("/customers?pageSize=100")
  ]);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <TasksView tasks={tasks} users={users} customers={customers.items} canAssign={session!.user.role !== "AGENT"} />
    </div>
  );
}
