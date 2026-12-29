"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "motion/react";
import { CalendarIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { PRIORITY, STATUS, STATUS_ORDER, formatDue, isOverdue, type Task, type TaskStatus } from "./meta";
import { Tag } from "./tag";

type Props = {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  onMove: (id: string, status: TaskStatus, position: number) => void;
  onOpen: (id: string) => void;
  onCreate: (title: string, status: TaskStatus) => void;
};

const byPosition = (a: Task, b: Task) => a.position - b.position;

export function Board({ tasks, setTasks, onMove, onOpen, onCreate }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const columnOf = (id: string): TaskStatus | undefined =>
    (STATUS_ORDER as string[]).includes(id) ? (id as TaskStatus) : tasks.find((t) => t.id === id)?.status;

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  // Al pasar sobre otra columna, la tarjeta cambia de columna en vivo.
  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const from = columnOf(String(active.id));
    const to = columnOf(String(over.id));
    if (!from || !to || from === to) return;
    setTasks((prev) => {
      const overTask = prev.find((t) => t.id === over.id);
      const column = prev.filter((t) => t.status === to);
      const position = overTask
        ? overTask.position - 0.0001
        : (column.reduce((m, t) => Math.max(m, t.position), 0) || 0) + 1;
      return prev.map((t) => (t.id === active.id ? { ...t, status: to, position } : t));
    });
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const task = tasks.find((t) => t.id === active.id);
    if (!task) return;
    const column = tasks.filter((t) => t.status === task.status).sort(byPosition);
    const oldIndex = column.findIndex((t) => t.id === task.id);
    const overIndex = over ? column.findIndex((t) => t.id === over.id) : -1;
    const ordered = overIndex >= 0 ? arrayMove(column, oldIndex, overIndex) : column;
    const i = ordered.findIndex((t) => t.id === task.id);
    const prev = ordered[i - 1]?.position;
    const next = ordered[i + 1]?.position;
    const position =
      prev === undefined && next === undefined ? 1 : prev === undefined ? next! - 1 : next === undefined ? prev + 1 : (prev + next) / 2;
    setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, position } : t)));
    onMove(task.id, task.status, position);
  }

  const active = activeId ? tasks.find((t) => t.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="flex gap-4 overflow-x-auto pb-6">
        {STATUS_ORDER.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status).sort(byPosition)}
            onOpen={onOpen}
            onCreate={(title) => onCreate(title, status)}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
        {active ? <Card task={active} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  status,
  tasks,
  onOpen,
  onCreate,
}: {
  status: TaskStatus;
  tasks: Task[];
  onOpen: (id: string) => void;
  onCreate: (title: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");

  function submit() {
    const value = title.trim();
    if (value) onCreate(value);
    setTitle("");
  }

  return (
    <section className="flex w-72 shrink-0 flex-col gap-2">
      <header className="flex items-center gap-2 px-1">
        <Tag className={STATUS[status].tag}>
          <span className={cn("size-1.5 rounded-full", STATUS[status].dot)} />
          {STATUS[status].label}
        </Tag>
        <span className="text-xs text-muted-foreground tabular-nums">{tasks.length}</span>
        <Button variant="ghost" size="icon-xs" className="ml-auto text-muted-foreground" onClick={() => setAdding(true)} aria-label={`Nueva tarea en ${STATUS[status].label}`}>
          <PlusIcon />
        </Button>
      </header>

      <div
        ref={setNodeRef}
        className={cn("glass-subtle flex min-h-24 flex-col gap-1.5 rounded-xl p-1.5 transition-colors", isOver && "bg-accent")}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <SortableCard key={task.id} task={task} onOpen={onOpen} />
            ))}
          </AnimatePresence>
        </SortableContext>

        {adding ? (
          <Input
            autoFocus
            value={title}
            placeholder="Escribe un título y pulsa Enter"
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") {
                setTitle("");
                setAdding(false);
              }
            }}
            onBlur={() => {
              submit();
              setAdding(false);
            }}
            className="glass-strong"
          />
        ) : (
          <Button variant="ghost" size="sm" className="justify-start text-muted-foreground" onClick={() => setAdding(true)}>
            <PlusIcon data-icon="inline-start" />
            Nueva
          </Button>
        )}
      </div>
    </section>
  );
}

function SortableCard({ task, onOpen }: { task: Task; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
    >
      <div
        ref={setNodeRef}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        className={cn(isDragging && "opacity-40")}
        {...attributes}
        {...listeners}
        onClick={() => onOpen(task.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onOpen(task.id);
          listeners?.onKeyDown?.(e);
        }}
      >
        <Card task={task} />
      </div>
    </motion.div>
  );
}

function Card({ task, overlay }: { task: Task; overlay?: boolean }) {
  const due = formatDue(task.dueDate);
  return (
    <div
      className={cn(
        "glass flex cursor-pointer flex-col gap-2 rounded-lg p-2.5 text-sm transition-colors hover:bg-[var(--glass-bg-strong)]",
        overlay && "rotate-2 cursor-grabbing shadow-lg",
      )}
    >
      <span className={cn("font-medium break-words", !task.title && "text-muted-foreground", task.status === "hecha" && "text-muted-foreground line-through")}>
        {task.title || "Sin título"}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <Tag className={PRIORITY[task.priority].tag}>{PRIORITY[task.priority].label}</Tag>
        {due && (
          <span className={cn("inline-flex items-center gap-1 text-xs text-muted-foreground", isOverdue(task) && "text-destructive")}>
            <CalendarIcon className="size-3" />
            {due}
          </span>
        )}
      </div>
    </div>
  );
}
