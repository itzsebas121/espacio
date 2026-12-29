import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pages, tasks } from "@/db/schema";

export type PageSummary = {
  id: string;
  parentId: string | null;
  title: string;
  icon: string | null;
  archived: boolean;
  favorite: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function listPages(userId: string): Promise<PageSummary[]> {
  return db
    .select({
      id: pages.id,
      parentId: pages.parentId,
      title: pages.title,
      icon: pages.icon,
      archived: pages.archived,
      favorite: pages.favorite,
      createdAt: pages.createdAt,
      updatedAt: pages.updatedAt,
    })
    .from(pages)
    .where(eq(pages.userId, userId))
    .orderBy(pages.position, desc(pages.updatedAt));
}

export async function getPage(userId: string, id: string) {
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, userId)));
  return page ?? null;
}

export async function listTasks(userId: string) {
  return db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(tasks.position);
}
