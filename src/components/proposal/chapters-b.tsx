"use client";

import { ArrowRight, Brush, Building2, Check, LayoutDashboard, Minus, MonitorPlay, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { GrowthSimulator } from "@/components/sim/growth-simulator";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { COMPOSITIONS, defaultDesign, MOTIFS, PALETTES, quoteDesign } from "@/lib/demo/art";
import { jobLate, STAGE_LABEL, STAGES } from "@/lib/demo/selectors";
import { useDemo } from "@/lib/demo/store";
import type { DesignConfig } from "@/lib/demo/types";
import { PLANS, type PlanId } from "@/lib/sim";
import { cn, mxn, usd } from "@/lib/utils";
import { Chapter, Note } from "./section";

export function PersonalizationDemo() {
  const [d, setD] = useState<DesignConfig>({ ...defaultDesign(), personalName: "Emilia", seed: 5 });
  const q = quoteDesign(d);
  const chip = (on: boolean) => cn("cursor-pointer border px-3 py-1.5 text-xs transition", on ? "border-charcoal bg-charcoal text-ivory" : "border-line-strong text-ink-soft hover:border-charcoal");
  return (
    <Chapter id="personalizacion" n={8} kicker="Demostración de personalización" title="El principal diferenciador: diseñar con la clienta, en tiempo real." intro="Cada cambio redibuja la obra y recalcula el precio. Al comprar se genera la ficha de producción con materiales y horas." tone="paper">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="mx-auto w-full max-w-md bg-ivory p-8">
          <Artwork design={d} />
          <p className="mt-3 text-center text-[0.62rem] uppercase tracking-[0.16em] text-ink-soft">Representación conceptual · requiere aprobación de la artista</p>
        </div>
        <div className="space-y-6">
          <div>
            <p className="eyebrow">Composición</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {COMPOSITIONS.map((c) => (
                <button key={c.id} type="button" aria-pressed={d.composition === c.id} className={chip(d.composition === c.id)} onClick={() => setD({ ...d, composition: c.id })}>
                  {c.name.es}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow">Elementos</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MOTIFS.map((m) => (
                <button key={m.id} type="button" aria-pressed={d.motif === m.id} className={chip(d.motif === m.id)} onClick={() => setD({ ...d, motif: m.id })}>
                  {m.name.es}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow">Paleta</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PALETTES.map((p) => (
                <button key={p.id} type="button" aria-pressed={d.palette === p.id} className={cn(chip(d.palette === p.id), "flex items-center gap-2")} onClick={() => setD({ ...d, palette: p.id })}>
                  <span className="flex">
                    {p.colors.slice(0, 3).map((c) => (
                      <span key={c} className="-mr-1 size-3 rounded-full border border-ivory" style={{ background: c }} />
                    ))}
                  </span>
                  {p.name.es}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6">
            <div>
              <p className="font-display text-5xl tabular">{usd(q.totalUSD)}</p>
              <p className="text-xs text-ink-soft">
                Precio hipotético · {q.hours} h de taller · ~{q.leadDays} días
              </p>
            </div>
            <Button asChild>
              <Link href="/designer">
                Abrir el Bespoke Designer completo <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Chapter>
  );
}

export function ProductionControl() {
  const state = useDemo();
  const counts = STAGES.map((s) => ({ s, n: state ? state.jobs.filter((j) => j.stage === s).length : 0 }));
  const late = state ? state.jobs.filter((j) => jobLate(j)).length : 0;
  const max = Math.max(1, ...counts.filter((c) => c.s !== "delivered").map((c) => c.n));
  return (
    <Chapter id="produccion" n={9} kicker="Control de producción" title="Cada obra, en su etapa. Cada material, reservado." intro="El tablero de producción recibe pedidos de todos los canales. Al avanzar una ficha se consumen materiales, se notifica a la clienta y se bloquean envíos con saldo pendiente o sin aprobación de diseño.">
      <div className="overflow-x-auto">
        <div className="grid min-w-[760px] grid-cols-8 gap-2">
          {counts.map(({ s, n }, i) => (
            <div key={s} className="flex flex-col">
              <div className="flex h-40 items-end bg-sand-soft/60">
                <div className="w-full bg-petrol transition-[height] duration-700" style={{ height: s === "delivered" ? "8%" : `${Math.max(6, (n / max) * 100)}%`, opacity: s === "delivered" ? 0.3 : 0.55 + (i / 8) * 0.45 }} />
              </div>
              <p className="mt-3 font-display text-3xl tabular">{n}</p>
              <p className="text-[0.68rem] uppercase tracking-[0.12em] text-ink-soft">{STAGE_LABEL[s].es}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
        <p className="max-w-xl text-sm text-ink-soft">Datos en vivo de la demostración{late ? ` · ${late} fichas atrasadas` : ""}. Tiempo estimado, materiales, responsable, fecha de entrega y especificaciones en cada ficha.</p>
        <Button asChild variant="outline">
          <Link href="/studio/production">
            Abrir producción <ArrowRight />
          </Link>
        </Button>
      </div>
    </Chapter>
  );
}

export function Roadmap() {
  const months = [
    { m: "Mes 1", t: "Diagnóstico y fundamentos", d: ["Validación de alcances, precios y procesos", "Fotografía y contenidos (por el estudio)", "Arquitectura, dominio e infraestructura"] },
    { m: "Mes 2", t: "Tienda y catálogo", d: ["Tienda bilingüe y checkout", "Catálogo, variantes y envíos", "Integración de pagos reales"] },
    { m: "Mes 3", t: "Bespoke Designer", d: ["Configurador con reglas de la artista", "Anticipos y pruebas de diseño", "Portal de clientes"] },
    { m: "Mes 4", t: "Studio OS", d: ["Producción e inventario", "CRM y pedidos multicanal", "Finanzas y calculadora por obra"] },
    { m: "Mes 5", t: "Trade Program", d: ["Portal B2B y condiciones", "Consignación y liquidaciones", "Reportes por distribuidor"] },
    { m: "Mes 6", t: "Internacional y optimización", d: ["Envíos internacionales", "Analítica y mejoras", "Capacitación y documentación"] },
  ];
  return (
    <Chapter id="roadmap" n={10} kicker="Roadmap" title="Seis meses, por etapas que ya generan valor." tone="sand">
      <ol className="grid gap-px border border-line bg-line md:grid-cols-3 lg:grid-cols-6">
        {months.map((x) => (
          <li key={x.m} className="bg-sand-soft p-5">
            <p className="text-[0.65rem] uppercase tracking-[0.16em] text-petrol">{x.m}</p>
            <p className="mt-3 font-display text-2xl leading-tight">{x.t}</p>
            <ul className="mt-4 space-y-2 text-xs text-ink-soft">
              {x.d.map((i) => (
                <li key={i} className="flex gap-2">
                  <Minus className="mt-0.5 size-3 shrink-0" /> {i}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <Note>Calendario indicativo. Alcances, secuencia y tiempos se validan en el diagnóstico inicial y dependen de contenidos, fotografía y decisiones del estudio.</Note>
    </Chapter>
  );
}

export function Simulator() {
  return (
    <Chapter id="simulador" n={11} kicker="Simulador de crecimiento" title="Juguemos con los números." intro="Mueve ventas directas, ticket, distribuidores, precio mayorista, costos y horas. Todos los escenarios son hipotéticos.">
      <GrowthSimulator />
    </Chapter>
  );
}

const MATRIX: { f: string; p: PlanId[] }[] = [
  { f: "Tienda bilingüe, catálogo y checkout", p: ["essentials", "commerce", "international"] },
  { f: "Portal de clientes y seguimiento", p: ["essentials", "commerce", "international"] },
  { f: "Back Office: pedidos, catálogo y CRM", p: ["essentials", "commerce", "international"] },
  { f: "Bespoke Designer y fichas de producción", p: ["commerce", "international"] },
  { f: "Producción Kanban e inventario de materiales", p: ["commerce", "international"] },
  { f: "Finanzas, márgenes y calculadora por obra", p: ["commerce", "international"] },
  { f: "Logística y estatus de envío", p: ["commerce", "international"] },
  { f: "Trade Program y portal B2B", p: ["international"] },
  { f: "Consignación, liquidaciones y comisiones", p: ["international"] },
  { f: "Multimoneda y envíos internacionales avanzados", p: ["international"] },
  { f: "Acompañamiento estratégico trimestral", p: ["international"] },
];

export function Pricing() {
  const [plan, setPlan] = useState<PlanId>("commerce");
  const [iva, setIva] = useState(false);
  const [term, setTerm] = useState(6);
  const p = PLANS.find((x) => x.id === plan)!;
  const monthly = p.monthlyMXN * (iva ? 1.16 : 1);
  return (
    <Chapter id="inversion" n={12} kicker="Propuesta económica" title="Tres planes, una misma visión." intro="Mensualidades en pesos mexicanos más IVA. Elige un plan para ver su alcance.">
      <div className="grid gap-4 md:grid-cols-3" role="radiogroup" aria-label="Plan">
        {PLANS.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={plan === x.id} onClick={() => setPlan(x.id)} className={cn("relative cursor-pointer border p-6 text-left transition", plan === x.id ? "border-charcoal bg-paper" : "border-line hover:border-line-strong")}>
            {"recommended" in x && x.recommended ? <span className="absolute right-4 top-4 bg-petrol px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.14em] text-ivory">Recomendado</span> : null}
            <p className="font-display text-3xl">{x.name}</p>
            <p className="mt-1 text-sm text-ink-soft">{x.pitch}</p>
            <p className="mt-6 font-display text-5xl tabular">{mxn(x.monthlyMXN * (iva ? 1.16 : 1))}</p>
            <p className="text-xs text-ink-soft">MXN mensuales {iva ? "con IVA" : "+ IVA"}</p>
            <ul className="mt-5 space-y-1.5 text-sm">
              {x.includes.map((i) => (
                <li key={i} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-petrol" /> {i}
                </li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-charcoal text-left">
                <th className="py-3 font-medium">Alcance</th>
                {PLANS.map((x) => (
                  <th key={x.id} className={cn("py-3 text-center text-xs font-medium", plan === x.id && "text-petrol")}>
                    {x.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIX.map((r) => (
                <tr key={r.f} className="border-b border-line">
                  <td className="py-2.5 pr-3">{r.f}</td>
                  {PLANS.map((x) => (
                    <td key={x.id} className={cn("py-2.5 text-center", plan === x.id && "bg-sand-soft/50")}>
                      {r.p.includes(x.id) ? <Check className="mx-auto size-4 text-petrol" aria-label="Incluido" /> : <Minus className="mx-auto size-4 text-line-strong" aria-label="No incluido" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border border-charcoal bg-paper p-6">
          <p className="eyebrow">Configura tu estimado</p>
          <p className="mt-2 font-display text-3xl">{p.name}</p>
          <div className="mt-5 flex items-center justify-between text-sm">
            <span>Mostrar con IVA (16%)</span>
            <Switch checked={iva} onCheckedChange={setIva} aria-label="Mostrar con IVA" />
          </div>
          <div className="mt-4">
            <p className="text-sm">Horizonte</p>
            <div className="mt-2 flex border border-line-strong" role="radiogroup" aria-label="Horizonte">
              {[6, 12].map((t) => (
                <button key={t} type="button" role="radio" aria-checked={term === t} onClick={() => setTerm(t)} className={cn("flex-1 cursor-pointer py-2 text-xs", term === t ? "bg-charcoal text-ivory" : "text-ink-soft")}>
                  {t} meses
                </button>
              ))}
            </div>
          </div>
          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Mensualidad</dt>
              <dd className="tabular">{mxn(monthly)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <dt>Total {term} meses</dt>
              <dd className="font-display text-3xl tabular">{mxn(monthly * term)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink-soft">{iva ? "Incluye IVA." : "Más IVA."} Sin costo de implementación adicional mostrado en esta propuesta.</p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div>
          <p className="eyebrow">Por cuenta del cliente</p>
          <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
            {["Infraestructura y hosting", "Licencias y suscripciones de software", "Almacenamiento de imágenes y archivos", "APIs de terceros (pagos, envíos, mensajería)", "Costos transaccionales: comisiones de pago, marketplaces y paqueterías", "Dominio, correo y fotografía profesional"].map((x) => (
              <li key={x} className="flex gap-2">
                <Minus className="mt-0.5 size-3.5 shrink-0" /> {x}
              </li>
            ))}
          </ul>
        </div>
        <Note className="mt-0">Los alcances, entregables y tiempos de esta propuesta son indicativos y deben validarse en conjunto antes de iniciar. La demostración no constituye un sistema productivo: no conecta pagos reales, bases de datos productivas ni servicios con credenciales.</Note>
      </div>
    </Chapter>
  );
}

export const DEMOS = [
  { href: "/shop", label: "Shop", d: "Tienda bilingüe USD/MXN", icon: ShoppingBag },
  { href: "/designer", label: "Bespoke Designer", d: "Configurador SVG en tiempo real", icon: Brush },
  { href: "/account", label: "Client Portal", d: "Seguimiento, aprobación y pagos", icon: UserRound },
  { href: "/studio", label: "Studio Back Office", d: "Pedidos, producción y finanzas", icon: LayoutDashboard },
  { href: "/trade", label: "Trade Portal", d: "Mayoreo y consignación", icon: Building2 },
];

export function Closing() {
  return (
    <Chapter id="cierre" n={13} kicker="Siguiente paso" title="Recorramos la demo juntos." intro="Sugerimos este recorrido: diseña una obra, cómprala, apruébala en el portal de clientes y avánzala en producción hasta entregarla. Todo queda conectado." tone="navy">
      <ul className="grid gap-px border border-ivory/15 bg-ivory/15 sm:grid-cols-2 lg:grid-cols-5">
        {DEMOS.map((x) => (
          <li key={x.href} className="bg-navy">
            <Link href={x.href} className="group flex h-full flex-col p-6 transition hover:bg-ivory/5">
              <x.icon className="size-5 text-clay" strokeWidth={1.4} />
              <span className="mt-8 font-display text-2xl">{x.label}</span>
              <span className="mt-1 text-sm text-ivory/60">{x.d}</span>
              <ArrowRight className="mt-6 size-4 transition group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild variant="light">
          <Link href="/presentation">
            <MonitorPlay /> Modo presentación
          </Link>
        </Button>
      </div>
    </Chapter>
  );
}
