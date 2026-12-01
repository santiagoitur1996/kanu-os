"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AXIS, GRID, SERIES } from "@/config/chart";
import { fmt, parseLocal, toLocalDateTime } from "@/lib/dates";
import { addExpense } from "@/lib/demo/engine";
import { clientName, profitabilityByService, revenueSeries } from "@/lib/demo/selectors";
import { useAction } from "@/lib/demo/store";
import type { Expense, PaymentKind } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn, compactMoney, money, percent } from "@/lib/utils";
import { PageHeader, Panel, Stat, useAdmin } from "./shell";

const KIND: Record<PaymentKind, string> = { deposit: "Anticipo", balance: "Liquidación", full: "Pago total", extras: "Fotos adicionales", products: "Álbumes e impresiones", refund: "Reembolso" };
const CATS: Expense["category"][] = ["Producción", "Asistentes", "Impresión", "Software", "Renta", "Marketing"];

export function Finance() {
  const s = useAdmin();
  const run = useAction();
  const now = useNow();
  const [filter, setFilter] = useState<"all" | PaymentKind | "declined">("all");
  const [addOpen, setAddOpen] = useState(false);
  const [exp, setExp] = useState({ category: "Producción" as Expense["category"], description: "", amount: 0 });
  const mStart = now.getTime() - 30 * 864e5;
  const month = s.payments.filter((p) => p.status === "paid" && parseLocal(p.at).getTime() >= mStart);
  const sum = (k: PaymentKind[]) => month.filter((p) => k.includes(p.kind)).reduce((a, p) => a + p.amount, 0);
  const expenses = s.expenses.filter((e) => parseLocal(e.at).getTime() >= mStart).reduce((a, e) => a + e.amount, 0);
  const net = month.reduce((a, p) => a + p.amount, 0);
  const series = revenueSeries(s, now);
  const prof = profitabilityByService(s, now);
  const payments = s.payments
    .filter((p) => (filter === "all" ? true : filter === "declined" ? p.status === "declined" : p.kind === filter && p.status === "paid"))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 60);

  return (
    <div>
      <PageHeader title="Finanzas" description="Anticipos, liquidaciones, ventas adicionales, reembolsos simulados, gastos y rentabilidad por tipo de sesión." actions={<Button onClick={() => setAddOpen(true)}><Plus /> Registrar gasto</Button>} />
      <div className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4 xl:grid-cols-7">
        <Stat label="Anticipos (30 días)" value={money(sum(["deposit", "full"]))} />
        <Stat label="Liquidaciones (30 días)" value={money(sum(["balance"]))} />
        <Stat label="Ventas adicionales (30 días)" value={money(sum(["extras", "products"]))} />
        <Stat label="Reembolsos" value={money(-sum(["refund"]))} />
        <Stat label="Ingresos netos" value={money(net)} />
        <Stat label="Gastos (30 días)" value={money(expenses)} />
        <Stat label="Utilidad operativa" value={money(net - expenses)} tone={net - expenses >= 0 ? "olive" : "danger"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <Panel title="Ingresos por origen (6 meses)" className="xl:col-span-3">
          <div className="h-64" role="img" aria-label="Ingresos mensuales por origen">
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
            {[["Sesiones", SERIES.sesiones], ["Fotos adicionales", SERIES.extras], ["Álbumes e impresiones", SERIES.productos]].map(([l, c]) => <span key={l} className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px]" style={{ background: c }} />{l}</span>)}
          </div>
          <table className="mt-5 w-full text-right text-xs tabular">
            <thead className="text-ink-soft"><tr><th className="py-1 text-left font-medium">Mes</th><th className="font-medium">Ingresos</th><th className="font-medium">Reembolsos</th><th className="font-medium">Gastos</th><th className="font-medium">Resultado</th></tr></thead>
            <tbody className="divide-y divide-line">
              {series.map((r) => {
                const inc = r.sesiones + r.extras + r.productos;
                return <tr key={r.key}><td className="py-1.5 text-left">{r.label}</td><td>{money(inc)}</td><td>{money(r.reembolsos)}</td><td>{money(r.gastos)}</td><td className={inc - r.reembolsos - r.gastos >= 0 ? "" : "text-danger"}>{money(inc - r.reembolsos - r.gastos)}</td></tr>;
              })}
            </tbody>
          </table>
        </Panel>
        <Panel title="Rentabilidad por tipo de sesión" className="xl:col-span-2">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-ink-soft"><tr><th className="pb-2 font-medium">Servicio</th><th className="pb-2 text-right font-medium">Sesiones</th><th className="pb-2 text-right font-medium">Ingresos</th><th className="pb-2 text-right font-medium">Margen</th></tr></thead>
            <tbody className="divide-y divide-line">
              {prof.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5">{r.name}<span className="block text-[0.68rem] text-ink-soft">Costo directo {money(r.cost)} · extras {money(r.extras)}</span></td>
                  <td className="text-right tabular">{r.sessions}</td>
                  <td className="text-right tabular">{money(r.revenue)}</td>
                  <td className="text-right tabular">{percent(r.marginPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[0.68rem] text-ink-soft">Ingresos cobrados de sesiones de los últimos 6 meses más extras, menos el costo directo configurado en el catálogo.</p>
        </Panel>
      </div>

      <Panel title="Movimientos" className="mt-6" action={
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="deposit">Anticipos</TabsTrigger>
            <TabsTrigger value="balance">Liquidaciones</TabsTrigger>
            <TabsTrigger value="extras">Adicionales</TabsTrigger>
            <TabsTrigger value="products">Productos</TabsTrigger>
            <TabsTrigger value="refund">Reembolsos</TabsTrigger>
            <TabsTrigger value="declined">Rechazados</TabsTrigger>
          </TabsList>
        </Tabs>
      }>
        <div className="-mx-5 -my-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ivory text-left text-xs text-ink-soft"><tr><th className="px-5 py-2 font-medium">Fecha</th><th className="font-medium">Cliente</th><th className="font-medium">Concepto</th><th className="font-medium">Tipo</th><th className="font-medium">Método</th><th className="px-5 text-right font-medium">Importe</th></tr></thead>
            <tbody className="divide-y divide-line">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-2.5 tabular text-ink-soft">{fmt.date(p.at)}</td>
                  <td>{clientName(s, p.clientId)}</td>
                  <td className="max-w-64 truncate text-ink-soft">{p.note}</td>
                  <td>{p.status === "declined" ? <Badge tone="danger">Rechazado</Badge> : <Badge tone={p.kind === "refund" ? "taupe" : p.kind === "extras" || p.kind === "products" ? "olive" : "neutral"}>{KIND[p.kind]}</Badge>}</td>
                  <td className="text-xs text-ink-soft">{p.method}</td>
                  <td className={cn("px-5 text-right tabular", p.status === "declined" && "text-danger line-through", p.amount < 0 && "text-danger")}>{money(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Gastos recientes" className="mt-6">
        <ul className="-my-2 divide-y divide-line">
          {[...s.expenses].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10).map((e) => (
            <li key={e.id} className="flex items-center gap-4 py-2.5 text-sm">
              <span className="w-28 tabular text-ink-soft">{fmt.date(e.at)}</span>
              <Badge tone="neutral">{e.category}</Badge>
              <span className="flex-1">{e.description}</span>
              <span className="tabular">{money(e.amount)}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent title="Registrar gasto">
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!exp.amount) return; run((st) => addExpense(st, { ...exp, at: toLocalDateTime(new Date()) }), { notify: true }); setAddOpen(false); setExp({ category: "Producción", description: "", amount: 0 }); }}>
            <Field label="Categoría" htmlFor="x-cat"><NativeSelect id="x-cat" value={exp.category} onChange={(e) => setExp({ ...exp, category: e.target.value as Expense["category"] })}>{CATS.map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
            <Field label="Descripción" htmlFor="x-desc"><Input id="x-desc" value={exp.description} onChange={(e) => setExp({ ...exp, description: e.target.value })} /></Field>
            <Field label="Importe (MXN)" htmlFor="x-amt"><Input id="x-amt" type="number" min={0} value={exp.amount || ""} onChange={(e) => setExp({ ...exp, amount: Number(e.target.value) || 0 })} /></Field>
            <Button type="submit" className="w-full">Guardar</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
