/*!
 * Espacio — © Sebastián Tipán · Sebas Dev
 * Aplica todas las migraciones SQL de ./drizzle (tablas, relaciones, funciones y triggers).
 * Se ejecuta solo antes de cada build: una base nueva queda lista en la primera instalación,
 * y una existente recibe únicamente las migraciones que le falten.
 */
import { existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const url = process.env.DATABASE_URL;
if (!url) {
  if (process.env.REQUIRE_MIGRATIONS === "1") {
    console.error("✗ Falta DATABASE_URL: no se pueden aplicar las migraciones.");
    process.exit(1);
  }
  console.warn("⚠ Sin DATABASE_URL: se omiten las migraciones.");
  process.exit(0);
}

try {
  await migrate(drizzle(neon(url)), { migrationsFolder: "./drizzle" });
  console.log("✓ Base de datos al día.");
} catch (error) {
  console.error("✗ Error al migrar la base de datos:", error.message ?? error);
  process.exit(1);
}
