"use client";

import { Clock, Info, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { commercial } from "@/config/commercial";
import { cn, compactMoney, money, percent } from "@/lib/utils";
import { Section } from "./section";

type Inputs = { [K in keyof typeof commercial.roiDefaults]: number } & { startMonth: number };
const defaults: Inputs = { ...commercial.roiDefaults, startMonth: 4 };

type Key = keyof Inputs;
const fields: { key: Key; label: string; min: number; max: number; step: number; fmt: (v: number) => string; help?: string }[] = [
  { key: "activeStudents", label: "Alumnos activos", min: 20, max: 400, step: 5, fmt: (v) => `${v}` , help: "Base actual de referencia." },
  { key: "avgTicket", label: "Ticket promedio mensual", min: 500, max: 6000, step: 50, fmt: money },
  { key: "newStudents", label: "Nuevos alumnos al mes", min: 0, max: 30, step: 1, fmt: (v) => `+${v}`, help: "Atribuibles a mejor conversión." },
  { key: "retainedStudents", label: "Alumnos retenidos al mes", min: 0, max: 30, step: 1, fmt: (v) => `+${v}`, help: "Que antes se habrían ido." },
  { key: "contributionMargin", label: "Margen de contribución", min: 0.1, max: 0.9, step: 0.01, fmt: (v) => percent(v) },
  { key: "currentPlatformCost", label: "Costo de plataforma actual", min: 0, max: 15000, step: 100, fmt: money, help: "Mensual, que dejaría de pagarse." },
  { key: "newInfraCost", label: "Infraestructura nueva estimada", min: 0, max: 10000, step: 100, fmt: money, help: "Mensual, pagada por Kanu." },
  { key: "adminHoursSaved", label: "Ahorro administrativo", min: 0, max: 160, step: 2, fmt: (v) => `${v} h/mes` },
  { key: "investment", label: "Inversión tecnológica", min: 0, max: 400000, step: 1000, fmt: money, help: "Total del proyecto, más IVA." },
];

export function calcRoi(i: Inputs) {
  const extraStudents = i.newStudents + i.retainedStudents;
  const monthlyRevenue = extraStudents * i.avgTicket;
  const monthlyContribution = monthlyRevenue * i.contributionMargin;
  const monthlySavings = i.currentPlatformCost - i.newInfraCost;
  const monthlyBenefit = monthlyContribution + monthlySavings;
  const benefitMonths = Math.max(0, i.horizonMonths - i.startMonth + 1);
  const totalRevenue = monthlyRevenue * benefitMonths;
  const totalContribution = monthlyContribution * benefitMonths;
  const totalSavings = monthlySavings * benefitMonths;
  const net = totalContribution + totalSavings - i.investment;
  const roi = i.investment > 0 ? net / i.investment : 0;
  const projectMonths = commercial.investment.months;
  const monthlyInvestment = i.investment / projectMonths;
  const series: { mes: string; acumulado: number }[] = [];
  let cum = 0;
  let payback: number | null = null;
  for (let m = 1; m <= i.horizonMonths; m++) {
    if (m <= projectMonths) cum -= monthlyInvestment;
    if (m >= i.startMonth) cum += monthlyBenefit;
    series.push({ mes: `M${m}`, acumulado: Math.round(cum) });
    if (payback === null && m >= projectMonths && cum >= 0) payback = m;
  }
  const hours = i.adminHoursSaved * benefitMonths;
  return {
    extraStudents,
    growth: i.activeStudents ? extraStudents / i.activeStudents : 0,
    monthlyRevenue,
    totalRevenue,
    totalContribution,
    totalSavings,
    net,
    roi,
    series,
    payback,
    hours,
    hoursValue: hours * i.hourValue,
    benefitMonths,
  };
}

export function RoiSection() {
  const [inputs, setInputs] = useState<Inputs>(defaults);
  const r = useMemo(() => calcRoi(inputs), [inputs]);
  const set = (k: Key, v: number) => setInputs((s) => ({ ...s, [k]: v }));

  return (
    <Section
      id="roi"
      index="08"
      eyebrow="Simulador de retorno"
      title={<>Modela el impacto con tus propios números.</>}
      lead={<p>Simulación ilustrativa, no una promesa de resultados. Los valores iniciales son supuestos para conversar; ajústalos a la realidad de Kanu.</p>}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-line bg-paper p-6 md:p-8 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Supuestos</h3>
            <Button variant="ghost" size="sm" onClick={() => setInputs(defaults)}>
              <RotateCcw /> Valores iniciales
            </Button>
          </div>
          <div className="mt-6 space-y-6">
            {fields.map((f) => (
              <div key={f.key}>
                <div className="mb-2.5 flex items-baseline justify-between gap-3">
                  <label htmlFor={`roi-${f.key}`} className="text-sm font-medium">
                    {f.label}
                    {f.help ? <span className="block text-xs font-normal text-ink-soft">{f.help}</span> : null}
                  </label>
                  <span className="shrink-0 font-semibold tabular">{f.fmt(inputs[f.key])}</span>
                </div>
                <Slider
                  id={`roi-${f.key}`}
                  label={f.label}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={[inputs[f.key]]}
                  onValueChange={(v) => set(f.key, v[0] ?? f.min)}
                />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4 border-t border-line pt-6">
              <div>
                <label htmlFor="roi-start" className="mb-1.5 block text-sm font-medium">Beneficios desde</label>
                <NativeSelect id="roi-start" value={inputs.startMonth} onChange={(e) => set("startMonth", Number(e.target.value))}>
                  {[1, 3, 4, 6].map((m) => (
                    <option key={m} value={m}>Mes {m}</option>
                  ))}
                </NativeSelect>
              </div>
              <div>
                <label htmlFor="roi-horizon" className="mb-1.5 block text-sm font-medium">Horizonte</label>
                <NativeSelect id="roi-horizon" value={inputs.horizonMonths} onChange={(e) => set("horizonMonths", Number(e.target.value))}>
                  {[12, 18, 24].map((m) => (
                    <option key={m} value={m}>{m} meses</option>
                  ))}
                </NativeSelect>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className={cn("rounded-2xl p-7 md:p-9", r.net >= 0 ? "bg-forest text-cream" : "bg-clay-soft text-ink")} aria-live="polite">
            <p className={cn("text-[0.7rem] font-bold uppercase tracking-[0.16em]", r.net >= 0 ? "text-cream/70" : "text-ink-soft")}>
              Beneficio neto a {inputs.horizonMonths} meses
            </p>
            <p className="mt-2 font-display text-[3rem] leading-none tabular md:text-[4rem]">{money(r.net)}</p>
            <div className={cn("mt-6 grid grid-cols-2 gap-5 border-t pt-5 sm:grid-cols-3", r.net >= 0 ? "border-cream/15" : "border-ink/10")}>
              <Metric label="ROI" value={percent(r.roi)} />
              <Metric label="Recuperación" value={r.payback ? `Mes ${r.payback}` : "Fuera del horizonte"} />
              <Metric label="Alumnos adicionales" value={`+${r.extraStudents}/mes · ${percent(r.growth)}`} />
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-6">
            <div className="flex items-baseline justify-between">
              <h3 className="font-semibold">Flujo acumulado</h3>
              <p className="text-xs text-ink-soft">Inversión repartida en {commercial.investment.months} meses</p>
            </div>
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={r.series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="roiFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--kanu-forest)" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="var(--kanu-forest)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--kanu-line)" />
                  <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--kanu-ink-soft)" }} interval="preserveStartEnd" />
                  <YAxis tickLine={false} axisLine={false} width={56} tick={{ fontSize: 11, fill: "var(--kanu-ink-soft)" }} tickFormatter={(v: number) => compactMoney(v)} />
                  <ReferenceLine y={0} stroke="var(--kanu-ink)" strokeOpacity={0.35} />
                  <Tooltip cursor={{ stroke: "var(--kanu-forest)", strokeOpacity: 0.3 }} content={(p) => <ChartTooltip {...p} format={money} labelFormat={(l) => `Mes ${l.slice(1)}`} />} />
                  <Area type="monotone" dataKey="acumulado" name="Acumulado" stroke="var(--kanu-forest)" strokeWidth={2} fill="url(#roiFill)" activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--kanu-paper)" }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            <Row label="Ingresos adicionales" value={money(r.totalRevenue)} hint={`${money(r.monthlyRevenue)} al mes durante ${r.benefitMonths} meses`} />
            <Row label="Contribución marginal" value={money(r.totalContribution)} hint={`Ingresos × ${percent(inputs.contributionMargin)} de margen`} />
            <Row label="Ahorro monetario real" value={money(r.totalSavings)} hint="Plataforma actual menos infraestructura nueva" />
            <Row label="Inversión tecnológica" value={`− ${money(inputs.investment)}`} hint="Más IVA" />
          </dl>

          <div className="flex gap-4 rounded-2xl bg-sand-soft p-6">
            <Clock className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />
            <div>
              <p className="font-semibold">
                {r.hours.toLocaleString("es-MX")} horas administrativas recuperadas
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Tiempo que el equipo puede dedicar a las familias. No se suma al beneficio neto porque no es dinero que deje de pagarse; como referencia, equivale a {money(r.hoursValue)} a {money(inputs.hourValue)} por hora.
              </p>
            </div>
          </div>

          <p className="flex gap-2 text-xs leading-relaxed text-ink-soft">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            No incluye IVA, comisiones bancarias ni cambios de precio. Los alumnos adicionales se suponen constantes desde el mes indicado.
          </p>
        </div>
      </div>
    </Section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs opacity-75">{label}</p>
      <p className="mt-1 font-semibold tabular">{value}</p>
    </div>
  );
}

function Row({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="bg-paper p-5">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="mt-1 font-display text-2xl tabular">{value}</dd>
      <dd className="mt-1 text-xs text-ink-soft">{hint}</dd>
    </div>
  );
}
