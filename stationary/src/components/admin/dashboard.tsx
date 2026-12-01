"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { Badge } from "@/components/ui/badge";
import { AXIS, GRID, SERIES, SINGLE } from "@/config/chart";
import { fmt, parseLocal, relativeTime } from "@/lib/dates";
import { bookingBalance } from "@/lib/demo/engine";
import { bookingLabel, clientName, kpis, profitabilityByService, revenueSeries, spaceName, stageLabel, staffName, upcomingBookings } from "@/lib/demo/selectors";
import { useNow } from "@/lib/use-now";
import { compactMoney, money, percent } from "@/lib/utils";
import { PageHeader, Panel, Stat, useAdmin } from "./shell";

export function Dashboard() {
  const s = useAdmin();
  const now = useNow();
  const k = kpis(s, now);
  const series = revenueSeries(s, now);
  const prof = profitabilityByService(s, now);
  const upcoming = upcomingBookings(s, now, 7);
  const delta = k.revenuePrev ? (k.revenue - k.revenuePrev) / k.revenuePrev : 0;
  const recent = [...s.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const toDeliver = s.projects.filter((p) => !p.cancelled && p.stage !== "delivered" && p.stage !== "booked").sort((a, b) => a.dueAt.localeCompare(b.dueAt)).slice(0, 6);

  return (
    <div>
      <PageHeader title="Resumen del estudio" description="Resumen del estudio en tiempo real. Todo lo que ocurre en el portal y las galerías se refleja aquí al instante." />

      <div className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        <Stat label="Ingresos · 30 días" value={money(k.revenue)} sub={<span className={delta >= 0 ? "text-olive" : "text-danger"}>{delta >= 0 ? "▲" : "▼"} {percent(Math.abs(delta))} vs. 30 días previos</span>} />
        <Stat label="Reservaciones · 30 días" value={String(k.bookedThisMonth)} sub={`${k.upcoming} sesiones próximas confirmadas`} />
        <Stat label="Anticipos · 30 días" value={money(k.deposits)} sub="Anticipos y pagos totales" />
        <Stat label="Saldos pendientes" value={money(k.outstanding)} tone="danger" sub="Sesiones + fotografías adicionales" />
        <Stat label="Nuevos clientes · 30 días" value={String(k.newClients)} />
        <Stat label="Galerías por entregar" value={String(k.toDeliver)} sub="Proyectos entre sesión y entrega" />
        <Stat label="Ticket promedio" value={money(k.avgTicket)} sub="Sesión + extras, últimos 90 días" />
        <Stat label="Sesiones próximas · 30 días" value={String(k.sessionsThisMonth)} sub="Por fecha de sesión" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Ventas por mes" className="xl:col-span-2" action={<Link href="/admin/finanzas" className="text-xs text-ink-soft hover:text-ink">Finanzas →</Link>}>
          <div className="h-72" role="img" aria-label="Ventas mensuales por origen: sesiones, fotografías adicionales y productos">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={compactMoney} tick={{ fill: AXIS, fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip cursor={{ fill: "rgba(37,37,34,0.04)" }} content={<ChartTooltip format={money} />} />
                <Bar dataKey="sesiones" name="Sesiones" stackId="a" fill={SERIES.sesiones} stroke="#FCFBF8" strokeWidth={2} maxBarSize={44} />
                <Bar dataKey="extras" name="Fotos adicionales" stackId="a" fill={SERIES.extras} stroke="#FCFBF8" strokeWidth={2} maxBarSize={44} />
                <Bar dataKey="productos" name="Álbumes e impresiones" stackId="a" fill={SERIES.productos} stroke="#FCFBF8" strokeWidth={2} radius={[3, 3, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-5 text-xs text-ink-soft">
            {[["Sesiones", SERIES.sesiones], ["Fotos adicionales", SERIES.extras], ["Álbumes e impresiones", SERIES.productos]].map(([l, c]) => (
              <span key={l} className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px]" style={{ background: c }} />{l}</span>
            ))}
          </div>
        </Panel>

        <Panel title="Ingresos por tipo de sesión" action={<span className="text-[0.68rem] text-ink-soft">6 meses</span>}>
          <div className="h-72" role="img" aria-label="Ingresos por tipo de sesión">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prof} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={110} tick={{ fill: AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "rgba(37,37,34,0.04)" }} content={<ChartTooltip format={money} />} />
                <Bar dataKey="revenue" name="Ingresos" fill={SINGLE} radius={[0, 3, 3, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Próximas sesiones" className="xl:col-span-2" action={<Link href="/admin/agenda" className="text-xs text-ink-soft hover:text-ink">Agenda →</Link>}>
          <ul className="-my-2 divide-y divide-line">
            {upcoming.map((b) => {
              const bal = bookingBalance(s, b);
              return (
                <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm">
                  <span className="w-28 shrink-0 tabular text-ink-soft">{fmt.short(b.start)} · {fmt.time(b.start)}</span>
                  <span className="min-w-40 flex-1"><span className="font-semibold">{clientName(s, b.clientId)}</span> <span className="text-ink-soft">· {bookingLabel(s, b)}</span></span>
                  <span className="hidden text-xs text-ink-soft md:inline">{spaceName(s, b.spaceId)} · {staffName(s, b.photographerId)}</span>
                  {b.source === "portal" ? <Badge tone="olive">Portal</Badge> : null}
                  {!b.contractSignedAt ? <Badge tone="taupe">Contrato pendiente</Badge> : null}
                  <span className={bal ? "w-24 text-right tabular text-danger" : "w-24 text-right tabular text-ink-soft"}>{bal ? money(bal) : "Liquidada"}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Entregas en curso" action={<Link href="/admin/proyectos" className="text-xs text-ink-soft hover:text-ink">Proyectos →</Link>}>
          <ul className="-my-2 divide-y divide-line">
            {toDeliver.map((p) => (
              <li key={p.id} className="py-3 text-sm">
                <p className="font-semibold">{p.title}</p>
                <p className="text-xs text-ink-soft">{stageLabel(p.stage)} · entrega {fmt.short(p.dueAt)}{parseLocal(p.dueAt) < now ? " · vencida" : ""}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Últimas reservaciones" className="mt-6">
        <ul className="-my-2 divide-y divide-line">
          {recent.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm">
              <span className="w-32 text-xs text-ink-soft">{relativeTime(b.createdAt, now)}</span>
              <span className="flex-1"><span className="font-semibold">{clientName(s, b.clientId)}</span> · {bookingLabel(s, b)} · {fmt.short(b.start)}</span>
              <Badge tone={b.status === "cancelled" ? "danger" : b.status === "completed" ? "sand" : "success"}>{b.status === "cancelled" ? "Cancelada" : b.status === "completed" ? "Realizada" : "Confirmada"}</Badge>
              <Link href={`/admin/clientes#${b.clientId}`} className="text-xs text-ink-soft hover:text-ink" aria-label="Ver expediente"><ArrowUpRight className="size-4" /></Link>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
