import { cn } from "@/lib/utils";

/** Etiqueta de color suave para estado y prioridad. */
export function Tag({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-sm px-1.5 text-xs font-medium whitespace-nowrap text-tag-fg",
        className,
      )}
      {...props}
    />
  );
}
