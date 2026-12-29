"use client";

import { CalendarIcon, XIcon } from "lucide-react";
import { es } from "react-day-picker/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDue, parseDay, toDay } from "./meta";

export function DatePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Popover>
        <PopoverTrigger
          render={
            <Button variant="ghost" size="sm" className="justify-start font-normal">
              <CalendarIcon data-icon="inline-start" />
              {formatDue(value) ?? <span className="text-muted-foreground">Sin fecha</span>}
            </Button>
          }
        />
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={es}
            selected={value ? parseDay(value) : undefined}
            onSelect={(d) => onChange(d ? toDay(d) : null)}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {value && (
        <Button variant="ghost" size="icon-sm" onClick={() => onChange(null)} aria-label="Quitar fecha">
          <XIcon />
        </Button>
      )}
    </div>
  );
}
