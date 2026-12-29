import {
  pgTable,
  text,
  timestamp,
  jsonb,
  boolean,
  doublePrecision,
  index,
  uuid,
} from "drizzle-orm/pg-core";

/*
 * Usuarios: los gestiona Neon Auth en el esquema "neon_auth" (tabla neon_auth."user", id uuid).
 * Las tablas de la app guardan ese id en "userId"; la relación (clave foránea) se crea en
 * la migración drizzle/0005_neon_auth_fk.sql.
 */

/* ---------- Espacio ---------- */

export const pages = pgTable(
  "page",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: uuid("userId").notNull(),
    parentId: text("parentId"),
    title: text("title").notNull().default(""),
    icon: text("icon"),
    content: jsonb("content"),
    position: doublePrecision("position").notNull().default(0),
    archived: boolean("archived").notNull().default(false),
    favorite: boolean("favorite").notNull().default(false),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("page_user_idx").on(t.userId), index("page_parent_idx").on(t.parentId)],
);

export type Page = typeof pages.$inferSelect;

export const TASK_STATUSES = ["pendiente", "en_curso", "hecha"] as const;
export const TASK_PRIORITIES = ["baja", "media", "alta"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const tasks = pgTable(
  "task",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: uuid("userId").notNull(),
    title: text("title").notNull().default(""),
    notes: text("notes").notNull().default(""),
    status: text("status").$type<TaskStatus>().notNull().default("pendiente"),
    priority: text("priority").$type<TaskPriority>().notNull().default("media"),
    dueDate: text("dueDate"), // AAAA-MM-DD
    pageId: text("pageId").references(() => pages.id, { onDelete: "set null" }),
    position: doublePrecision("position").notNull().default(0),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("task_user_idx").on(t.userId)],
);

export type Task = typeof tasks.$inferSelect;

/** Tokens personales para conectar herramientas externas (MCP). Solo se guarda el hash. */
export const apiTokens = pgTable(
  "api_token",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: uuid("userId").notNull(),
    name: text("name").notNull(),
    tokenHash: text("tokenHash").notNull().unique(),
    prefix: text("prefix").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    lastUsedAt: timestamp("lastUsedAt", { mode: "date" }),
  },
  (t) => [index("api_token_user_idx").on(t.userId)],
);
