"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PlusIcon } from "lucide-react";
import { es } from "react-day-picker/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { TaskPatch } from "@/lib/task-actions";
import { PRIORITY, parseDay, toDay, type Task } from "./meta";
import { Tag } from "./tag";

const longDay = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" });

export function TaskCalendar({
  tasks,
  onOpen,
  onChange,
  onCreate,
}: {
  tasks: Task[];
  onOpen: (id: string) => void;
  onChange: (id: string, patch: TaskPatch) => void;
  onCreate: (title: string, dueDate: string) => void;
}) {
  const [day, setDay] = useState<Date>(new Date());
  const [title, setTitle] = useState("");
  const key = toDay(day);

  const { withTasks, done } = useMemo(() => {
    const pending = new Set<string>();
    const finished = new Set<string>();
    for (const t of tasks) if (t.dueDate) (t.status === "hecha" ? finished : pending).add(t.dueDate);
    return {
      withTasks: [...pending].map(parseDay),
      done: [...finished].filter((d) => !pending.has(d)).map(parseDay),
    };
  }, [tasks]);

  const dayTasks = tasks.filter((t) => t.dueDate === key);

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="glass rounded-2xl p-2">
        <Calendar
          mode="single"
          locale={es}
          required
          selected={day}
          onSelect={setDay}
          modifiers={{ withTasks, done }}
          modifiersClassNames={{
            withTasks: "[&_button]:after:absolute [&_button]:after:bottom-1 [&_button]:after:size-1 [&_button]:after:rounded-full [&_button]:after:bg-primary",
            done: "[&_button]:after:absolute [&_button]:after:bottom-1 [&_button]:after:size-1 [&_button]:after:rounded-full [&_button]:after:bg-muted-foreground/50",
          }}
          className="bg-transparent [--cell-size:--spacing(10)]"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h3 className="text-lg font-semibold first-letter:uppercase">{longDay.format(day)}</h3>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onCreate(title.trim(), key);
            setTitle("");
          }}
        >
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Añadir tarea para este día" />
          <Button type="submit" variant="secondary" disabled={!title.trim()}>
            <PlusIcon data-icon="inline-start" />
            Añadir
          </Button>
        </form>

        {dayTasks.length === 0 ? (
          <Empty className="glass-subtle rounded-xl py-10">
            <EmptyHeader>
              <EmptyTitle>Día libre</EmptyTitle>
              <EmptyDescription>No hay tareas con fecha para este día.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="glass flex flex-col divide-y rounded-xl">
            <AnimatePresence initial={false}>
              {dayTasks.map((t) => (
                <motion.li
                  key={t.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3 overflow-hidden px-3 py-2.5"
                >
                  <Checkbox
                    checked={t.status === "hecha"}
                    onCheckedChange={(c) => onChange(t.id, { status: c ? "hecha" : "pendiente" })}
                    aria-label="Marcar como hecha"
                  />
                  <button
                    onClick={() => onOpen(t.id)}
                    className={cn("min-w-0 flex-1 truncate text-left text-sm hover:underline", t.status === "hecha" && "text-muted-foreground line-through")}
                  >
                    {t.title || "Sin título"}
                  </button>
                  <Tag className={PRIORITY[t.priority].tag}>{PRIORITY[t.priority].label}</Tag>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
