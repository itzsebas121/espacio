import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Encabezado de sección: ficha de icono + título + descripción. */
export function PageTitle({
  icon: Icon,
  title,
  description,
  tone = "text-primary bg-primary/12",
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  tone?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-3">
      <span className={cn("flex size-12 items-center justify-center rounded-2xl", tone)}>
        <Icon className="size-6" strokeWidth={1.75} />
      </span>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {description && <p className="-mt-1 text-muted-foreground">{description}</p>}
    </div>
  );
}
