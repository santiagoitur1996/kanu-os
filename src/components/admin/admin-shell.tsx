"use client";

import { Bell, Bot, CalendarDays, LayoutDashboard, RotateCcw, UsersRound, Wallet, Workflow } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/misc";
import { capitalize, relativeTime } from "@/lib/dates";
import { markNotificationsRead } from "@/lib/demo/engine";
import { resetDemo, useDemo, useDemoAction } from "@/lib/demo/store";
import type { DemoState } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/calendario", label: "Calendario", icon: CalendarDays },
  { href: "/admin/alumnos", label: "Alumnos y familias", icon: UsersRound },
  { href: "/admin/finanzas", label: "Finanzas", icon: Wallet },
  { href: "/admin/crm", label: "CRM", icon: Workflow },
  { href: "/admin/automatizaciones", label: "Automatizaciones", icon: Bot },
];

const AdminState = createContext<DemoState | null>(null);

/** Estado compartido ya cargado (solo dentro del Back Office). */
export function useAdminState(): DemoState {
  const s = useContext(AdminState);
  if (!s) throw new Error("useAdminState fuera de AdminShell");
  return s;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const state = useDemo();
  const run = useDemoAction();
  const [confirmReset, setConfirmReset] = useState(false);
  const notes = state?.notifications.filter((n) => n.audience === "admin") ?? [];
  const unread = notes.filter((n) => !n.read).length;
  const today = !state ? "" : capitalize(new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(new Date()));

  return (
    <div className="flex flex-1 bg-cream">
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 flex-col border-r border-line bg-paper px-3 py-5 lg:flex">
        <p className="px-3 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-soft">Back Office</p>
        <nav aria-label="Secciones del Back Office" className="mt-3">
          <ul className="space-y-0.5">
            {NAV.map((n) => {
              const on = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={on ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition", on ? "bg-forest text-cream" : "text-ink-soft hover:bg-sage-soft hover:text-ink")}>
                    <n.icon className="size-4" aria-hidden />
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto space-y-3 px-1">
          <div className="rounded-xl bg-clay-soft p-3 text-xs leading-relaxed text-ink">
            <p className="font-semibold">Datos ficticios</p>
            <p className="mt-1 text-ink-soft">Ningún pago, mensaje o dato es real.</p>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => setConfirmReset(true)}>
            <RotateCcw /> Restablecer demo
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-14 z-20 border-b border-line bg-cream/90 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 md:px-8">
            <div className="min-w-0">
              <p className="text-xs text-ink-soft">{today}</p>
              <p className="truncate text-sm font-semibold">Kanu Center · Administración</p>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <DropdownMenu onOpenChange={(o) => { if (!o && unread) run((s) => markNotificationsRead(s, "admin")); }}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" className="relative" aria-label={`Actividad${unread ? `, ${unread} sin leer` : ""}`}>
                    <Bell />
                    {unread ? <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-danger text-[0.6rem] font-bold text-paper">{unread > 9 ? "9+" : unread}</span> : null}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-[70vh] w-80 overflow-y-auto">
                  <DropdownMenuLabel>Actividad reciente</DropdownMenuLabel>
                  <ul className="divide-y divide-line">
                    {notes.slice(0, 15).map((n) => (
                      <li key={n.id} className="flex gap-2.5 px-2.5 py-2.5">
                        <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.read ? "bg-forest/20" : n.tone === "warning" ? "bg-danger" : "bg-forest")} aria-hidden />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold">{n.title}</span>
                          <span className="block text-xs text-ink-soft">{n.body}</span>
                          <span className="block text-[0.65rem] text-ink-soft">{relativeTime(n.createdAt)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <nav aria-label="Secciones del Back Office" className="overflow-x-auto border-t border-line px-4 scrollbar-none lg:hidden">
            <ul className="flex gap-1 py-2">
              {NAV.map((n) => {
                const on = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={on ? "page" : undefined} className={cn("flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold", on ? "bg-forest text-cream" : "bg-paper text-ink-soft")}>
                      <n.icon className="size-3.5" aria-hidden /> {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <AdminState.Provider value={state}>{children}</AdminState.Provider>
        </main>
      </div>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent title="Restablecer la demostración" description="Se perderán las reservaciones, pagos y cambios hechos durante la demo.">
          <div className="mt-4 flex justify-end gap-2">
            <DialogClose asChild><Button variant="ghost">Cancelar</Button></DialogClose>
            <Button onClick={() => { resetDemo(); setConfirmReset(false); }}><RotateCcw /> Restablecer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Muestra un esqueleto hasta que los datos de la demo están cargados en el navegador. */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const state = useContext(AdminState);
  if (!state) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Cargando datos">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }
  return <>{children}</>;
}

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[2rem] leading-tight md:text-[2.4rem]">{title}</h1>
        {description ? <p className="mt-1 text-sm text-ink-soft">{description}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-paper p-5 md:p-6", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: React.ReactNode; tone?: "warn" }) {
  return (
    <div className="bg-paper p-5">
      <p className="text-xs font-medium text-ink-soft">{label}</p>
      <p className={cn("mt-2 font-display text-[1.75rem] leading-none tabular", tone === "warn" && "text-danger")}>{value}</p>
      {hint ? <p className="mt-2 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function HBars({ rows, format, label }: { rows: { id: string; name: string; value: number }[]; format: (v: number) => string; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3" aria-label={label}>
      {rows.map((r) => (
        <li key={r.id} className="group" title={`${r.name}: ${format(r.value)}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{r.name}</span>
            <span className="shrink-0 font-semibold tabular">{format(r.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-forest/[0.07]">
            <div className="h-full rounded-full bg-forest transition-[width] duration-500 group-hover:bg-forest-deep" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
