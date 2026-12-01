"use client";

import { Boxes, Building2, ClipboardList, Contact, KanbanSquare, LayoutDashboard, Library, Truck, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Monogram } from "@/components/brand/media";
import { Skeleton } from "@/components/ui/misc";
import { useDemo } from "@/lib/demo/store";
import { cn, formatDate } from "@/lib/utils";

export const STUDIO_NAV = [
  { href: "/studio", label: "Dashboard", icon: LayoutDashboard },
  { href: "/studio/orders", label: "Pedidos", icon: ClipboardList },
  { href: "/studio/production", label: "Producción", icon: KanbanSquare },
  { href: "/studio/inventory", label: "Inventario", icon: Boxes },
  { href: "/studio/catalog", label: "Catálogo", icon: Library },
  { href: "/studio/crm", label: "CRM", icon: Contact },
  { href: "/studio/trade", label: "Distribuidores", icon: Building2 },
  { href: "/studio/finance", label: "Finanzas", icon: Wallet },
  { href: "/studio/logistics", label: "Logística", icon: Truck },
] as const;

export function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const state = useDemo();
  const awaiting = state?.orders.filter((o) => o.approval === "awaiting_customer").length ?? 0;
  const toShip = state ? state.jobs.filter((j) => j.stage === "packing").length : 0;
  return (
    <div className="flex flex-1 bg-paper">
      <aside className="sticky top-10 hidden h-[calc(100dvh-2.5rem)] w-60 shrink-0 flex-col border-r border-line bg-ivory md:flex">
        <div className="flex items-center gap-3 border-b border-line px-5 py-5">
          <Monogram />
          <div className="leading-tight">
            <p className="font-display text-lg italic">Studio OS</p>
            <p className="text-[0.62rem] uppercase tracking-[0.18em] text-ink-soft">Back Office</p>
          </div>
        </div>
        <nav aria-label="Back Office" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-0.5">
            {STUDIO_NAV.map((n) => {
              const active = n.href === "/studio" ? pathname === "/studio" : pathname.startsWith(n.href);
              const badge = n.href === "/studio/production" ? toShip : n.href === "/studio/orders" ? awaiting : 0;
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 px-3 py-2 text-sm transition", active ? "bg-charcoal text-ivory" : "text-ink-soft hover:bg-sand-soft hover:text-charcoal")}>
                    <n.icon className="size-4" aria-hidden />
                    <span className="flex-1">{n.label}</span>
                    {badge ? <span className={cn("px-1.5 text-[0.65rem] tabular", active ? "bg-ivory text-charcoal" : "bg-clay-soft text-charcoal")}>{badge}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="border-t border-line px-5 py-4 text-[0.65rem] leading-relaxed text-ink-soft">Datos ficticios. Integraciones con Etsy, Instagram, pagos y paqueterías simuladas.</p>
      </aside>
      <div className="min-w-0 flex-1">
        <nav aria-label="Back Office móvil" className="overflow-x-auto border-b border-line bg-ivory md:hidden">
          <ul className="flex gap-1 px-3 py-2">
            {STUDIO_NAV.map((n) => {
              const active = n.href === "/studio" ? pathname === "/studio" : pathname.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} className={cn("flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs", active ? "bg-charcoal text-ivory" : "text-ink-soft")}>
                    <n.icon className="size-3.5" /> {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {children}
      </div>
    </div>
  );
}

export function StudioPage({ title, eyebrow, actions, children }: { title: string; eyebrow?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  const today = new Date().toISOString();
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-20 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">{eyebrow ?? `Iturbide Herrera Studio · ${formatDate(today, "es", { weekday: "long", day: "numeric", month: "long" })}`}</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">{title}</h1>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function Panel({ title, aside, children, className }: { title?: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-ivory p-5", className)}>
      {title ? (
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="eyebrow">{title}</h2>
          {aside}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: React.ReactNode; tone?: "up" | "down" }) {
  return (
    <div className="border border-line bg-ivory p-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-display text-4xl leading-none tabular">{value}</p>
      {hint ? <p className={cn("mt-2 text-xs", tone === "up" ? "text-petrol" : tone === "down" ? "text-danger" : "text-ink-soft")}>{hint}</p> : null}
    </div>
  );
}

export function StudioLoading() {
  return (
    <div className="mx-auto w-full max-w-[1500px] px-8 py-10" aria-busy="true" aria-label="Cargando">
      <Skeleton className="h-12 w-1/3" />
      <div className="mt-8 grid grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="mt-6 h-80" />
    </div>
  );
}

export const CHART_COLORS = {
  web: "#23616A",
  instagram: "#D2A38A",
  etsy: "#93966E",
  trade: "#172B45",
  manual: "#D9CDBB",
  consignment: "#6a675e",
};

export const SERIES = ["#23616A", "#93966E", "#D2A38A", "#172B45", "#D9CDBB", "#6a675e"];
