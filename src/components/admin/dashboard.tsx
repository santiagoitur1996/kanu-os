"use client";

import { AlertTriangle, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/misc";
import { fmt, relativeTime, toISODate } from "@/lib/dates";
import { byId, creditsLeft, dashboardKpis, isExpiringSoon, isPast, occupancyByProgram, revenueByMonth, seatsTaken, sessionsOn } from "@/lib/demo/selectors";
import { cn, money, percent } from "@/lib/utils";
import { HBars, Kpi, PageHeader, Panel, useAdminState } from "./admin-shell";
import { RevenueChart } from "./revenue-chart";

export function Dashboard() {
  const state = useAdminState();
  const now = new Date();
  const k = dashboardKpis(state, now);
  const revenue = revenueByMonth(state, 6, now);
  const today = sessionsOn(state, toISODate(now));
  const occ = occupancyByProgram(state, now);
  const pending = state.payments.filter((p) => p.status === "pending").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const expiring = state.familyPackages.filter((p) => isExpiringSoon(p, now)).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  const activity = state.notifications.filter((n) => n.audience === "admin").slice(0, 7);
  const delta = k.revenueDelta;

  return (
    <div>
      <PageHeader title="Dashboard ejecutivo" description="Indicadores calculados en vivo con los datos de la demostración." />

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4 xl:grid-cols-7">
        <Kpi
          label="Ingresos del mes"
          value={money(k.revenueMonth)}
          hint={k.revenuePrevSamePeriod ? <span className={delta >= 0 ? "text-forest" : "text-danger"}>{delta >= 0 ? "+" : ""}{percent(delta)} vs. mismo periodo</span> : "Sin comparativo"}
        />
        <Kpi label="Alumnos activos" value={String(k.activeStudents)} hint="Con clase en 30 días" />
        <Kpi label="Ocupación semanal" value={percent(k.occupancy)} hint={`${k.weekBookings} de ${k.weekCapacity} lugares`} />
        <Kpi label="Reservaciones" value={String(k.weekBookings)} hint="Esta semana" />
        <Kpi label="Familias nuevas" value={String(k.newFamilies)} hint="Últimos 30 días" />
        <Kpi label="Pagos pendientes" value={money(k.pendingAmount)} hint={`${k.pendingCount} por cobrar`} tone={k.pendingCount ? "warn" : undefined} />
        <Kpi label="Paquetes por vencer" value={String(k.expiringCount)} hint="Próximos 7 días" tone={k.expiringCount ? "warn" : undefined} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Ingresos cobrados por mes" className="xl:col-span-2" action={<Link href="/admin/finanzas" className="text-xs font-semibold text-forest hover:underline">Finanzas</Link>}>
          <RevenueChart data={revenue} />
        </Panel>
        <Panel title="Ocupación por programa" action={<span className="text-xs text-ink-soft">±14 días</span>}>
          <HBars rows={occ.map((o) => ({ id: o.id, name: o.name, value: o.ocupacion }))} format={(v) => `${v}%`} label="Ocupación por programa" />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title={`Clases de hoy · ${today.length}`} className="xl:col-span-2" action={<Link href="/admin/calendario" className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline">Calendario <ArrowRight className="size-3" /></Link>}>
          {today.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-soft">Hoy no hay clases programadas.</p>
          ) : (
            <ul className="divide-y divide-line">
              {today.map((s) => {
                const taken = seatsTaken(state, s.id);
                const p = byId(state.programs, s.programId);
                const done = isPast(s, now);
                const wl = state.waitlist.filter((w) => w.sessionId === s.id).length;
                return (
                  <li key={s.id} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-3">
                    <span className={cn("font-semibold tabular", done && "text-ink-soft")}>{s.time}</span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{p?.name}</p>
                      <p className="truncate text-xs text-ink-soft">{byId(state.instructors, s.instructorId)?.name} · {s.room}</p>
                    </div>
                    <div className="w-32">
                      <div className="mb-1 flex items-center justify-end gap-1.5 text-xs">
                        {wl ? <Badge tone="sand">+{wl} espera</Badge> : null}
                        <span className="font-semibold tabular">{taken}/{s.capacity}</span>
                      </div>
                      <Progress value={(taken / s.capacity) * 100} tone={taken >= s.capacity ? "clay" : "forest"} label={`Ocupación ${taken} de ${s.capacity}`} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel title="Actividad reciente">
          <ul className="space-y-3.5">
            {activity.map((n) => (
              <li key={n.id} className="flex gap-3">
                <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.tone === "warning" ? "bg-danger" : n.tone === "success" ? "bg-forest" : "bg-sage")} aria-hidden />
                <div className="min-w-0 text-sm">
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-xs text-ink-soft">{n.body}</p>
                  <p className="text-[0.65rem] text-ink-soft">{relativeTime(n.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Pagos pendientes" action={<Link href="/admin/finanzas" className="text-xs font-semibold text-forest hover:underline">Gestionar</Link>}>
          {pending.length === 0 ? <p className="text-sm text-ink-soft">Todo cobrado.</p> : null}
          <ul className="divide-y divide-line">
            {pending.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{byId(state.families, p.familyId)?.tutorName}</span>
                  <span className="block truncate text-xs text-ink-soft">{p.concept} · {fmt.date(p.createdAt)}</span>
                </span>
                <span className="font-semibold tabular">{money(p.amount)}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Paquetes por vencer" action={<Link href="/admin/alumnos" className="text-xs font-semibold text-forest hover:underline">Ver familias</Link>}>
          {expiring.length === 0 ? <p className="text-sm text-ink-soft">Ningún paquete vence en los próximos 7 días.</p> : null}
          <ul className="divide-y divide-line">
            {expiring.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{byId(state.families, p.familyId)?.tutorName}</span>
                  <span className="block text-xs text-ink-soft">{byId(state.plans, p.planId)?.name} · {creditsLeft(p)} clases sin usar</span>
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-danger"><Clock className="size-3" /> {fmt.date(p.expiresAt)}</span>
              </li>
            ))}
          </ul>
          {expiring.length ? (
            <p className="mt-3 flex gap-2 rounded-xl bg-sand-soft p-3 text-xs">
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden /> La automatización “Renovación de paquetes” enviaría un recordatorio a estas familias.
            </p>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}
