import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { apiTokens } from "@/db/schema";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Crea un token y lo devuelve en claro una sola vez; en la base queda solo su hash. */
export async function issueToken(userId: string, name: string) {
  const token = `esp_${randomBytes(32).toString("base64url")}`;
  await db.insert(apiTokens).values({
    userId,
    name: name.trim().slice(0, 80) || "Sin nombre",
    tokenHash: hash(token),
    prefix: token.slice(0, 10),
  });
  return token;
}

export async function verifyToken(token: string | undefined) {
  if (!token?.startsWith("esp_")) return null;
  const [row] = await db.select().from(apiTokens).where(eq(apiTokens.tokenHash, hash(token)));
  if (!row) return null;
  // Registro de último uso, como mucho una vez por minuto.
  if (!row.lastUsedAt || Date.now() - row.lastUsedAt.getTime() > 60_000) {
    await db.update(apiTokens).set({ lastUsedAt: new Date() }).where(eq(apiTokens.id, row.id));
  }
  return { userId: row.userId, tokenId: row.id };
}

export async function listTokens(userId: string) {
  return db
    .select({ id: apiTokens.id, name: apiTokens.name, prefix: apiTokens.prefix, createdAt: apiTokens.createdAt, lastUsedAt: apiTokens.lastUsedAt })
    .from(apiTokens)
    .where(eq(apiTokens.userId, userId))
    .orderBy(desc(apiTokens.createdAt));
}

export async function revokeToken(userId: string, id: string) {
  await db.delete(apiTokens).where(and(eq(apiTokens.id, id), eq(apiTokens.userId, userId)));
}
