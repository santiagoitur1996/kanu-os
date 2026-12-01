"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { PLANS, simulate, SIM_DEFAULTS, type SimInput } from "@/lib/sim";
import { cn, compact, mxn, percent } from "@/lib/utils";

function Lever({ label, value, display, min, max, step, onChange, hint }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="tabular">{display}</span>
      </div>
      <Slider label={label} min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v ?? value)} />
      {hint ? <p className="mt-1 text-[0.68rem] text-ink-soft">{hint}</p> : null}
    </div>
  );
}

function Out({ label, value, hint, strong }: { label: string; value: string; hint?: string; strong?: boolean }) {
  return (
    <div className={cn("border-t border-line pt-3", strong && "border-charcoal")}>
      <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{label}</p>
      <p className={cn("mt-1 font-display leading-none tabular", strong ? "text-4xl" : "text-2xl")}>{value}</p>
      {hint ? <p className="mt-1 text-[0.7rem] text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function GrowthSimulator({ compactLayout }: { compactLayout?: boolean }) {
  const [i, setI] = useState<SimInput>(SIM_DEFAULTS);
  const set = (patch: Partial<SimInput>) => setI((cur) => ({ ...cur, ...patch }));
  const r = simulate(i);
  const tip = { background: "#FBFAF7", border: "1px solid rgba(41,40,36,.2)", borderRadius: 2, fontSize: 12 };

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(320px,0.8fr)_1.2fr]">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Palancas del escenario</p>
          <Button variant="ghost" size="sm" onClick={() => setI(SIM_DEFAULTS)}>
            <RotateCcw /> Restablecer
          </Button>
        </div>
        <div className={cn("grid gap-6", !compactLayout && "sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2")}>
          <Lever label="Ventas directas mensuales" value={i.directPieces} display={`${i.directPieces} piezas`} min={4} max={80} step={1} onChange={(v) => set({ directPieces: v })} />
          <Lever label="Ticket promedio" value={i.ticketMXN} display={mxn(i.ticketMXN)} min={1200} max={6000} step={50} onChange={(v) => set({ ticketMXN: v })} hint={`≈ ${Math.round(i.ticketMXN / 18.5)} USD`} />
          <Lever label="Distribuidores activos" value={i.distributors} display={String(i.distributors)} min={0} max={25} step={1} onChange={(v) => set({ distributors: v })} />
          <Lever label="Piezas por distribuidor / mes" value={i.piecesPerDistributor} display={String(i.piecesPerDistributor)} min={0} max={20} step={1} onChange={(v) => set({ piecesPerDistributor: v })} />
          <Lever label="Precio mayorista" value={i.wholesalePct} display={`${i.wholesalePct}% del público`} min={40} max={75} step={1} onChange={(v) => set({ wholesalePct: v })} />
          <Lever label="Costo de materiales por pieza" value={i.materialMXN} display={mxn(i.materialMXN)} min={80} max={1200} step={10} onChange={(v) => set({ materialMXN: v })} />
          <Lever label="Horas de elaboración por pieza" value={i.hoursPerPiece} display={`${i.hoursPerPiece} h`} min={1} max={12} step={0.5} onChange={(v) => set({ hoursPerPiece: v })} />
          <Lever label="Costo por hora de taller" value={i.hourlyMXN} display={mxn(i.hourlyMXN)} min={60} max={400} step={5} onChange={(v) => set({ hourlyMXN: v })} />
          <Lever label="Comisiones y pasarelas (venta directa)" value={i.feesPct} display={`${i.feesPct}%`} min={0} max={20} step={0.5} onChange={(v) => set({ feesPct: v })} />
          <Lever label="Costos fijos del estudio / mes" value={i.fixedMXN} display={mxn(i.fixedMXN)} min={0} max={60000} step={500} onChange={(v) => set({ fixedMXN: v })} />
          <Lever label="Meses para alcanzar el escenario" value={i.rampMonths} display={`${i.rampMonths} meses`} min={1} max={12} step={1} onChange={(v) => set({ rampMonths: v })} />
          <Lever label="Infraestructura, licencias y APIs / mes" value={i.infraMXN} display={mxn(i.infraMXN)} min={0} max={8000} step={100} onChange={(v) => set({ infraMXN: v })} hint="Por cuenta del cliente (estimado)." />
        </div>
        <div>
          <p className="mb-2 text-sm text-ink-soft">Margen de contribución</p>
          <div className="flex border border-line-strong" role="radiogroup" aria-label="Modo de margen">
            {(
              [
                ["calculated", "Calculado"],
                ["manual", "Manual"],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={i.marginMode === k} onClick={() => set({ marginMode: k })} className={cn("flex-1 cursor-pointer py-2 text-xs", i.marginMode === k ? "bg-charcoal text-ivory" : "text-ink-soft")}>
                {label}
              </button>
            ))}
          </div>
          {i.marginMode === "manual" ? (
            <div className="mt-4">
              <Lever label="Margen de contribución objetivo" value={i.manualMarginPct} display={`${i.manualMarginPct}%`} min={5} max={80} step={1} onChange={(v) => set({ manualMarginPct: v })} />
            </div>
          ) : null}
        </div>
        <div>
          <p className="mb-2 text-sm text-ink-soft">Inversión tecnológica</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Plan">
            {PLANS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={i.plan === p.id} onClick={() => set({ plan: p.id })} className={cn("cursor-pointer border px-2 py-2 text-left text-[0.7rem] leading-tight", i.plan === p.id ? "border-charcoal bg-paper" : "border-line text-ink-soft")}>
                {p.name}
                <span className="mt-1 block tabular">{mxn(p.monthlyMXN)}</span>
              </button>
            ))}
          </div>
          <p className="mt-1 text-[0.68rem] text-ink-soft">Montos mensuales antes de IVA.</p>
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
          <Out strong label="Ingresos mensuales" value={compact(r.target.revenue)} hint={`Directo ${compact(r.target.directRev)} · Mayoreo ${compact(r.target.tradeRev)}`} />
          <Out strong label="Ingresos anuales (12 m)" value={compact(r.annualRevenue)} hint={`Con rampa de ${i.rampMonths} meses`} />
          <Out strong label="Contribución mensual" value={compact(r.target.contribution)} hint={`Margen ${percent(r.marginPct)}`} />
          <Out label="Utilidad neta mensual" value={compact(r.net)} hint="Contribución − fijos − tecnología" />
          <Out label="Producción requerida" value={`${r.target.pieces} pzs/mes`} hint={`${Math.round(r.target.hours)} h · ${r.artisansNeeded.toFixed(1)} personas de taller (140 h)`} />
          <Out label="Punto de equilibrio" value={Number.isFinite(r.breakEvenPieces) ? `${r.breakEvenPieces} pzs/mes` : "No se alcanza"} hint={Number.isFinite(r.breakEvenRevenue) ? `${compact(r.breakEvenRevenue)} de ventas` : "La contribución por pieza es negativa"} />
          <Out label="Contribución por pieza" value={mxn(r.contribPerPiece)} />
          <Out label="Contribución incremental" value={compact(r.incremental)} hint="vs. punto de partida hipotético" />
          <Out label="Cobertura de la inversión" value={`${r.techCoverage.toFixed(1)}×`} hint={`Tecnología ${mxn(r.techMXN)}/mes`} />
        </div>
        <div className="mt-8 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={r.months} margin={{ left: -6, right: 6, top: 8 }}>
              <CartesianGrid vertical={false} stroke="rgba(41,40,36,.08)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v) => compact(Number(v))} />
              <Tooltip contentStyle={tip} formatter={(v, n) => [mxn(Number(v)), n === "revenue" ? "Ingresos" : n === "contribution" ? "Contribución" : "Utilidad neta"]} />
              <Legend formatter={(v) => (v === "revenue" ? "Ingresos" : v === "contribution" ? "Contribución" : "Utilidad neta")} iconSize={9} wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" fill="#D9CDBB" maxBarSize={34} />
              <Bar dataKey="contribution" fill="#93966E" maxBarSize={34} />
              <Line type="monotone" dataKey="net" stroke="#23616A" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Escenario hipotético con fines ilustrativos. No constituye una promesa de resultados. Supone precios, volúmenes, costos y tiempos que deben validarse con el estudio. La contribución descuenta materiales, horas de taller y comisiones; la utilidad neta además descuenta costos fijos e inversión tecnológica (sin IVA).
        </p>
      </div>
    </div>
  );
}
