"use server";

import { revalidatePath } from "next/cache";
import { requireUserId } from "./session";
import { insertTask, patchTask, removeTask, type TaskPatch } from "./core/tasks";
import type { TaskStatus } from "@/db/schema";

export type { TaskPatch };

export async function createTask(input: { title: string; status?: TaskStatus; dueDate?: string | null }) {
  const task = await insertTask(await requireUserId(), input);
  revalidatePath("/tareas");
  return task;
}

export async function updateTask(id: string, patch: TaskPatch) {
  await patchTask(await requireUserId(), id, patch);
  revalidatePath("/tareas");
}

export async function deleteTask(id: string) {
  await removeTask(await requireUserId(), id);
  revalidatePath("/tareas");
}
