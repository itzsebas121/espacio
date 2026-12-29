import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/db/schema";
import { verifyToken } from "@/lib/core/tokens";
import { findTasks, insertTask, patchTask, removeTask } from "@/lib/core/tasks";
import { ICON_KEYS, COLOR_KEYS } from "@/lib/page-icons";
import { appendToPage, blocksToText, findPages, insertPage, readPage, textToBlocks } from "@/lib/core/pages";

// Servidor MCP de Espacio: permite a asistentes de IA (Claude, Cursor, etc.)
// leer y crear tareas y páginas en nombre del dueño del token.

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato AAAA-MM-DD");
const status = z.enum(TASK_STATUSES);
const priority = z.enum(TASK_PRIORITIES);

type Ctx = { http?: { authInfo?: { extra?: Record<string, unknown> } } };
function userOf(ctx: unknown): string {
  const id = (ctx as Ctx).http?.authInfo?.extra?.userId;
  if (typeof id !== "string") throw new Error("No autorizado");
  return id;
}

const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });
const refresh = () => {
  revalidatePath("/", "layout");
};

type TaskRow = Awaited<ReturnType<typeof findTasks>>[number];
const taskOut = (t: TaskRow) => ({
  id: t.id,
  titulo: t.title,
  estado: t.status,
  prioridad: t.priority,
  fecha: t.dueDate,
  notas: t.notes || undefined,
});

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "listar_tareas",
      {
        title: "Listar tareas",
        description:
          "Lista las tareas del tablero. Filtra por estado, por rango de fechas (AAAA-MM-DD, ambos incluidos) o por texto. Útil para responder '¿qué tengo mañana?' o '¿qué está pendiente?'.",
        inputSchema: z.object({
          estado: status.optional().describe("pendiente, en_curso o hecha"),
          desde: day.optional(),
          hasta: day.optional(),
          buscar: z.string().optional().describe("Texto a buscar en título y notas"),
        }),
        annotations: { readOnlyHint: true },
      },
      async ({ estado, desde, hasta, buscar }, ctx) => {
        const rows = await findTasks(userOf(ctx), { status: estado, from: desde, to: hasta, query: buscar });
        return json({ hoy: new Date().toISOString().slice(0, 10), total: rows.length, tareas: rows.map(taskOut) });
      },
    );

    server.registerTool(
      "crear_tarea",
      {
        title: "Crear tarea",
        description:
          "Crea una tarea en el tablero. Úsala, por ejemplo, para convertir un correo o una petición de voz en un pendiente. Incluye en 'notas' el contexto (remitente, enlace, resumen).",
        inputSchema: z.object({
          titulo: z.string().min(1).max(300),
          notas: z.string().max(20000).optional(),
          estado: status.optional(),
          prioridad: priority.optional(),
          fecha: day.optional().describe("Fecha límite AAAA-MM-DD"),
        }),
      },
      async ({ titulo, notas, estado, prioridad, fecha }, ctx) => {
        const task = await insertTask(userOf(ctx), { title: titulo, notes: notas, status: estado, priority: prioridad, dueDate: fecha });
        refresh();
        return json({ creada: taskOut(task) });
      },
    );

    server.registerTool(
      "actualizar_tarea",
      {
        title: "Actualizar tarea",
        description: "Cambia título, notas, estado, prioridad o fecha de una tarea. Para quitar la fecha envía fecha: null.",
        inputSchema: z.object({
          id: z.string(),
          titulo: z.string().max(300).optional(),
          notas: z.string().max(20000).optional(),
          estado: status.optional(),
          prioridad: priority.optional(),
          fecha: day.nullable().optional(),
        }),
      },
      async ({ id, titulo, notas, estado, prioridad, fecha }, ctx) => {
        const task = await patchTask(userOf(ctx), id, { title: titulo, notes: notas, status: estado, priority: prioridad, dueDate: fecha });
        if (!task) return { ...json({ error: "Tarea no encontrada" }), isError: true };
        refresh();
        return json({ actualizada: taskOut(task) });
      },
    );

    server.registerTool(
      "eliminar_tarea",
      {
        title: "Eliminar tarea",
        description: "Elimina una tarea para siempre. Pide confirmación al usuario antes de usarla.",
        inputSchema: z.object({ id: z.string() }),
        annotations: { destructiveHint: true },
      },
      async ({ id }, ctx) => {
        const ok = await removeTask(userOf(ctx), id);
        if (ok) refresh();
        return ok ? json({ eliminada: id }) : { ...json({ error: "Tarea no encontrada" }), isError: true };
      },
    );

    server.registerTool(
      "buscar_paginas",
      {
        title: "Buscar páginas",
        description: "Busca páginas por título (sin texto, devuelve las editadas más recientemente).",
        inputSchema: z.object({ buscar: z.string().optional() }),
        annotations: { readOnlyHint: true },
      },
      async ({ buscar }, ctx) => {
        const rows = await findPages(userOf(ctx), buscar);
        return json(rows.map((p) => ({ id: p.id, titulo: p.title || "Sin título", icono: p.icon, padre_id: p.parentId, editada: p.updatedAt })));
      },
    );

    server.registerTool(
      "leer_pagina",
      {
        title: "Leer página",
        description: "Devuelve el contenido de una página como texto (encabezados con #, listas con -, casillas con - [ ]).",
        inputSchema: z.object({ id: z.string() }),
        annotations: { readOnlyHint: true },
      },
      async ({ id }, ctx) => {
        const page = await readPage(userOf(ctx), id);
        if (!page || page.archived) return { ...json({ error: "Página no encontrada" }), isError: true };
        return { content: [{ type: "text" as const, text: `# ${page.title || "Sin título"}\n\n${blocksToText(page.content)}` }] };
      },
    );

    server.registerTool(
      "crear_pagina",
      {
        title: "Crear página",
        description:
          "Crea una página (por ejemplo notas de una reunión). El contenido admite formato sencillo: '# Título', '## Subtítulo', '- viñeta', '1. numerada', '- [ ] casilla', '> cita'.",
        inputSchema: z.object({
          titulo: z.string().max(300),
          contenido: z.string().max(100000).optional(),
          icono: z
            .string()
            .max(40)
            .optional()
            .describe(`Icono "nombre:color". Nombres: ${ICON_KEYS.join(", ")}. Colores: ${COLOR_KEYS.join(", ")}.`),
          padre_id: z.string().optional().describe("Id de la página dentro de la que se crea"),
        }),
      },
      async ({ titulo, contenido, icono, padre_id }, ctx) => {
        const page = await insertPage(userOf(ctx), {
          title: titulo,
          icon: icono,
          parentId: padre_id,
          content: contenido ? textToBlocks(contenido) : null,
        });
        refresh();
        return json({ creada: { id: page.id, titulo: page.title, ruta: `/p/${page.id}` } });
      },
    );

    server.registerTool(
      "agregar_a_pagina",
      {
        title: "Añadir a una página",
        description: "Añade texto al final de una página existente (mismo formato que crear_pagina).",
        inputSchema: z.object({ id: z.string(), contenido: z.string().min(1).max(100000) }),
      },
      async ({ id, contenido }, ctx) => {
        const page = await appendToPage(userOf(ctx), id, textToBlocks(contenido));
        if (!page) return { ...json({ error: "Página no encontrada" }), isError: true };
        refresh();
        return json({ actualizada: id });
      },
    );
  },
  { serverInfo: { name: "espacio", version: "0.1.0" } },
);

const authed = withMcpAuth(
  handler,
  async (_req, token) => {
    const found = await verifyToken(token);
    if (!found) return undefined;
    return { token: token!, clientId: found.tokenId, scopes: [], extra: { userId: found.userId } };
  },
  { required: true },
);

export { authed as GET, authed as POST, authed as DELETE };
