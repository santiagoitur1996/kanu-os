import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({ value, className, tone = "ink", label }: { value: number; className?: string; tone?: "ink" | "olive" | "danger" | "taupe"; label?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const color = { ink: "bg-ink", olive: "bg-olive", danger: "bg-danger", taupe: "bg-taupe" }[tone];
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink/10", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-ink/[0.07]", className)} />;
}

export function EmptyState({ title, body, children, className }: { title: string; body?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[6px] border border-dashed border-ink/25 px-6 py-10 text-center", className)}>
      <p className="font-display text-xl">{title}</p>
      {body ? <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">{body}</p> : null}
      {children ? <div className="mt-4 flex justify-center gap-2">{children}</div> : null}
    </div>
  );
}
