import { cn } from "@/lib/utils";

export function KanuMark({ className }: { className?: string }) {
  // Monograma: una semilla que brota. Trazo simple, sin depender del logotipo real de Kanu.
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="var(--kanu-forest)" />
      <path d="M16 24v-8" stroke="var(--kanu-cream)" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 17c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5Z" fill="var(--kanu-sage)" />
      <path d="M16 19c0-3.2-2.4-5.2-5.6-5.2 0 3.2 2.4 5.2 5.6 5.2Z" fill="var(--kanu-clay)" />
    </svg>
  );
}

export function KanuWordmark({ className, suffix = "OS" }: { className?: string; suffix?: string | null }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 text-forest", className)}>
      <span className="font-display text-[1.45em] font-medium italic leading-none tracking-tight">kanu</span>
      {suffix ? (
        <span className="text-[0.62em] font-bold uppercase tracking-[0.22em] text-ink-soft">
          <span className="mr-1.5 text-forest/40">/</span>
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
