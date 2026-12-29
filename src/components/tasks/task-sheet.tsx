"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarIcon, CircleDotIcon, FlagIcon, Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { TaskPatch } from "@/lib/task-actions";
import { DatePicker } from "./date-picker";
import type { Task } from "./meta";
import { PrioritySelect, StatusSelect } from "./task-fields";

export function TaskSheet({
  task,
  onOpenChange,
  onChange,
  onDelete,
}: {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
  onChange: (id: string, patch: TaskPatch, debounce?: boolean) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Sheet open={Boolean(task)} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        {task && <TaskDetail key={task.id} task={task} onChange={onChange} onDelete={onDelete} />}
      </SheetContent>
    </Sheet>
  );
}

function TaskDetail({
  task,
  onChange,
  onDelete,
}: {
  task: Task;
  onChange: (id: string, patch: TaskPatch, debounce?: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  return (
    <>
      <SheetHeader className="gap-3 px-6 pt-10">
        <SheetTitle className="sr-only">Detalle de la tarea</SheetTitle>
        <SheetDescription className="sr-only">Edita el título, estado, prioridad, fecha y notas.</SheetDescription>
        <textarea
          ref={titleRef}
          rows={1}
          autoFocus={!task.title}
          value={title}
          placeholder="Sin título"
          onChange={(e) => {
            const v = e.target.value.replace(/\n/g, "");
            setTitle(v);
            onChange(task.id, { title: v }, true);
          }}
          className="w-full resize-none overflow-hidden bg-transparent text-2xl font-bold tracking-tight outline-none placeholder:text-muted-foreground/50"
        />
      </SheetHeader>

      <div className="flex flex-col gap-1 px-4 py-3 text-sm">
        <Property icon={<CircleDotIcon />} label="Estado">
          <StatusSelect value={task.status} onChange={(status) => onChange(task.id, { status })} />
        </Property>
        <Property icon={<FlagIcon />} label="Prioridad">
          <PrioritySelect value={task.priority} onChange={(priority) => onChange(task.id, { priority })} />
        </Property>
        <Property icon={<CalendarIcon />} label="Fecha">
          <DatePicker value={task.dueDate} onChange={(dueDate) => onChange(task.id, { dueDate })} />
        </Property>
      </div>

      <Separator />

      <div className="flex flex-1 flex-col px-6 py-4">
        <Textarea
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            onChange(task.id, { notes: e.target.value }, true);
          }}
          placeholder="Añade notas, enlaces o detalles…"
          className="min-h-48 flex-1 resize-none border-none px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
      </div>

      <SheetFooter className="flex-row justify-between border-t px-6 py-3">
        <span className="self-center text-xs text-muted-foreground">
          Creada el {new Intl.DateTimeFormat("es", { dateStyle: "long" }).format(new Date(task.createdAt))}
        </span>
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2Icon data-icon="inline-start" />
                Eliminar
              </Button>
            }
          />
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar esta tarea?</AlertDialogTitle>
              <AlertDialogDescription>Se borrará para siempre. No se puede deshacer.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => onDelete(task.id)}>
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetFooter>
    </>
  );
}

function Property({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-2">
      <span className="flex w-32 shrink-0 items-center gap-2 px-2 text-muted-foreground [&_svg]:size-4">
        {icon}
        {label}
      </span>
      {children}
    </div>
  );
}
