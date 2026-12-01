import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({ value, className, tone = "petrol", label }: { value: number; className?: string; tone?: "petrol" | "clay" | "danger" | "olive" | "navy"; label?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const color = { petrol: "bg-petrol", clay: "bg-clay", danger: "bg-danger", olive: "bg-olive", navy: "bg-navy" }[tone];
  return (
    <div role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn("h-1 w-full overflow-hidden bg-charcoal/10", className)}>
      <div className={cn("h-full transition-[width] duration-500", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-charcoal/[0.06]", className)} />;
}

export function EmptyState({ title, body, children, className }: { title: string; body?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("border border-dashed border-line-strong px-6 py-12 text-center", className)}>
      <p className="font-display text-2xl">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{body}</p> : null}
      {children ? <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Rule({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-line", className)} />;
}

export function Stat({ label, value, hint, className }: { label: string; value: React.ReactNode; hint?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-display text-[2rem] leading-none tabular">{value}</p>
      {hint ? <p className="mt-2 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}
