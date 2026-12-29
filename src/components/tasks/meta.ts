import type { Task, TaskPriority, TaskStatus } from "@/db/schema";

export type { Task, TaskPriority, TaskStatus };

export const STATUS: Record<TaskStatus, { label: string; tag: string; dot: string }> = {
  pendiente: { label: "Pendiente", tag: "bg-tag-gray", dot: "bg-muted-foreground" },
  en_curso: { label: "En curso", tag: "bg-tag-blue", dot: "bg-primary" },
  hecha: { label: "Hecha", tag: "bg-tag-green", dot: "bg-emerald-600" },
};

export const PRIORITY: Record<TaskPriority, { label: string; tag: string }> = {
  baja: { label: "Baja", tag: "bg-tag-gray" },
  media: { label: "Media", tag: "bg-tag-yellow" },
  alta: { label: "Alta", tag: "bg-tag-red" },
};

export const STATUS_ORDER: TaskStatus[] = ["pendiente", "en_curso", "hecha"];

/** "2026-12-17" -> Date local (sin desfase de zona horaria). */
export function parseDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toDay(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const short = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" });

export function formatDue(value: string | null) {
  if (!value) return null;
  const today = toDay(new Date());
  const tomorrow = toDay(new Date(Date.now() + 86_400_000));
  if (value === today) return "Hoy";
  if (value === tomorrow) return "Mañana";
  return short.format(parseDay(value));
}

export function isOverdue(task: Pick<Task, "dueDate" | "status">) {
  return Boolean(task.dueDate && task.status !== "hecha" && task.dueDate < toDay(new Date()));
}
