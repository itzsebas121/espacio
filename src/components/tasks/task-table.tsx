"use client";

import { useMemo, useState } from "react";
import { PlusIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { TaskPatch } from "@/lib/task-actions";
import { DatePicker } from "./date-picker";
import { STATUS_ORDER, type Task } from "./meta";
import { PrioritySelect, StatusSelect } from "./task-fields";

const SORTS = [
  { value: "manual", label: "Orden manual" },
  { value: "fecha", label: "Fecha" },
  { value: "prioridad", label: "Prioridad" },
  { value: "estado", label: "Estado" },
  { value: "titulo", label: "Título" },
];
const PRIORITY_RANK = { alta: 0, media: 1, baja: 2 };

export function TaskTable({
  tasks,
  onOpen,
  onChange,
  onCreate,
}: {
  tasks: Task[];
  onOpen: (id: string) => void;
  onChange: (id: string, patch: TaskPatch) => void;
  onCreate: () => void;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("manual");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((t) => !q || t.title.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q));
    const cmp: Record<string, (a: Task, b: Task) => number> = {
      manual: (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || a.position - b.position,
      fecha: (a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
      prioridad: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
      estado: (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
      titulo: (a, b) => a.title.localeCompare(b.title, "es"),
    };
    return [...list].sort(cmp[sort]);
  }, [tasks, query, sort]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="w-64">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar tareas" />
        </InputGroup>
        <Select items={SORTS} value={sort} onValueChange={(v) => v && setSort(v)}>
          <SelectTrigger size="default" aria-label="Ordenar por">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button size="sm" className="ml-auto" onClick={onCreate}>
          <PlusIcon data-icon="inline-start" />
          Nueva tarea
        </Button>
      </div>

      <div className="glass overflow-hidden rounded-xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10" />
              <TableHead>Título</TableHead>
              <TableHead className="w-36">Estado</TableHead>
              <TableHead className="w-32">Prioridad</TableHead>
              <TableHead className="w-44">Fecha</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  {query ? "Ninguna tarea coincide con la búsqueda." : "Todavía no hay tareas."}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <Checkbox
                      checked={t.status === "hecha"}
                      onCheckedChange={(c) => onChange(t.id, { status: c ? "hecha" : "pendiente" })}
                      aria-label="Marcar como hecha"
                    />
                  </TableCell>
                  <TableCell className="max-w-0">
                    <button
                      onClick={() => onOpen(t.id)}
                      className={cn(
                        "block w-full truncate text-left font-medium hover:underline",
                        !t.title && "text-muted-foreground",
                        t.status === "hecha" && "text-muted-foreground line-through",
                      )}
                    >
                      {t.title || "Sin título"}
                    </button>
                  </TableCell>
                  <TableCell>
                    <StatusSelect value={t.status} onChange={(status) => onChange(t.id, { status })} />
                  </TableCell>
                  <TableCell>
                    <PrioritySelect value={t.priority} onChange={(priority) => onChange(t.id, { priority })} />
                  </TableCell>
                  <TableCell>
                    <DatePicker value={t.dueDate} onChange={(dueDate) => onChange(t.id, { dueDate })} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
