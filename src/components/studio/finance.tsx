"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GrowthSimulator } from "@/components/sim/growth-simulator";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { setSettings } from "@/lib/demo/engine";
import { dashboard, finance, monthLabel } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import { pieceEconomics, type PieceInput } from "@/lib/sim";
import { cn, compact, mxn, percent, usd } from "@/lib/utils";
import { Kpi, Panel, StudioLoading, StudioPage } from "./shell";

function Row({ label, value, strong, neg, note }: { label: string; value: number; strong?: boolean; neg?: boolean; note?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 py-2", strong ? "border-t border-charcoal font-medium" : "border-t border-line")}>
      <dt>
        {label}
        {note ? <span className="block text-xs font-normal text-ink-soft">{note}</span> : null}
      </dt>
      <dd className={cn("tabular", strong && "font-display text-2xl", neg && "text-ink-soft")}>{neg ? `−${usd(value)}` : usd(value)}</dd>
    </div>
  );
}

const CHANNEL_FEES = { web: 3.6, etsy: 9.5, instagram: 3.6, trade: 0 };

function PieceCalculator({ hourly, fixedMonthly }: { hourly: number; fixedMonthly: number }) {
  const [channel, setChannel] = useState<keyof typeof CHANNEL_FEES>("web");
  const [i, setI] = useState<PieceInput>({ priceUSD: 98, discountPct: 0, channelFeePct: 3.6, materialsUSD: 12, packagingUSD: 6, hours: 3, hourlyUSD: hourly, shippingSubsidyUSD: 0, fixedMonthlyUSD: fixedMonthly, piecesPerMonth: 30 });
  const r = pieceEconomics(i);
  const num = (k: keyof PieceInput, label: string, step = 1, hint?: string) => (
    <Field label={label} htmlFor={`pc-${k}`} hint={hint}>
      <Input id={`pc-${k}`} type="number" step={step} min={0} value={i[k]} onChange={(e) => setI({ ...i, [k]: Math.max(0, Number(e.target.value) || 0) })} />
    </Field>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Canal" htmlFor="pc-ch">
          <NativeSelect
            id="pc-ch"
            value={channel}
            onChange={(e) => {
              const ch = e.target.value as keyof typeof CHANNEL_FEES;
              setChannel(ch);
              setI({ ...i, channelFeePct: CHANNEL_FEES[ch], discountPct: ch === "trade" ? 45 : i.discountPct });
            }}
          >
            <option value="web">Tienda propia</option>
            <option value="etsy">Etsy</option>
            <option value="instagram">Instagram</option>
            <option value="trade">Mayoreo</option>
          </NativeSelect>
        </Field>
        {num("priceUSD", "Precio público (USD)")}
        {num("discountPct", "Descuento / mayoreo (%)")}
        {num("channelFeePct", "Comisión de canal (%)", 0.1)}
        {num("materialsUSD", "Materiales (USD)", 0.5)}
        {num("packagingUSD", "Empaque y marco (USD)", 0.5)}
        {num("hours", "Horas de elaboración", 0.5)}
        {num("hourlyUSD", "Costo por hora (USD)", 0.5)}
        {num("shippingSubsidyUSD", "Envío absorbido (USD)", 0.5)}
        {num("fixedMonthlyUSD", "Costos fijos / mes (USD)", 10)}
        {num("piecesPerMonth", "Piezas vendidas / mes", 1, "Para asignar costos fijos")}
      </div>
      <dl className="border border-line bg-ivory p-5 text-sm">
        <Row label="Precio neto" value={r.netPrice} />
        <Row label="Materiales + empaque" value={i.materialsUSD + i.packagingUSD} neg />
        <Row label="Mano de obra" value={r.labor} neg note={`${i.hours} h × ${usd(i.hourlyUSD)}`} />
        <Row label="Comisiones de canal" value={r.fees} neg />
        <Row label="Envío absorbido" value={i.shippingSubsidyUSD} neg />
        <Row label={`Contribución marginal · ${percent(r.contributionPct)}`} value={r.contribution} strong note="Precio neto − costos variables" />
        <Row label="Costos fijos asignados" value={r.fixedPerPiece} neg note={`${usd(i.fixedMonthlyUSD)} ÷ ${i.piecesPerMonth} piezas`} />
        <Row label={`Utilidad neta por obra · ${percent(r.netPct)}`} value={r.net} strong note="Contribución − fijos asignados" />
        <p className="mt-3 text-xs text-ink-soft">Precio mínimo para no perder: {usd(r.minPriceForZero)} (con este descuento y canal).</p>
      </dl>
    </div>
  );
}

