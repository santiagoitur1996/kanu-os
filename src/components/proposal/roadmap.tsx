"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { roadmap } from "@/config/commercial";
import { cn } from "@/lib/utils";
import { Section } from "./section";

export function RoadmapSection() {
  const [active, setActive] = useState(0);
  const m = roadmap[active]!;
  return (
    <Section
      id="roadmap"
      index="06"
      eyebrow="Roadmap"
      title={<>Seis meses, por etapas.</>}
      lead={<p>Cada mes entrega algo que Kanu puede usar. Los tiempos están sujetos a la validación del alcance en el diagnóstico.</p>}
    >
      <div className="relative">
        <div className="absolute left-0 right-0 top-[18px] h-px bg-line" aria-hidden />
        <div
          className="absolute left-0 top-[18px] h-px bg-forest transition-[width] duration-500"
          style={{ width: `${(active / (roadmap.length - 1)) * 100}%` }}
          aria-hidden
        />
        <ol className="relative grid grid-cols-6 gap-1" role="tablist" aria-label="Meses del proyecto">
          {roadmap.map((r, i) => (
            <li key={r.month} className="flex flex-col items-center sm:items-start">
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="roadmap-panel"
                onClick={() => setActive(i)}
                className="group flex cursor-pointer flex-col items-center gap-3 text-center sm:items-start sm:text-left"
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full border text-sm font-bold transition tabular",
                    i === active ? "border-forest bg-forest text-cream" : i < active ? "border-forest bg-sage-soft text-forest" : "border-line bg-cream text-ink-soft group-hover:border-forest/50",
                  )}
                >
                  {r.month}
                </span>
                <span className="hidden text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-ink-soft sm:block">Mes {r.month}</span>
                <span className={cn("hidden max-w-[11rem] text-sm leading-snug md:block", i === active ? "font-semibold text-ink" : "text-ink-soft")}>{r.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div id="roadmap-panel" role="tabpanel" className="mt-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={m.month}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid gap-8 rounded-2xl border border-line bg-paper p-7 md:grid-cols-12 md:p-10"
          >
            <div className="md:col-span-5">
              <p className="eyebrow">Mes {m.month}</p>
              <h3 className="mt-2 font-display text-3xl leading-tight">{m.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{m.summary}</p>
              <div className="mt-6 flex gap-2">
                <button type="button" aria-label="Mes anterior" disabled={active === 0} onClick={() => setActive((a) => a - 1)} className="grid size-9 cursor-pointer place-items-center rounded-full border border-line hover:border-forest/40 disabled:opacity-30">
                  <ChevronLeft className="size-4" />
                </button>
                <button type="button" aria-label="Mes siguiente" disabled={active === roadmap.length - 1} onClick={() => setActive((a) => a + 1)} className="grid size-9 cursor-pointer place-items-center rounded-full border border-line hover:border-forest/40 disabled:opacity-30">
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
            <div className="md:col-span-4">
              <p className="text-sm font-semibold">Entregables</p>
              <ul className="mt-3 space-y-2.5">
                {m.deliverables.map((d) => (
                  <li key={d} className="flex gap-2.5 text-sm leading-snug text-ink-soft">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest" aria-hidden />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-5 md:col-span-3">
              <div>
                <p className="text-sm font-semibold">Resultado</p>
                <p className="mt-1.5 text-sm leading-snug text-ink-soft">{m.outcome}</p>
              </div>
              <div className="rounded-xl bg-sand-soft p-4">
                <p className="text-sm font-semibold">Participación de Kanu</p>
                <p className="mt-1.5 text-sm leading-snug text-ink-soft">{m.kanuRole}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <p className="mt-4 text-xs text-ink-soft">Calendario estimado. Los tiempos y el orden de los módulos se ajustan después del diagnóstico del mes 1.</p>
      </div>
    </Section>
  );
}
