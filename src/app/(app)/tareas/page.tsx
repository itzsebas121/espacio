import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUserId } from "@/lib/session";
import { listTasks } from "@/lib/data";
import { TasksView } from "@/components/tasks/tasks-view";
import { PageShell } from "@/components/page-shell";
import { PageTitle } from "@/components/page-title";
import { KanbanIcon } from "lucide-react";

export const metadata: Metadata = { title: "Tareas" };

export default async function TareasPage() {
  const userId = await requireUserId();
  const tasks = await listTasks(userId);
  return (
    <PageShell crumbs={[{ label: "Tareas" }]}>
      <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-24 sm:px-12">
        <PageTitle icon={KanbanIcon} title="Tareas" description="Arrastra las tarjetas entre columnas para cambiar su estado." />
        <Suspense>
          <TasksView initialTasks={tasks} />
        </Suspense>
      </div>
    </PageShell>
  );
}
