"use server";

import { and, eq, inArray, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { requireUserId } from "./session";
import { buildTemplate, TEMPLATES, type TemplateId } from "./templates";
import { sanitizeIcon } from "./page-icons";

const owned = (userId: string, id: string) => and(eq(pages.id, id), eq(pages.userId, userId));

async function descendantIds(userId: string, rootId: string): Promise<string[]> {
  const all = await db
    .select({ id: pages.id, parentId: pages.parentId })
    .from(pages)
    .where(eq(pages.userId, userId));
  const byParent = new Map<string, string[]>();
  for (const p of all) {
    if (!p.parentId) continue;
    byParent.set(p.parentId, [...(byParent.get(p.parentId) ?? []), p.id]);
  }
  const out = [rootId];
  for (let i = 0; i < out.length; i++) out.push(...(byParent.get(out[i]) ?? []));
  return out;
}

export async function createPage(parentId: string | null = null, template: TemplateId = "blank") {
  const userId = await requireUserId();
  if (parentId) {
    const [parent] = await db.select({ id: pages.id }).from(pages).where(owned(userId, parentId));
    if (!parent) throw new Error("Página no encontrada");
  }
  const [{ value }] = await db
    .select({ value: max(pages.position) })
    .from(pages)
    .where(eq(pages.userId, userId));
  const preset = buildTemplate(template in TEMPLATES ? template : "blank");
  const [page] = await db
    .insert(pages)
    .values({ userId, parentId, position: (value ?? 0) + 1, ...preset })
    .returning({ id: pages.id });
  revalidatePath("/", "layout");
  redirect(`/p/${page.id}`);
}

export async function toggleFavorite(id: string, favorite: boolean) {
  const userId = await requireUserId();
  await db.update(pages).set({ favorite }).where(owned(userId, id));
  revalidatePath("/", "layout");
}

export async function duplicatePage(id: string) {
  const userId = await requireUserId();
  const [page] = await db.select().from(pages).where(owned(userId, id));
  if (!page) throw new Error("Página no encontrada");
  const [copy] = await db
    .insert(pages)
    .values({
      userId,
      parentId: page.parentId,
      title: page.title ? `${page.title} (copia)` : "",
      icon: page.icon,
      content: page.content,
      position: page.position + 0.5,
    })
    .returning({ id: pages.id });
  revalidatePath("/", "layout");
  redirect(`/p/${copy.id}`);
}

export async function updateTitle(id: string, title: string) {
  const userId = await requireUserId();
  await db
    .update(pages)
    .set({ title: title.slice(0, 300), updatedAt: new Date() })
    .where(owned(userId, id));
  revalidatePath("/", "layout");
}

export async function updateIcon(id: string, icon: string | null) {
  const userId = await requireUserId();
  await db.update(pages).set({ icon: sanitizeIcon(icon), updatedAt: new Date() }).where(owned(userId, id));
  revalidatePath("/", "layout");
}

export async function saveContent(id: string, content: unknown) {
  const userId = await requireUserId();
  await db.update(pages).set({ content, updatedAt: new Date() }).where(owned(userId, id));
}

export async function archivePage(id: string) {
  const userId = await requireUserId();
  const ids = await descendantIds(userId, id);
  await db
    .update(pages)
    .set({ archived: true, updatedAt: new Date() })
    .where(and(eq(pages.userId, userId), inArray(pages.id, ids)));
  revalidatePath("/", "layout");
}

export async function restorePage(id: string) {
  const userId = await requireUserId();
  const ids = await descendantIds(userId, id);
  const [page] = await db.select().from(pages).where(owned(userId, id));
  if (!page) return;
  // Si el padre sigue en la papelera, la página vuelve a la raíz.
  let parentId = page.parentId;
  if (parentId) {
    const [parent] = await db.select().from(pages).where(owned(userId, parentId));
    if (!parent || parent.archived) parentId = null;
  }
  await db.update(pages).set({ parentId }).where(owned(userId, id));
  await db
    .update(pages)
    .set({ archived: false, updatedAt: new Date() })
    .where(and(eq(pages.userId, userId), inArray(pages.id, ids)));
  revalidatePath("/", "layout");
}

export async function deletePageForever(id: string) {
  const userId = await requireUserId();
  const ids = await descendantIds(userId, id);
  await db.delete(pages).where(and(eq(pages.userId, userId), inArray(pages.id, ids)));
  revalidatePath("/", "layout");
}

