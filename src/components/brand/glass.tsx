import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Superficie de vidrio reutilizable — sistema de diseño de Espacio (Sebas Dev).
 *
 * <Glass>…</Glass>                          panel por defecto
 * <Glass variant="strong" radius="xl">      más opaco (menús, modales)
 * <Glass variant="subtle" interactive>      ligero y con hover (tarjetas clicables)
 * <Glass render={<Link href="/" />}>        cambia el elemento sin perder estilos
 */
export const glassVariants = cva("relative isolate text-card-foreground", {
  variants: {
    variant: {
      default: "glass",
      strong: "glass-strong",
      subtle: "glass-subtle",
    },
    radius: {
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
      full: "rounded-full",
    },
    interactive: {
      true: "cursor-pointer transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-px hover:bg-[var(--glass-bg-strong)] active:translate-y-0 active:scale-[0.99]",
      false: "",
    },
  },
  defaultVariants: { variant: "default", radius: "xl", interactive: false },
});

export type GlassProps = useRender.ComponentProps<"div"> & VariantProps<typeof glassVariants>;

export function Glass({ className, variant, radius, interactive, render, ...props }: GlassProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: cn(glassVariants({ variant, radius, interactive }), className) }, props),
    state: { slot: "glass" },
  });
}

/** Fondo de la app: lienzo con brillos de marca sobre el que se ve el vidrio. */
export function AppBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-canvas">
      <div className="absolute -top-40 -left-32 size-[560px] rounded-full bg-[var(--glow-1)] blur-[120px]" />
      <div className="absolute top-1/3 -right-40 size-[520px] rounded-full bg-[var(--glow-2)] blur-[120px]" />
      <div className="absolute -bottom-48 left-1/4 size-[480px] rounded-full bg-[var(--glow-3)] blur-[120px]" />
    </div>
  );
}
