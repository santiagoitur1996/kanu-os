"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { AXIS, GRID } from "@/config/chart";
import { simulate, SIMULATOR_DEFAULTS, SIMULATOR_RANGES, type SimulatorInputs } from "@/config/commercial";
import { cn, compactMoney, money, percent } from "@/lib/utils";
import { Chapter } from "./section";

const FIELDS: { key: keyof SimulatorInputs; label: string; format: (v: number) => string }[] = [
  { key: "monthlySessions", label: "Sesiones mensuales actuales", format: (v) => `${v}` },
  { key: "avgTicket", label: "Ticket promedio por sesión", format: money },
  { key: "newSessions", label: "Nuevas sesiones al mes por la plataforma", format: (v) => `+${v}` },
  { key: "extrasRate", label: "Clientes que compran extras", format: (v) => percent(v) },
  { key: "extrasTicket", label: "Ticket promedio de extras", format: money },
  { key: "contributionMargin", label: "Margen de contribución", format: (v) => percent(v) },
  { key: "techCosts", label: "Costos tecnológicos mensuales", format: money },
  { key: "consultingFee", label: "Mensualidad de consultoría", format: money },
];

export function Simulator() {
  const [v, setV] = useState<SimulatorInputs>({ ...SIMULATOR_DEFAULTS });
  const r = simulate(v);
  const positive = r.monthlyProfit >= 0;
  return (
    <Chapter
      id="simulador"
      number={9}
      eyebrow="Simulador financiero"
      title={<>¿Cuándo se <em className="italic text-olive">paga sola</em>?</>}
      intro={
        <>
          Ajusta los supuestos para explorar escenarios. <strong className="font-semibold text-ink">Todos los valores son hipotéticos</strong> y no representan cifras reales de Stationary; sirven para conversar sobre metas.
        </>
      }
      wide
    >
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="space-y-6">
            {FIELDS.map((f) => {
              const range = SIMULATOR_RANGES[f.key];
              return (
                <div key={f.key}>
                  <div className="mb-2.5 flex items-baseline justify-between gap-4 text-sm">
                    <label id={`lbl-${f.key}`} className="text-ink-soft">{f.label}</label>
                    <span className="font-semibold tabular">{f.format(v[f.key])}</span>
                  </div>
                  <Slider
                    label={f.label}
                    aria-labelledby={`lbl-${f.key}`}
                    min={range.min}
                    max={range.max}
                    step={range.step}
                    value={[v[f.key]]}
                    onValueChange={([x]) => setV((p) => ({ ...p, [f.key]: x ?? p[f.key] }))}
                  />
                </div>
              );
            })}
          </div>
          <Button variant="ghost" size="sm" className="mt-6" onClick={() => setV({ ...SIMULATOR_DEFAULTS })}>
            <RotateCcw /> Restablecer supuestos
          </Button>
        </div>

        <div className="lg:col-span-7">
          <dl className="grid grid-cols-2 border-t border-l border-line">
            {[
              ["Ingresos incrementales / mes", money(r.incrementalRevenue), `${money(r.sessionRevenue)} sesiones · ${money(r.extrasRevenue)} extras`],
              ["Margen de contribución / mes", money(r.contribution), `Con ${percent(v.contributionMargin)} de margen`],
              ["Beneficio estimado / mes", money(r.monthlyProfit), `Después de ${money(r.investment)} de inversión mensual`],
              ["ROI mensual", percent(r.roi), `Punto de equilibrio: ${r.breakEvenSessions.toFixed(1)} sesiones nuevas`],
            ].map(([k, val, sub], i) => (
              <div key={k} className="border-b border-r border-line p-5">
                <dt className="eyebrow">{k}</dt>
                <dd className={cn("mt-3 font-display text-4xl tabular md:text-5xl", i === 2 && !positive && "text-danger")}>{val}</dd>
                <dd className="mt-2 text-xs text-ink-soft">{sub}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold">Beneficio acumulado, 12 meses</p>
              <p className="text-xs text-ink-soft">Incluye adopción gradual en los primeros 4 meses</p>
            </div>
            <div className="mt-4 h-64" role="img" aria-label="Gráfica de beneficio acumulado por mes">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={r.cumulative} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                  <XAxis dataKey="month" tickFormatter={(m) => `M${m}`} tick={{ fill: AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={compactMoney} tick={{ fill: AXIS, fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
                  <ReferenceLine y={0} stroke={GRID} strokeWidth={1.5} />
                  <Tooltip cursor={{ fill: "rgba(37,37,34,0.04)" }} content={<ChartTooltip format={money} labelFormat={(l) => `Mes ${l}`} />} />
                  <Bar dataKey="cumulative" name="Acumulado" radius={[3, 3, 3, 3]} maxBarSize={28}>
                    {r.cumulative.map((m) => (
                      <Cell key={m.month} fill={m.cumulative >= 0 ? "#4F7A1F" : "#A89885"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex gap-5 text-xs text-ink-soft">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-[#A89885]" /> Inversión aún no recuperada</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-[#4F7A1F]" /> Beneficio acumulado positivo</span>
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
