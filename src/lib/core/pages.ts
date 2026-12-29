import "server-only";
import { and, desc, eq, ilike, max } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { sanitizeIcon } from "@/lib/page-icons";

type Inline = { type?: string; text?: string };
type Block = { type?: string; props?: Record<string, unknown>; content?: string | Inline[]; children?: Block[] };

/** Texto con formato sencillo (estilo Markdown) -> bloques del editor. */
export function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trimEnd();
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) blocks.push({ type: "heading", props: { level: m[1].length }, content: m[2] });
    else if ((m = line.match(/^\s*[-*]\s+\[( |x|X)\]\s+(.*)$/)))
      blocks.push({ type: "checkListItem", props: { checked: m[1].toLowerCase() === "x" }, content: m[2] });
    else if ((m = line.match(/^\s*[-*]\s+(.*)$/))) blocks.push({ type: "bulletListItem", content: m[1] });
    else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) blocks.push({ type: "numberedListItem", content: m[1] });
    else if ((m = line.match(/^>\s?(.*)$/))) blocks.push({ type: "quote", content: m[1] });
    else blocks.push({ type: "paragraph", content: line });
  }
  // Sin párrafos vacíos repetidos.
  return blocks.filter((b, i) => !(b.type === "paragraph" && !b.content && blocks[i - 1]?.type === "paragraph" && !blocks[i - 1]?.content));
}

/** Bloques del editor -> texto legible (para que una IA lea la página). */
export function blocksToText(blocks: unknown, depth = 0): string {
  if (!Array.isArray(blocks)) return "";
  const lines: string[] = [];
  let n = 0;
  for (const b of blocks as Block[]) {
    const text = typeof b.content === "string" ? b.content : (b.content ?? []).map((c) => c.text ?? "").join("");
    const pad = "  ".repeat(depth);
    n = b.type === "numberedListItem" ? n + 1 : 0;
    switch (b.type) {
      case "heading":
        lines.push(`${"#".repeat(Number(b.props?.level) || 1)} ${text}`);
        break;
      case "bulletListItem":
        lines.push(`${pad}- ${text}`);
        break;
      case "numberedListItem":
        lines.push(`${pad}${n}. ${text}`);
        break;
      case "checkListItem":
        lines.push(`${pad}- [${b.props?.checked ? "x" : " "}] ${text}`);
        break;
      case "quote":
        lines.push(`> ${text}`);
        break;
      default:
        lines.push(`${pad}${text}`);
    }
    if (b.children?.length) lines.push(blocksToText(b.children, depth + 1));
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export async function findPages(userId: string, query?: string) {
  const where = [eq(pages.userId, userId), eq(pages.archived, false)];
  if (query) where.push(ilike(pages.title, `%${query.replace(/[%_]/g, "\\$&")}%`));
  return db
    .select({ id: pages.id, title: pages.title, icon: pages.icon, parentId: pages.parentId, updatedAt: pages.updatedAt })
    .from(pages)
    .where(and(...where))
    .orderBy(desc(pages.updatedAt))
    .limit(100);
}

export async function readPage(userId: string, id: string) {
  const [page] = await db.select().from(pages).where(and(eq(pages.id, id), eq(pages.userId, userId)));
  return page ?? null;
}

export async function insertPage(
  userId: string,
  input: { title: string; icon?: string | null; parentId?: string | null; content?: unknown },
) {
  if (input.parentId && !(await readPage(userId, input.parentId))) throw new Error("La página padre no existe");
  const [{ value }] = await db.select({ value: max(pages.position) }).from(pages).where(eq(pages.userId, userId));
  const [page] = await db
    .insert(pages)
    .values({
      userId,
      parentId: input.parentId ?? null,
      title: input.title.slice(0, 300),
      icon: sanitizeIcon(input.icon),
      content: input.content ?? null,
      position: (value ?? 0) + 1,
    })
    .returning();
  return page;
}

export async function appendToPage(userId: string, id: string, blocks: Block[]) {
  const page = await readPage(userId, id);
  if (!page) return null;
  const current = Array.isArray(page.content) ? (page.content as Block[]) : [];
  const [updated] = await db
    .update(pages)
    .set({ content: [...current, ...blocks], updatedAt: new Date() })
    .where(and(eq(pages.id, id), eq(pages.userId, userId)))
    .returning();
  return updated;
}
