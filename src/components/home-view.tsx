"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { ArrowRightIcon, CalendarIcon, PlusIcon } from "lucide-react";
import type { PageSummary } from "@/lib/data";
import { TEMPLATES, type TemplateId } from "@/lib/templates";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { PRIORITY, formatDue, isOverdue, toDay, type Task } from "./tasks/meta";
import { Tag } from "./tasks/tag";
import { NewPageMenu } from "./new-page-menu";
import { createPage } from "@/lib/actions";
import { parseIcon } from "@/lib/page-icons";
import { Glass } from "./brand/glass";
import { PageIcon } from "./page-icon";

const SORTS = [
  { value: "editadas", label: "Editadas recientemente" },
  { value: "creadas", label: "Creadas recientemente" },
  { value: "titulo", label: "Título (A-Z)" },
];
const fmt = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function useGreeting() {
  return useSyncExternalStore(
    () => () => {},
    () => {
      const h = new Date().getHours();
      return h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches";
    },
    () => "Hola",
  );
}

/** Hoy y dentro de 7 días (AAAA-MM-DD), con la fecha local del navegador. */
function useWeek() {
  const value = useSyncExternalStore(
    () => () => {},
    () => `${toDay(new Date())}|${toDay(new Date(new Date().setDate(new Date().getDate() + 7)))}`,
    () => "|",
  );
  const [today, weekEnd] = value.split("|");
  return { today, weekEnd };
}

export function HomeView({ name, pages, tasks }: { name: string | null; pages: PageSummary[]; tasks: Task[] }) {
  const greeting = useGreeting();
  const [sort, setSort] = useState("editadas");

  const recent = useMemo(() => [...pages].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 6), [pages]);
  const sorted = useMemo(() => {
    const list = [...pages];
    if (sort === "creadas") return list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    if (sort === "titulo") return list.sort((a, b) => (a.title || "").localeCompare(b.title || "", "es"));
    return list.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  }, [pages, sort]);

  const { today, weekEnd } = useWeek();
  const upcoming = tasks
    .filter((t) => t.dueDate && weekEnd && t.dueDate <= weekEnd)
    .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
    .slice(0, 6);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 pt-14 pb-24 sm:px-12">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-sm font-medium text-muted-foreground">Tu espacio</p>
        <h1 className="text-4xl font-bold tracking-tight">
          {greeting}
          {name ? <span className="text-brand-gradient">, {name}</span> : ""}
        </h1>
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle>Visitadas recientemente</SectionTitle>
        {recent.length === 0 ? (
          <Empty className="glass-subtle rounded-xl">
            <EmptyHeader>
              <EmptyTitle>Tu espacio está vacío</EmptyTitle>
              <EmptyDescription>Crea tu primera página o empieza con una plantilla.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <NewPageMenu
                align="start"
                trigger={
                  <Button>
                    <PlusIcon data-icon="inline-start" />
                    Nueva página
                  </Button>
                }
              />
            </EmptyContent>
          </Empty>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {recent.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Glass interactive render={<Link href={`/p/${p.id}`} />} className="flex h-full flex-col gap-3 p-4">
                  <PageIcon value={p.icon} tile className={parseIcon(p.icon) ? "size-10" : "size-10 bg-primary/10 [&_svg]:text-primary"} />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-semibold">{p.title || "Sin título"}</span>
                    <span className="text-xs text-muted-foreground">{fmt.format(new Date(p.updatedAt))}</span>
                  </div>
                </Glass>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <SectionTitle>Próximas tareas</SectionTitle>
            <Button variant="ghost" size="sm" render={<Link href="/tareas" />} nativeButton={false}>
              Ver tablero
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
          {upcoming.length === 0 ? (
            <p className="glass-subtle rounded-xl p-6 text-center text-sm text-muted-foreground">
              Nada pendiente para esta semana.
            </p>
          ) : (
            <Glass render={<ul />} className="flex flex-col divide-y overflow-hidden">
              {upcoming.map((t) => (
                <li key={t.id}>
                  <Link href={`/tareas?vista=tabla&tarea=${t.id}`} className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-accent/50">
                    <span className="min-w-0 flex-1 truncate">{t.title || "Sin título"}</span>
                    <Tag className={PRIORITY[t.priority].tag}>{PRIORITY[t.priority].label}</Tag>
                    <span
                      className={cn(
                        "inline-flex w-20 items-center justify-end gap-1 text-xs text-muted-foreground",
                        t.dueDate === today && "text-primary",
                        isOverdue(t) && "text-destructive",
                      )}
                    >
                      <CalendarIcon className="size-3" />
                      {formatDue(t.dueDate)}
                    </span>
                  </Link>
                </li>
              ))}
            </Glass>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <SectionTitle>Empezar con una plantilla</SectionTitle>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(TEMPLATES) as TemplateId[])
              .filter((id) => id !== "blank")
              .map((id) => (
                <form key={id} action={createPage.bind(null, null, id)}>
                  <Glass interactive render={<button type="submit" />} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium">
                    <PageIcon value={TEMPLATES[id].icon} tile className="size-7" />
                    {TEMPLATES[id].label}
                  </Glass>
                </form>
              ))}
          </div>
        </section>
      </div>

      {pages.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <SectionTitle>Todas las páginas</SectionTitle>
            <Select items={SORTS} value={sort} onValueChange={(v) => v && setSort(v)}>
              <SelectTrigger size="sm" aria-label="Ordenar páginas">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectGroup>
                  {SORTS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <Glass render={<ul />} className="flex flex-col divide-y overflow-hidden">
            {sorted.map((p) => (
              <li key={p.id}>
                <Link href={`/p/${p.id}`} className="flex items-center gap-3 px-3 py-2.5 text-sm transition-colors hover:bg-accent/50">
                  <PageIcon value={p.icon} />
                  <span className="min-w-0 flex-1 truncate">{p.title || "Sin título"}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{fmt.format(new Date(sort === "creadas" ? p.createdAt : p.updatedAt))}</span>
                </Link>
              </li>
            ))}
          </Glass>
        </section>
      )}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xs font-medium text-muted-foreground">{children}</h2>;
}
