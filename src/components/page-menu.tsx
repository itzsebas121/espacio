"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CopyIcon, FilePlusIcon, LinkIcon, StarIcon, StarOffIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { archivePage, createPage, duplicatePage, restorePage, toggleFavorite } from "@/lib/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Acciones de una página: favoritos, subpágina, duplicar, enlace y papelera. */
export function PageMenu({
  page,
  trigger,
  align = "start",
  side,
}: {
  page: { id: string; favorite: boolean };
  trigger: React.ReactElement;
  align?: "start" | "end";
  side?: "right" | "bottom";
}) {
  const [, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function trash() {
    start(async () => {
      await archivePage(page.id);
      if (pathname === `/p/${page.id}`) router.push("/");
      toast("Página movida a la papelera", {
        action: { label: "Deshacer", onClick: () => restorePage(page.id) },
      });
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align={align} side={side} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => start(() => toggleFavorite(page.id, !page.favorite))}>
            {page.favorite ? <StarOffIcon /> : <StarIcon />}
            {page.favorite ? "Quitar de favoritos" : "Añadir a favoritos"}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => start(() => createPage(page.id))}>
            <FilePlusIcon />
            Añadir subpágina
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => start(() => duplicatePage(page.id))}>
            <CopyIcon />
            Duplicar
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={async () => {
              await navigator.clipboard.writeText(`${location.origin}/p/${page.id}`);
              toast.success("Enlace copiado");
            }}
          >
            <LinkIcon />
            Copiar enlace
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive" onClick={trash}>
            <Trash2Icon />
            Mover a la papelera
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
