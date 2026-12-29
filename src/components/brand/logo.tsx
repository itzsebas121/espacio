import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

/**
 * Logo de Espacio: dos paneles de vidrio superpuestos sobre el degradado de marca.
 * Diseño: Sebas Dev.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7 shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id="esp-g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7B61FF" />
          <stop offset="0.5" stopColor="#5B8CFF" />
          <stop offset="1" stopColor="#22C3E6" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#esp-g)" />
      <rect x="7" y="7" width="13" height="13" rx="4" fill="white" fillOpacity="0.35" />
      <rect x="12" y="12" width="13" height="13" rx="4" fill="white" fillOpacity="0.9" />
      <rect x="12.75" y="12.75" width="11.5" height="11.5" rx="3.25" fill="none" stroke="white" strokeOpacity="0.6" strokeWidth="1.5" />
    </svg>
  );
}

export function Logo({ className, withCredit = false }: { className?: string; withCredit?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[15px] font-bold tracking-tight">{BRAND.name}</span>
        {withCredit && <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">by {BRAND.studio}</span>}
      </span>
    </span>
  );
}
