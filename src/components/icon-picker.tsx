"use client";

import { useState } from "react";
import { SearchIcon } from "lucide-react";
import { COLOR_KEYS, ICON_COLORS, ICON_KEYS, PAGE_ICONS, parseIcon, type IconColor } from "@/lib/page-icons";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

/** Selector de icono (lucide-react) y color para una página. */
export function IconPicker({ value, onPick }: { value: string | null; onPick: (value: string | null) => void }) {
  const current = parseIcon(value);
  const [color, setColor] = useState<IconColor>(current?.color ?? "violet");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const keys = ICON_KEYS.filter((k) => !q || k.includes(q));

  return (
    <div className="flex flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar icono (en inglés)" />
      </InputGroup>

      <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Color">
        {COLOR_KEYS.map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={color === c}
            aria-label={c}
            onClick={() => {
              setColor(c);
              if (current) onPick(`${current.name}:${c}`);
            }}
            className={cn(
              "size-5 rounded-full ring-offset-2 ring-offset-popover transition-shadow",
              ICON_COLORS[c].swatch,
              color === c && "ring-2 ring-ring",
            )}
          />
        ))}
      </div>

      <div className="grid max-h-56 grid-cols-8 gap-0.5 overflow-y-auto">
        {keys.map((k) => {
          const Icon = PAGE_ICONS[k];
          const active = current?.name === k;
          return (
            <button
              key={k}
              title={k}
              onClick={() => onPick(`${k}:${color}`)}
              className={cn(
                "flex size-8 items-center justify-center rounded-md transition-colors hover:bg-accent",
                active && "bg-accent",
                ICON_COLORS[color].fg,
              )}
            >
              <Icon className="size-[18px]" />
            </button>
          );
        })}
        {keys.length === 0 && <p className="col-span-8 py-4 text-center text-sm text-muted-foreground">Sin resultados</p>}
      </div>

      {value && (
        <Button variant="ghost" size="sm" className="justify-start text-muted-foreground" onClick={() => onPick(null)}>
          Quitar icono
        </Button>
      )}
    </div>
  );
}
