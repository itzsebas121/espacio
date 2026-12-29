// Plantillas de página: título, icono y bloques iniciales del editor.

type Block = { type: string; props?: Record<string, unknown>; content?: string };

const h = (text: string): Block => ({ type: "heading", props: { level: 2 }, content: text });
const p = (text = ""): Block => ({ type: "paragraph", content: text });
const li = (text = ""): Block => ({ type: "bulletListItem", content: text });
const todo = (text = ""): Block => ({ type: "checkListItem", content: text });

export const TEMPLATES = {
  blank: { label: "Página en blanco", icon: null as string | null },
  meeting: { label: "Notas de reunión", icon: "users:blue" },
  journal: { label: "Diario", icon: "notebook-pen:amber" },
  project: { label: "Proyecto", icon: "rocket:violet" },
  checklist: { label: "Lista de pendientes", icon: "list-checks:green" },
} as const;

export type TemplateId = keyof typeof TEMPLATES;

export function buildTemplate(id: TemplateId, now = new Date()) {
  const day = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(now);
  switch (id) {
    case "meeting":
      return {
        title: `Reunión · ${day}`,
        icon: TEMPLATES.meeting.icon,
        content: [
          p(`Fecha: ${day}`),
          h("Asistentes"),
          li(),
          h("Agenda"),
          li(),
          h("Notas"),
          p(),
          h("Acuerdos y próximos pasos"),
          todo(),
        ],
      };
    case "journal":
      return {
        title: day.charAt(0).toUpperCase() + day.slice(1),
        icon: TEMPLATES.journal.icon,
        content: [h("Prioridades de hoy"), todo(), todo(), todo(), h("Agradezco"), li(), h("Notas"), p()],
      };
    case "project":
      return {
        title: "Nuevo proyecto",
        icon: TEMPLATES.project.icon,
        content: [h("Objetivo"), p(), h("Alcance"), li(), h("Hitos"), todo(), todo(), h("Recursos"), li()],
      };
    case "checklist":
      return { title: "Pendientes", icon: TEMPLATES.checklist.icon, content: [todo(), todo(), todo()] };
    default:
      return { title: "", icon: null, content: null };
  }
}
