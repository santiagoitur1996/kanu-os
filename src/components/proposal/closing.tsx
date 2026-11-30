"use client";

import { ArrowUpRight, Building2, Globe, Smartphone } from "lucide-react";
import Link from "next/link";
import { commercial } from "@/config/commercial";
import { Section } from "./section";

export const demos = [
  { href: "/sitio", icon: Globe, title: "Nueva página web", body: "Programas por edad y reservación de clase muestra." },
  { href: "/portal", icon: Smartphone, title: "Portal de padres", body: "Reserva, paga, cancela y reprograma como lo haría una familia." },
  { href: "/admin", icon: Building2, title: "Back Office", body: "Mira cómo cada acción del portal llega a la administración." },
];

export function DemosSection() {
  return (
    <Section
      id="demos"
      index="09"
      eyebrow="Pruébalo"
      title={<>Tres experiencias, conectadas entre sí.</>}
      lead={<p>Haz una reservación en el portal y ábrela en el Back Office: el cupo, el pago y el historial del alumno se actualizan. Todo con datos ficticios que puedes restablecer.</p>}
    >
      <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
        {demos.map((d) => (
          <li key={d.href} className="bg-paper">
            <Link href={d.href} className="group flex h-full flex-col p-7 transition hover:bg-sage-soft/60">
              <d.icon className="size-5 text-forest" aria-hidden />
              <span className="mt-8 font-display text-2xl">{d.title}</span>
              <span className="mt-2 text-sm leading-relaxed text-ink-soft">{d.body}</span>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-forest">
                Abrir <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ClosingSection() {
  return (
    <section id="siguiente-paso" aria-labelledby="cierre-title" className="border-t border-line bg-forest py-20 text-cream md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-cream/60">10 · Siguiente paso</p>
        <h2 id="cierre-title" className="mt-5 max-w-3xl font-display text-[2.4rem] leading-[1.05] text-balance md:text-[3.6rem]">
          Crecer juntos, desde el primer día.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/80">
          Proponemos iniciar con una sesión de diagnóstico para validar las hipótesis de esta propuesta y definir juntos el alcance del primer semestre.
        </p>
        <ol className="mt-12 grid gap-8 border-t border-cream/15 pt-8 md:grid-cols-3">
          {[
            ["Sesión de diagnóstico", "Recorrido por la operación actual de Kanu."],
            ["Alcance y prioridades", "Documento con módulos, tiempos y responsables."],
            ["Arranque", "Inicio del mes 1 una vez firmado el acuerdo."],
          ].map(([t, b], i) => (
            <li key={t}>
              <span className="font-display text-sm text-cream/50 tabular">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-2 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-cream/70">{b}</p>
            </li>
          ))}
        </ol>
        <p className="mt-16 text-xs text-cream/50">
          {commercial.consultancy} · Propuesta preparada para {commercial.client}. Prototipo conceptual con datos ficticios.
        </p>
      </div>
    </section>
  );
}
