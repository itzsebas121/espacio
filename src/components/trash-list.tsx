"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcwIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { PageIcon } from "./page-icon";
import { toast } from "sonner";
import { deletePageForever, restorePage } from "@/lib/actions";
import type { PageSummary } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ConfirmDelete } from "./confirm-delete";

export function TrashList({ items }: { items: PageSummary[] }) {
  const [query, setQuery] = useState("");
  const [pending, start] = useTransition();
  const q = query.trim().toLowerCase();
  const shown = items.filter((p) => !q || p.title.toLowerCase().includes(q));

  if (items.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Trash2Icon />
          </EmptyMedia>
          <EmptyTitle>La papelera está vacía</EmptyTitle>
          <EmptyDescription>Las páginas que borres aparecerán aquí.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar en la papelera" />
      </InputGroup>
      <ul className="glass flex flex-col divide-y rounded-xl">
        <AnimatePresence initial={false}>
          {shown.map((p) => (
            <motion.li
              key={p.id}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-3 overflow-hidden px-2 py-2"
            >
              <PageIcon value={p.icon} />
              <Link href={`/p/${p.id}`} className="min-w-0 flex-1 truncate text-sm hover:underline">
                {p.title || "Sin título"}
              </Link>
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await restorePage(p.id);
                    toast.success("Página restaurada");
                  })
                }
              >
                <RotateCcwIcon data-icon="inline-start" />
                Restaurar
              </Button>
              <ConfirmDelete
                onConfirm={() => start(() => deletePageForever(p.id))}
                trigger={
                  <Button variant="ghost" size="icon-sm" disabled={pending} className="text-muted-foreground hover:text-destructive" aria-label="Eliminar para siempre">
                    <Trash2Icon />
                  </Button>
                }
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {shown.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Nada coincide con «{query}».</p>}
    </div>
  );
}
