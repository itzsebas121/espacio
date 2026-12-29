import { FileTextIcon } from "lucide-react";
import { ICON_COLORS, PAGE_ICONS, parseIcon } from "@/lib/page-icons";
import { cn } from "@/lib/utils";

/** Icono de una página. `tile` lo muestra dentro de una ficha de color. */
export function PageIcon({
  value,
  className,
  tile = false,
}: {
  value: string | null | undefined;
  className?: string;
  tile?: boolean;
}) {
  const parsed = parseIcon(value);
  const Icon = parsed ? PAGE_ICONS[parsed.name] : FileTextIcon;
  const tint = parsed ? ICON_COLORS[parsed.color] : null;

  if (!tile) return <Icon className={cn("size-4 shrink-0", tint?.fg ?? "text-muted-foreground", className)} />;

  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-[28%]", tint?.bg ?? "bg-muted", className)}>
      <Icon className={cn("size-[55%]", tint?.fg ?? "text-muted-foreground")} strokeWidth={1.75} />
    </span>
  );
}
