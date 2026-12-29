"use client";

import { useTransition } from "react";
import { MoreHorizontalIcon, StarIcon } from "lucide-react";
import { toggleFavorite } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { PageMenu } from "./page-menu";

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

function relative(date: Date) {
  const mins = Math.round((date.getTime() - Date.now()) / 60000);
  if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}

export function PageActions({ page }: { page: { id: string; favorite: boolean; updatedAt: Date } }) {
  const [, start] = useTransition();
  return (
    <>
      <span className="mr-1 hidden text-xs text-muted-foreground sm:inline">Editado {relative(new Date(page.updatedAt))}</span>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={page.favorite ? "Quitar de favoritos" : "Añadir a favoritos"}
              onClick={() => start(() => toggleFavorite(page.id, !page.favorite))}
            >
              <StarIcon className={cn(page.favorite && "fill-amber-400 text-amber-400")} />
            </Button>
          }
        />
        <TooltipContent>{page.favorite ? "Quitar de favoritos" : "Añadir a favoritos"}</TooltipContent>
      </Tooltip>
      <PageMenu
        page={page}
        align="end"
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label="Más acciones">
            <MoreHorizontalIcon />
          </Button>
        }
      />
    </>
  );
}
