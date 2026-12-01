import { cn } from "@/lib/utils";

/**
 * Logotipo tipográfico provisional. No es el logotipo oficial de Stationary:
 * sustitúyelo por el archivo de marca cuando esté disponible.
 */
export function Wordmark({ className, sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={cn("inline-flex items-baseline gap-2 leading-none", className)}>
      <span className="font-display text-[1.35em] tracking-[0.02em]">Stationary</span>
      {sub ? <span className="text-[0.62em] font-semibold uppercase tracking-[0.28em] text-ink-soft">Studio OS</span> : null}
    </span>
  );
}
