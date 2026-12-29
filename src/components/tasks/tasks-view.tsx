"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDaysIcon, KanbanIcon, TableIcon } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createTask, deleteTask, updateTask, type TaskPatch } from "@/lib/task-actions";
import { Board } from "./board";
import type { Task, TaskStatus } from "./meta";
import { TaskCalendar } from "./task-calendar";
import { TaskSheet } from "./task-sheet";
import { TaskTable } from "./task-table";

const VIEWS = ["tablero", "tabla", "calendario"] as const;
type View = (typeof VIEWS)[number];

export function TasksView({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [openId, setOpenId] = useState<string | null>(params.get("tarea"));
  const view: View = VIEWS.includes(params.get("vista") as View) ? (params.get("vista") as View) : "tablero";
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const linked = params.get("tarea");
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (linked) setOpenId(linked); }, [linked]);

  // Si el servidor trae datos nuevos (p. ej. otra pestaña), se sincronizan.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setTasks(initialTasks), [initialTasks]);

  function fail() {
    toast.error("No se pudo guardar el cambio");
    router.refresh();
  }

  function change(id: string, patch: TaskPatch, debounce = false) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    const key = `${id}:${Object.keys(patch).join()}`;
    clearTimeout(timers.current.get(key));
    if (debounce) {
      timers.current.set(key, setTimeout(() => updateTask(id, patch).catch(fail), 500));
    } else {
      updateTask(id, patch).catch(fail);
    }
  }

  async function create(title: string, status: TaskStatus = "pendiente", dueDate: string | null = null, open = false) {
    try {
      const task = await createTask({ title, status, dueDate });
      setTasks((prev) => [...prev, task]);
      if (open) setOpenId(task.id);
    } catch {
      fail();
    }
  }

  function remove(id: string) {
    setOpenId(null);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    deleteTask(id)
      .then(() => toast.success("Tarea eliminada"))
      .catch(fail);
  }

  return (
    <>
      <Tabs
        value={view}
        onValueChange={(v) => router.replace(`${pathname}?vista=${v}`, { scroll: false })}
        className="gap-4"
      >
        <TabsList variant="line">
          <TabsTrigger value="tablero">
            <KanbanIcon />
            Tablero
          </TabsTrigger>
          <TabsTrigger value="tabla">
            <TableIcon />
            Tabla
          </TabsTrigger>
          <TabsTrigger value="calendario">
            <CalendarDaysIcon />
            Calendario
          </TabsTrigger>
        </TabsList>
        <TabsContent value="tablero">
          <Board
            tasks={tasks}
            setTasks={setTasks}
            onOpen={setOpenId}
            onMove={(id, status, position) => updateTask(id, { status, position }).catch(fail)}
            onCreate={(title, status) => create(title, status)}
          />
        </TabsContent>
        <TabsContent value="tabla">
          <TaskTable tasks={tasks} onOpen={setOpenId} onChange={change} onCreate={() => create("", "pendiente", null, true)} />
        </TabsContent>
        <TabsContent value="calendario">
          <TaskCalendar tasks={tasks} onOpen={setOpenId} onChange={change} onCreate={(title, day) => create(title, "pendiente", day)} />
        </TabsContent>
      </Tabs>

      <TaskSheet
        task={tasks.find((t) => t.id === openId) ?? null}
        onOpenChange={(o) => !o && setOpenId(null)}
        onChange={change}
        onDelete={remove}
      />
    </>
  );
}
