import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Db = ReturnType<typeof drizzle<typeof schema>>;

const g = globalThis as unknown as { __espacioDb?: Db };

export function getDb(): Db {
  if (g.__espacioDb) return g.__espacioDb;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL (cadena de conexión de Neon) en .env.local o en Vercel.");
  return (g.__espacioDb = drizzle(neon(url), { schema }));
}

// Se conecta en el primer uso (no al importar), para que el build no necesite la base.
export const db: Db = new Proxy({} as Db, {
  get(_, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
