"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { CalendarDaysIcon, CircleCheckIcon, CircleIcon, HouseIcon, KanbanIcon, MoonIcon, SunIcon, Trash2Icon } from "lucide-react";
import { createPage } from "@/lib/actions";
import { TEMPLATES, type TemplateId } from "@/lib/templates";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Command } from "@/components/ui/command";
import { useWorkspace } from "./workspace-context";
import { PageIcon } from "./page-icon";
import { OPEN_SEARCH_EVENT } from "./app-context-menu";

export function SearchCommand() {
  const { pages, tasks, searchOpen, setSearchOpen } = useWorkspace();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [, start] = useTransition();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
    }
    const onOpen = () => setSearchOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
    };
  }, [searchOpen, setSearchOpen]);

  function run(fn: () => void) {
    setSearchOpen(false);
    fn();
  }

  const byId = new Map(pages.map((p) => [p.id, p]));
  const live = pages.filter((p) => !p.archived);

  return (
    <CommandDialog open={searchOpen} onOpenChange={setSearchOpen} title="Buscar" description="Busca páginas, tareas y acciones">
      <Command>
        <CommandInput placeholder="Busca páginas, tareas o acciones…" />
        <CommandList>
          <CommandEmpty>Sin resultados.</CommandEmpty>

          {live.length > 0 && (
            <CommandGroup heading="Páginas">
              {live.map((p) => {
                const parent = p.parentId ? byId.get(p.parentId) : undefined;
                return (
                  <CommandItem key={p.id} value={`pagina ${p.title} ${p.id}`} onSelect={() => run(() => router.push(`/p/${p.id}`))}>
                    <PageIcon value={p.icon} />
                    <span className="truncate">{p.title || "Sin título"}</span>
                    {parent && <span className="truncate text-xs text-muted-foreground">en {parent.title || "Sin título"}</span>}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}

          {tasks.length > 0 && (
            <CommandGroup heading="Tareas">
              {tasks.map((t) => (
                <CommandItem
                  key={t.id}
                  value={`tarea ${t.title} ${t.id}`}
                  onSelect={() => run(() => router.push(`/tareas?vista=tabla&tarea=${t.id}`))}
                >
                  {t.status === "hecha" ? <CircleCheckIcon /> : <CircleIcon />}
                  <span className="truncate">{t.title || "Sin título"}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          <CommandSeparator />
          <CommandGroup heading="Crear">
            {(Object.keys(TEMPLATES) as TemplateId[]).map((id) => (
              <CommandItem key={id} value={`crear ${TEMPLATES[id].label}`} onSelect={() => run(() => start(() => createPage(null, id)))}>
                <PageIcon value={TEMPLATES[id].icon} />
                Nueva: {TEMPLATES[id].label}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />
          <CommandGroup heading="Ir a">
            <CommandItem onSelect={() => run(() => router.push("/"))}>
              <HouseIcon />
              Inicio
            </CommandItem>
            <CommandItem onSelect={() => run(() => router.push("/tareas"))}>
              <KanbanIcon />
              Tareas
              <CommandShortcut>Tablero</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => router.push("/tareas?vista=calendario"))}>
              <CalendarDaysIcon />
              Calendario
            </CommandItem>
            <CommandItem onSelect={() => run(() => router.push("/papelera"))}>
              <Trash2Icon />
              Papelera
            </CommandItem>
            <CommandItem onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}>
              {resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />}
              {resolvedTheme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
