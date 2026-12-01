"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { BEFORE_AFTER, OPPORTUNITIES } from "@/config/commercial";
import { cn } from "@/lib/utils";
import { Chapter, Reveal } from "./section";

export function Diagnosis() {
  return (
    <Chapter
      id="diagnostico"
      number={1}
      eyebrow="Diagnóstico"
      title={<>Oportunidades que vale la pena <em className="italic text-olive">validar juntas</em>.</>}
      intro="Este diagnóstico parte de una revisión externa y de patrones comunes en estudios fotográficos de alto nivel. Son hipótesis: las confirmaremos o descartaremos en una sesión de trabajo con el equipo de Stationary."
    >
      <ol className="grid border-t border-line md:grid-cols-2 lg:grid-cols-3">
        {OPPORTUNITIES.map((o, i) => (
          <Reveal key={o.area} delay={i * 0.05} className="border-b border-line py-8 md:px-6 md:[&:nth-child(odd)]:pl-0 lg:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-child(3n+1)]:pl-0">
            <li className="list-none">
              <div className="flex items-baseline justify-between">
                <p className="eyebrow">{o.area}</p>
                <span className="font-display text-2xl text-taupe tabular">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="mt-4 font-display text-[1.45rem] leading-snug">{o.hypothesis}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                <span className="font-semibold text-ink">Posible efecto: </span>
                {o.effect}
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-olive">
                <span className="size-1.5 rounded-full border border-olive" aria-hidden /> Por validar
              </p>
            </li>
          </Reveal>
        ))}
      </ol>
    </Chapter>
  );
}

export function BeforeAfter() {
  const [after, setAfter] = useState(true);
  return (
    <Chapter
      id="antes-despues"
      number={2}
      eyebrow="Antes y después"
      tone="paper"
      title={<>Del mensaje directo a un sistema que trabaja <em className="italic text-olive">por el estudio</em>.</>}
      intro="Comparativa ilustrativa de cómo podrían cambiar los momentos clave de la operación."
    >
      <div className="mb-8 flex items-center gap-4">
        <div role="radiogroup" aria-label="Comparar" className="inline-flex border border-ink/20 p-0.5">
          {[
            [false, "Hoy (supuesto)"],
            [true, "Con Studio OS"],
          ].map(([v, label]) => (
            <button
              key={String(v)}
              role="radio"
              aria-checked={after === v}
              onClick={() => setAfter(v as boolean)}
              className={cn("h-9 cursor-pointer px-4 text-[0.78rem] font-semibold transition", after === v ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink")}
            >
              {label as string}
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-soft">Toca para alternar.</p>
      </div>
      <div className="border-t border-line">
        {BEFORE_AFTER.map((row, i) => (
          <div key={row.topic} className="grid grid-cols-12 items-baseline gap-4 border-b border-line py-5">
            <p className="col-span-12 text-sm font-semibold md:col-span-3">{row.topic}</p>
            <div className="relative col-span-12 min-h-8 md:col-span-9">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={after ? "a" : "b"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, delay: i * 0.025 }}
                  className={cn("font-display text-[1.5rem] leading-snug md:text-[1.75rem]", after ? "text-ink" : "text-ink-soft line-through decoration-taupe/50 decoration-1")}
                >
                  {after ? row.after : row.before}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>
    </Chapter>
  );
}
