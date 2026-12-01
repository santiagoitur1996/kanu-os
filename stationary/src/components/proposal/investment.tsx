"use client";

import { ArrowUpRight, Building2, Globe, Images, Smartphone } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/brand/photo";
import { INVESTMENT, investmentTotals } from "@/config/commercial";
import { money } from "@/lib/utils";
import { Chapter } from "./section";

export const DEMOS = [
  { href: "/sitio", title: "Sitio y portafolio", icon: Globe, d: "La nueva cara pública del estudio." },
  { href: "/portal", title: "Portal de clientes", icon: Smartphone, d: "Reservar, pagar y dar seguimiento." },
  { href: "/galerias", title: "Galerías privadas", icon: Images, d: "Favoritas, selección y extras." },
  { href: "/admin", title: "Back Office", icon: Building2, d: "La operación completa en una vista." },
] as const;

export function Investment() {
  const t = investmentTotals();
  return (
    <Chapter id="inversion" number={10} eyebrow="Propuesta económica" tone="paper" title={<>Una alianza tecnológica <em className="italic text-olive">a largo plazo</em>.</>} wide>
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Inversión mensual (provisional)</p>
          <p className="mt-4 font-display text-7xl tabular md:text-8xl">{money(t.monthly)}</p>
          <p className="mt-2 text-sm text-ink-soft">MXN + IVA · {INVESTMENT.months} meses</p>
          <dl className="mt-8 space-y-2 border-t border-line pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-ink-soft">IVA mensual ({INVESTMENT.vatRate * 100}%)</dt><dd className="tabular">{money(t.monthlyVat)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Mensualidad con IVA</dt><dd className="tabular">{money(t.monthlyWithVat)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Total {INVESTMENT.months} meses antes de IVA</dt><dd className="tabular">{money(t.total)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 font-semibold"><dt>Total con IVA</dt><dd className="tabular">{money(t.totalWithVat)}</dd></div>
          </dl>
          <p className="mt-6 text-xs leading-relaxed text-ink-soft">{INVESTMENT.note} Importes sujetos a validación del alcance final.</p>
        </div>
        <div className="grid gap-12 sm:grid-cols-2 lg:col-span-7">
          <div>
            <p className="eyebrow border-b border-ink pb-3">Incluye</p>
            <ul className="mt-2">
              {INVESTMENT.includes.map((x) => (
                <li key={x} className="border-b border-line py-3 text-sm">{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow border-b border-ink pb-3">Por cuenta de Stationary</p>
            <ul className="mt-2">
              {INVESTMENT.clientCosts.map((x) => (
                <li key={x.item} className="border-b border-line py-3">
                  <p className="text-sm">{x.item}</p>
                  <p className="text-xs text-ink-soft">{x.detail}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-soft">Infraestructura, almacenamiento, licencias y APIs se contratan a nombre del estudio: la plataforma y los datos son de Stationary.</p>
          </div>
        </div>
      </div>
    </Chapter>
  );
}

export function Closing() {
  return (
    <section id="siguientes-pasos" className="relative overflow-hidden bg-charcoal text-ivory">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-24 md:grid-cols-12 md:px-10 md:py-32">
        <div className="md:col-span-6">
          <p className="eyebrow text-ivory/55">Siguientes pasos</p>
          <h2 className="mt-6 font-display text-5xl leading-[1.02] md:text-7xl">
            Recorre la plataforma <em className="italic text-sand">como si ya fuera tuya</em>.
          </h2>
          <ol className="mt-10 space-y-3 text-sm text-ivory/75">
            <li>1. Sesión de diagnóstico para validar procesos, servicios y precios.</li>
            <li>2. Validación de identidad visual y selección de fotografías autorizadas.</li>
            <li>3. Ajuste del alcance y arranque del mes 1.</li>
          </ol>
        </div>
        <div className="md:col-span-6">
          <ul className="border-t border-ivory/20">
            {DEMOS.map((d) => (
              <li key={d.href}>
                <Link href={d.href} className="group flex items-center gap-5 border-b border-ivory/20 py-6">
                  <d.icon className="size-5 text-ivory/50" />
                  <span className="flex-1">
                    <span className="block font-display text-3xl">{d.title}</span>
                    <span className="text-sm text-ivory/55">{d.d}</span>
                  </span>
                  <ArrowUpRight className="size-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
          <Photo id="proposal-wide" ratio={16 / 9} className="mt-10 opacity-90" />
        </div>
      </div>
    </section>
  );
}
