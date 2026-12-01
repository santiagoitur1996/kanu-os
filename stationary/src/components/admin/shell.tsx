"use client";

import { Bell, CalendarDays, FolderKanban, LayoutDashboard, Library, RotateCcw, UsersRound, Wallet, Workflow, Kanban } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { ResetDialog } from "@/components/shell/app-bar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/misc";
import { capitalize, relativeTime } from "@/lib/dates";
import { useDemo } from "@/lib/demo/store";
import type { DemoState } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";

export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/crm", label: "CRM", icon: Kanban },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/admin/proyectos", label: "Proyectos", icon: FolderKanban },
  { href: "/admin/clientes", label: "Clientes", icon: UsersRound },
  { href: "/admin/finanzas", label: "Finanzas", icon: Wallet },
  { href: "/admin/catalogo", label: "Catálogo", icon: Library },
  { href: "/admin/automatizaciones", label: "Automatizaciones", icon: Workflow },
];

const AdminState = createContext<DemoState | null>(null);

/** Estado compartido ya cargado (solo dentro del Back Office). */
export function useAdmin(): DemoState {
  const s = useContext(AdminState);
  if (!s) throw new Error("useAdmin fuera de AdminShell");
  return s;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const state = useDemo();
  const now = useNow();
  const [reset, setReset] = useState(false);
  const studioNotes = state?.notifications.filter((n) => n.audience === "estudio").slice(0, 12) ?? [];
  const current = ADMIN_NAV.find((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)));

  return (
    <div className="flex flex-1 bg-ivory font-sans">
      <aside className="sticky top-11 hidden h-[calc(100dvh-2.75rem)] w-56 shrink-0 flex-col border-r border-line bg-paper px-3 py-6 lg:flex">
        <p className="px-3 font-display text-2xl leading-none">Stationary</p>
        <p className="px-3 pt-1 text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-ink-soft">Back Office</p>
        <nav aria-label="Secciones del Back Office" className="mt-8">
          <ul className="space-y-0.5">
            {ADMIN_NAV.map((n) => {
              const on = n === current;
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={on ? "page" : undefined} className={cn("flex items-center gap-3 rounded-[3px] px-3 py-2 text-[0.82rem] font-medium transition", on ? "bg-ink text-ivory" : "text-ink-soft hover:bg-sand-soft hover:text-ink")}>
                    <n.icon className="size-4" strokeWidth={1.6} aria-hidden />
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto space-y-2 px-1">
          <p className="border-l-2 border-taupe px-3 text-[0.7rem] leading-relaxed text-ink-soft">Datos ficticios. Ningún pago o mensaje es real.</p>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => setReset(true)}>
            <RotateCcw /> Restablecer demostración
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-11 z-20 border-b border-line bg-ivory/92 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 md:px-8">
            <div className="min-w-0">
              <p className="text-[0.7rem] text-ink-soft">{state ? capitalize(new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(now)) : " "}</p>
              <p className="truncate text-sm font-semibold">{current?.label ?? "Back Office"}</p>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="Actividad reciente" className="relative">
                    <Bell />
                    {studioNotes.length ? <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-olive" /> : null}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-[70vh] w-80 overflow-y-auto">
                  <DropdownMenuLabel>Actividad del sistema</DropdownMenuLabel>
                  {studioNotes.length ? (
                    studioNotes.map((n) => (
                      <div key={n.id} className="border-t border-line px-2.5 py-2">
                        <p className="text-xs font-semibold">{n.title}</p>
                        <p className="text-xs text-ink-soft">{n.body}</p>
                        <p className="mt-0.5 text-[0.65rem] text-ink-soft/70">{relativeTime(n.at, now)}</p>
                      </div>
                    ))
                  ) : (
                    <p className="px-2.5 py-2 text-xs text-ink-soft">Sin actividad.</p>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setReset(true)} aria-label="Restablecer demostración"><RotateCcw /></Button>
            </div>
          </div>
          <nav aria-label="Secciones" className="overflow-x-auto border-t border-line scrollbar-none lg:hidden">
            <ul className="flex gap-1 px-3 py-2">
              {ADMIN_NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={cn("flex items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2.5 py-1.5 text-xs font-medium", n === current ? "bg-ink text-ivory" : "text-ink-soft")}>
                    <n.icon className="size-3.5" /> {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {state ? (
            <AdminState.Provider value={state}>{children}</AdminState.Provider>
          ) : (
            <div className="space-y-4">
              <Skeleton className="h-10 w-64" />
              <div className="grid grid-cols-4 gap-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
              <Skeleton className="h-80" />
            </div>
          )}
        </main>
      </div>
      <ResetDialog open={reset} onOpenChange={setReset} />
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl leading-none md:text-5xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-ink-soft">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: React.ReactNode; tone?: "danger" | "olive" }) {
  return (
    <div className="bg-paper p-5">
      <p className="text-[0.7rem] font-medium text-ink-soft">{label}</p>
      <p className={cn("mt-2 font-display text-[2.1rem] leading-none tabular", tone === "danger" && "text-danger", tone === "olive" && "text-olive")}>{value}</p>
      {sub ? <div className="mt-2 text-[0.72rem] text-ink-soft">{sub}</div> : null}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-paper", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

