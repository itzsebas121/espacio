import "server-only";
import { and, eq, gte, ilike, lte, max, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { tasks, TASK_PRIORITIES, TASK_STATUSES, type TaskPriority, type TaskStatus } from "@/db/schema";

const owned = (userId: string, id: string) => and(eq(tasks.id, id), eq(tasks.userId, userId));
export const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

export type TaskInput = {
  title: string;
  notes?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
};

export type TaskPatch = Partial<TaskInput> & { position?: number };

export async function insertTask(userId: string, input: TaskInput) {
  const status = TASK_STATUSES.includes(input.status as TaskStatus) ? input.status! : "pendiente";
  const priority = TASK_PRIORITIES.includes(input.priority as TaskPriority) ? input.priority! : "media";
  const [{ value }] = await db
    .select({ value: max(tasks.position) })
    .from(tasks)
    .where(and(eq(tasks.userId, userId), eq(tasks.status, status)));
  const [task] = await db
    .insert(tasks)
    .values({
      userId,
      title: input.title.trim().slice(0, 300),
      notes: (input.notes ?? "").slice(0, 20000),
      status,
      priority,
      dueDate: isDay(input.dueDate) ? input.dueDate : null,
      position: (value ?? 0) + 1,
    })
    .returning();
  return task;
}

export async function patchTask(userId: string, id: string, patch: TaskPatch) {
  const set: Partial<typeof tasks.$inferInsert> = { updatedAt: new Date() };
  if (typeof patch.title === "string") set.title = patch.title.slice(0, 300);
  if (typeof patch.notes === "string") set.notes = patch.notes.slice(0, 20000);
  if (patch.status && TASK_STATUSES.includes(patch.status)) set.status = patch.status;
  if (patch.priority && TASK_PRIORITIES.includes(patch.priority)) set.priority = patch.priority;
  if (patch.dueDate === null || isDay(patch.dueDate)) set.dueDate = patch.dueDate;
  if (typeof patch.position === "number" && Number.isFinite(patch.position)) set.position = patch.position;
  const [task] = await db.update(tasks).set(set).where(owned(userId, id)).returning();
  return task ?? null;
}

export async function removeTask(userId: string, id: string) {
  const [task] = await db.delete(tasks).where(owned(userId, id)).returning({ id: tasks.id });
  return Boolean(task);
}

export async function findTasks(
  userId: string,
  filter: { status?: TaskStatus; from?: string; to?: string; query?: string } = {},
) {
  const where: SQL[] = [eq(tasks.userId, userId)];
  if (filter.status) where.push(eq(tasks.status, filter.status));
  if (isDay(filter.from)) where.push(gte(tasks.dueDate, filter.from));
  if (isDay(filter.to)) where.push(lte(tasks.dueDate, filter.to));
  if (filter.query) {
    const q = `%${filter.query.replace(/[%_]/g, "\\$&")}%`;
    where.push(or(ilike(tasks.title, q), ilike(tasks.notes, q))!);
  }
  return db.select().from(tasks).where(and(...where)).orderBy(tasks.dueDate, tasks.position).limit(200);
}
