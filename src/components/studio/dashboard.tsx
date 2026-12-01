"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { balanceUSD, CHANNEL_LABEL, dashboard, jobLate, monthLabel, orderStage, STAGE_LABEL } from "@/lib/demo/selectors";
import { useDemo } from "@/lib/demo/store";
import { compact, formatDate, percent, usd } from "@/lib/utils";
import { CHART_COLORS, Kpi, Panel, SERIES, StudioLoading, StudioPage } from "./shell";

const tooltipStyle = { background: "#FBFAF7", border: "1px solid rgba(41,40,36,.2)", borderRadius: 2, fontSize: 12 };

export function Dashboard() {
  const state = useDemo();
  if (!state) return <StudioLoading />;
  const k = dashboard(state);
  const delta = k.salesLastMonth ? (k.salesThisMonth - k.salesLastMonth) / k.salesLastMonth : 0;
  const series = k.series.map((r) => ({ ...r, label: monthLabel(r.month as string) }));
  const customer = (id: string) => state.customers.find((c) => c.id === id);

  return (
    <StudioPage
      title="Buenos días, estudio."
      actions={
        <>
          <Button variant="outline" asChild>
            <Link href="/studio/orders">Nuevo pedido manual</Link>
          </Button>
          <Button asChild>
            <Link href="/studio/production">Abrir producción</Link>
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <Kpi label="Ventas · 30 días" value={compact(k.salesThisMonth)} hint={`${delta >= 0 ? "+" : ""}${percent(delta)} vs. 30 días previos`} tone={delta >= 0 ? "up" : "down"} />
        <Kpi label="Pedidos (6 meses)" value={String(k.orderCount)} hint={`${k.ordersThisMonth} en 30 días`} />
        <Kpi label="Ticket promedio" value={usd(k.avgTicket)} hint="USD, incluye envío" />
        <Kpi label="Piezas en producción" value={String(k.piecesInProduction)} hint={`${k.awaitingApproval} esperan aprobación`} />
        <Kpi label="Margen de contribución" value={percent(k.contributionMargin)} hint="Ventas − costos variables" />
        <Kpi label="Por cobrar" value={compact(k.receivablesUSD)} hint="Saldos, transferencias y crédito B2B" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Ventas por canal · últimos 6 meses (USD)">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ left: -10, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke="rgba(41,40,36,.08)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v) => compact(Number(v))} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [usd(Number(v)), CHANNEL_LABEL[n as keyof typeof CHANNEL_LABEL] ?? n]} cursor={{ fill: "rgba(41,40,36,.04)" }} />
                <Legend formatter={(v) => CHANNEL_LABEL[v as keyof typeof CHANNEL_LABEL] ?? v} iconType="square" iconSize={9} wrapperStyle={{ fontSize: 12 }} />
                {(["etsy", "instagram", "web", "trade", "consignment", "manual"] as const).map((ch) => (
                  <Bar key={ch} dataKey={ch} stackId="a" fill={CHART_COLORS[ch]} maxBarSize={46} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Ventas por colección">
          <div className="grid grid-cols-[150px_1fr] items-center gap-4">
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={k.byCollection} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} stroke="#F7F5F0" strokeWidth={2}>
                    {k.byCollection.map((c, i) => (
                      <Cell key={c.id} fill={SERIES[i % SERIES.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => usd(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2 text-sm">
              {k.byCollection.map((c, i) => (
                <li key={c.id} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5" style={{ background: SERIES[i % SERIES.length] }} />
                    {c.name}
                  </span>
                  <span className="tabular text-ink-soft">{usd(c.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Ventas por país">
          <ul className="space-y-3">
            {k.byCountry.map((c) => (
              <li key={c.code}>
                <div className="flex justify-between text-sm">
                  <span>{c.name}</span>
                  <span className="tabular text-ink-soft">{usd(c.value)}</span>
                </div>
                <div className="mt-1 h-1 bg-charcoal/10">
                  <div className="h-full bg-petrol" style={{ width: `${(c.value / Math.max(1, k.byCountry[0]!.value)) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Ventas por canal (acumulado)">
          <ul className="space-y-3">
            {k.byChannel.map((c) => (
              <li key={c.id}>
                <div className="flex justify-between text-sm">
                  <span>{c.name}</span>
                  <span className="tabular text-ink-soft">
                    {usd(c.value)} · {percent(c.value / Math.max(1, k.totalSales))}
                  </span>
                </div>
                <div className="mt-1 h-1 bg-charcoal/10">
                  <div className="h-full" style={{ width: `${(c.value / Math.max(1, k.byChannel[0]!.value)) * 100}%`, background: CHART_COLORS[c.id] }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title={`Pedidos pendientes · ${k.pending.length}`} aside={<Link href="/studio/orders" className="text-xs underline underline-offset-4">Ver todos</Link>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                  <th className="py-2 font-medium">Pedido</th>
                  <th className="py-2 font-medium">Cliente</th>
                  <th className="py-2 font-medium">Canal</th>
                  <th className="py-2 font-medium">Etapa</th>
                  <th className="py-2 text-right font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {k.pending.slice(0, 9).map((o) => {
                  const st = orderStage(state, o);
                  const late = state.jobs.some((j) => j.orderId === o.id && jobLate(j));
                  const due = balanceUSD(state, o);
                  return (
                    <tr key={o.id} className="border-b border-line">
                      <td className="py-2.5">
                        <Link href={`/studio/orders?o=${o.id}`} className="font-medium hover:underline">
                          {o.number}
                        </Link>
                      </td>
                      <td className="py-2.5">{customer(o.customerId)?.company ?? customer(o.customerId)?.name}</td>
                      <td className="py-2.5 text-ink-soft">{CHANNEL_LABEL[o.channel]}</td>
                      <td className="py-2.5">
                        <span className="flex items-center gap-2">
                          {STAGE_LABEL[st].es}
                          {o.approval === "awaiting_customer" ? <Badge tone="clay">Espera cliente</Badge> : null}
                          {late ? <Badge tone="danger">Atrasado</Badge> : null}
                        </span>
                      </td>
                      <td className="py-2.5 text-right tabular">{due > 0 ? usd(due) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Actividad reciente">
          <ul className="max-h-[420px] space-y-3 overflow-y-auto pr-1 text-sm">
            {state.activity.slice(0, 18).map((a) => (
              <li key={a.id} className="flex gap-3">
                <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${a.actor === "customer" ? "bg-clay" : a.actor === "trade" ? "bg-navy" : a.actor === "studio" ? "bg-petrol" : "bg-olive"}`} />
                <div>
                  <p>{a.text}</p>
                  <p className="text-xs text-ink-soft">{formatDate(a.at, "es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </StudioPage>
  );
}
