"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlusIcon } from "lucide-react";
import { updateIcon, updateTitle } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { IconPicker } from "./icon-picker";
import { PageIcon } from "./page-icon";

export function PageHeader({
  id,
  initialTitle,
  initialIcon,
  readOnly,
}: {
  id: string;
  initialTitle: string;
  initialIcon: string | null;
  readOnly: boolean;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [icon, setIcon] = useState(initialIcon);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onTitle(value: string) {
    const v = value.replace(/\n/g, "");
    setTitle(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => updateTitle(id, v), 400);
  }

  function pick(value: string | null) {
    setIcon(value);
    if (!value) setOpen(false);
    updateIcon(id, value);
  }

  const hasIcon = Boolean(icon && !icon.match(/\p{Extended_Pictographic}/u));

  return (
    <div className="group/header mb-2">
      <Popover open={open} onOpenChange={setOpen}>
        <div className="mb-3 flex min-h-8 items-end">
          {hasIcon ? (
            <PopoverTrigger
              disabled={readOnly}
              render={
                <button className="rounded-2xl transition-transform hover:scale-[1.03] active:scale-[0.98]" aria-label="Cambiar icono">
                  <PageIcon value={icon} tile className="size-16 shadow-sm" />
                </button>
              }
            />
          ) : (
            !readOnly && (
              <PopoverTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground opacity-0 transition-opacity group-hover/header:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
                  >
                    <ImagePlusIcon data-icon="inline-start" />
                    Añadir icono
                  </Button>
                }
              />
            )
          )}
        </div>
        <PopoverContent align="start" className="w-80">
          <IconPicker value={hasIcon ? icon : null} onPick={pick} />
        </PopoverContent>
      </Popover>
      <textarea
        ref={ref}
        rows={1}
        value={title}
        readOnly={readOnly}
        onChange={(e) => onTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            (document.querySelector(".bn-editor") as HTMLElement | null)?.focus();
          }
        }}
        placeholder="Sin título"
        aria-label="Título de la página"
        className="w-full resize-none overflow-hidden bg-transparent font-heading text-[40px] leading-tight font-bold tracking-tight outline-none placeholder:text-muted-foreground/40"
      />
    </div>
  );
}
