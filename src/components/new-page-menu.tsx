"use client";

import { useTransition } from "react";
import { createPage } from "@/lib/actions";
import { TEMPLATES, type TemplateId } from "@/lib/templates";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileIcon } from "lucide-react";
import { PageIcon } from "./page-icon";

/** Menú "Nueva página" con plantillas. `trigger` es el botón que lo abre. */
export function NewPageMenu({
  parentId = null,
  trigger,
  align = "start",
}: {
  parentId?: string | null;
  trigger: React.ReactElement;
  align?: "start" | "end";
}) {
  const [, start] = useTransition();
  const create = (t: TemplateId) => start(() => createPage(parentId, t));
  const ids = Object.keys(TEMPLATES) as TemplateId[];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align={align} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => create("blank")}>
            <FileIcon />
            Página en blanco
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Plantillas</DropdownMenuLabel>
          {ids
            .filter((id) => id !== "blank")
            .map((id) => (
              <DropdownMenuItem key={id} onClick={() => create(id)}>
                <PageIcon value={TEMPLATES[id].icon} />
                {TEMPLATES[id].label}
              </DropdownMenuItem>
            ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
