import { api } from "@/lib/api";
import { KanbanBoard } from "./kanban-board";
import { Deal, Stage } from "@/lib/types";


export default async function PipelinePage() {
  // Fetch [stages, deals, customers]
  const [stages, deals, customers] = await Promise.all([
    api<Stage[]>("/tenant/stages"),
    api<Deal[]>("/deals"),
    api<{ items: { id: string; fullName: string }[] }>("/customers?pageSize=100")
  ]);
  return (
    <div className="space-y-4">
      <KanbanBoard stages={stages} deals={deals} customers={customers.items} />
    </div>
  );
}