export function FinanceAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  if (!state) return <StudioLoading />;
  const f = finance(state);
  const k = dashboard(state);
  const series = k.series.map((r) => ({ label: monthLabel(r.month as string), ventas: ["web", "instagram", "etsy", "trade", "manual", "consignment"].reduce((t, c) => t + Number(r[c] ?? 0), 0), contribucion: Number(r.contribution) }));

  return (
    <StudioPage title="Finanzas">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi label="Ventas (6 meses)" value={compact(f.sales)} hint="Netas de descuentos, incluye envíos" />
        <Kpi label="Contribución marginal" value={compact(f.contribution)} hint={percent(f.contributionPct)} />
        <Kpi label="Utilidad neta" value={compact(f.net)} hint={`${percent(f.netPct)} · tras ${f.months} meses de fijos`} tone={f.net >= 0 ? "up" : "down"} />
        <Kpi label="Cobrado" value={compact(f.collected)} hint="Pagos confirmados" />
        <Kpi label="Por cobrar" value={compact(f.receivables)} hint="Saldos y crédito B2B" />
      </div>

      <Tabs defaultValue="pnl" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="pnl">Estado de resultados</TabsTrigger>
          <TabsTrigger value="calc">Calculadora por obra</TabsTrigger>
          <TabsTrigger value="sim">Simulador de crecimiento</TabsTrigger>
          <TabsTrigger value="settings">Supuestos</TabsTrigger>
        </TabsList>

        <TabsContent value="pnl" className="mt-6">
          <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
            <Panel title="Estado de resultados simulado · 6 meses (USD)">
              <dl className="text-sm">
                <Row label="Ventas netas" value={f.sales} note={`Descuentos aplicados: ${usd(f.discounts)}`} />
                <Row label="Materiales" value={f.materials} neg />
                <Row label="Horas de trabajo" value={f.labor} neg note={`${f.hours} h registradas × ${usd(state.settings.hourlyRateUSD)}/h`} />
                <Row label="Comisiones Etsy y pasarelas" value={f.fees} neg />
                <Row label="Comisiones a distribuidores (consignación)" value={f.commissions} neg />
                <Row label="Envíos" value={f.shipping} neg />
                <Row label={`Contribución marginal · ${percent(f.contributionPct)}`} value={f.contribution} strong note="Lo que deja cada venta para cubrir fijos" />
                <Row label="Gastos fijos" value={f.fixed} neg note={`${usd(f.fixedMonthly)} / mes × ${f.months}`} />
                <Row label={`Utilidad neta · ${percent(f.netPct)}`} value={f.net} strong note="Contribución − gastos fijos" />
              </dl>
            </Panel>
            <div className="space-y-6">
              <Panel title="Ventas y contribución por mes">
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={series} margin={{ left: -8, right: 6 }}>
                      <CartesianGrid vertical={false} stroke="rgba(41,40,36,.08)" />
                      <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                      <YAxis tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v) => compact(Number(v))} />
                      <Tooltip contentStyle={{ background: "#FBFAF7", border: "1px solid rgba(41,40,36,.2)", borderRadius: 2, fontSize: 12 }} formatter={(v) => usd(Number(v))} />
                      <Legend iconSize={9} wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="ventas" name="Ventas" fill="#D9CDBB" maxBarSize={36} />
                      <Bar dataKey="contribucion" name="Contribución" fill="#23616A" maxBarSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
              <Panel title="Ingresos cobrados por moneda">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="eyebrow">USD</p>
                    <p className="mt-1 font-display text-3xl tabular">{usd(f.byCurrency.USD)}</p>
                  </div>
                  <div>
                    <p className="eyebrow">MXN</p>
                    <p className="mt-1 font-display text-3xl tabular">{mxn(f.byCurrency.MXN)}</p>
                    <p className="text-xs text-ink-soft">≈ {usd(f.byCurrencyUSD.MXN)} al tipo de cambio de cada pedido</p>
                  </div>
                </div>
              </Panel>
              <Panel title="Gastos fijos mensuales (USD)">
                <ul className="divide-y divide-line text-sm">
                  {state.expenses.map((e) => (
                    <li key={e.id} className="flex justify-between py-2">
                      <span>
                        {e.label}
                        <span className="block text-xs capitalize text-ink-soft">{e.category}</span>
                      </span>
                      <span className="tabular">{usd(e.monthlyUSD)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-ink-soft">La inversión tecnológica propuesta se modela en el simulador, no en estos gastos.</p>
              </Panel>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="calc" className="mt-6">
          <Panel title="Calculadora de costo y rentabilidad por obra">
            <PieceCalculator hourly={state.settings.hourlyRateUSD} fixedMonthly={f.fixedMonthly} />
          </Panel>
        </TabsContent>

        <TabsContent value="sim" className="mt-6">
          <Panel title="Simulador de crecimiento (MXN, hipotético)">
            <GrowthSimulator />
          </Panel>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Panel title="Supuestos financieros de la demo">
            <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
              <Field label="Tipo de cambio de referencia (MXN por USD)" htmlFor="s-fx" hint="Se congela en cada pedido.">
                <Input id="s-fx" type="number" step={0.1} min={1} defaultValue={state.settings.fxMXN} onBlur={(e) => Number(e.target.value) > 0 && run((s) => setSettings(s, { fxMXN: Number(e.target.value) }), { notify: true })} />
              </Field>
              <Field label="Costo por hora de taller (USD)" htmlFor="s-h">
                <Input id="s-h" type="number" step={0.5} min={0} defaultValue={state.settings.hourlyRateUSD} onBlur={(e) => Number(e.target.value) >= 0 && run((s) => setSettings(s, { hourlyRateUSD: Number(e.target.value) }), { notify: true })} />
              </Field>
              <Field label="Comisión Etsy estimada (%)" htmlFor="s-e">
                <Input id="s-e" type="number" step={0.1} min={0} defaultValue={state.settings.etsyFeePct * 100} onBlur={(e) => Number(e.target.value) >= 0 && run((s) => setSettings(s, { etsyFeePct: Number(e.target.value) / 100 }), { notify: true })} />
              </Field>
            </div>
            <p className="mt-4 text-xs text-ink-soft">Valores hipotéticos. Las comisiones reales de Etsy, pasarelas y paqueterías deben confirmarse con cada proveedor.</p>
          </Panel>
        </TabsContent>
      </Tabs>
    </StudioPage>
  );
}
