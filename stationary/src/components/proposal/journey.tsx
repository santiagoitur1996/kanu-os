"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Photo } from "@/components/brand/photo";
import { cn } from "@/lib/utils";
import { Chapter } from "./section";

const STEPS = [
  { t: "Descubre", who: "Cliente", d: "Llega desde Instagram o Google a un portafolio editorial filtrado por tipo de sesión.", sys: "El sitio registra la fuente del prospecto.", img: "ret-1" },
  { t: "Elige", who: "Cliente", d: "Compara paquetes con precios, duración y fotografías incluidas.", sys: "El catálogo se administra desde el Back Office.", img: "par-2" },
  { t: "Reserva", who: "Cliente", d: "Selecciona fecha y horario disponibles, agrega extras y cubre el anticipo.", sys: "Se bloquea el horario, se crea el proyecto y se registra el pago.", img: "mat-1" },
  { t: "Se prepara", who: "Cliente", d: "Acepta su contrato y recibe la guía de vestuario y preparación.", sys: "Recordatorios automáticos 7 días, 48 y 3 horas antes.", img: "detail" },
  { t: "Sesión", who: "Estudio", d: "El equipo llega con el brief, preferencias y saldo a la vista.", sys: "El proyecto avanza a “Sesión realizada”.", img: "studio" },
  { t: "Galería", who: "Cliente", d: "Recibe una galería privada para marcar favoritas y elegir sus fotografías.", sys: "Aviso de galería y fecha de vencimiento.", img: "fam-2" },
  { t: "Selección", who: "Cliente", d: "Si elige más de las incluidas, paga las adicionales en línea.", sys: "El Back Office ve la selección y el ingreso al instante.", img: "par-1" },
  { t: "Entrega", who: "Estudio", d: "Descarga los archivos finales y puede pedir álbumes e impresiones.", sys: "Solicitud de reseña y oferta de álbum.", img: "bod-1" },
  { t: "Regresa", who: "Cliente", d: "Recibe invitaciones a campañas de temporada y aniversarios.", sys: "El CRM lo marca como cliente recurrente.", img: "fam-1" },
] as const;

export function Journey() {
  const [i, setI] = useState(2);
  const step = STEPS[i]!;
  return (
    <Chapter
      id="experiencia"
      number={4}
      eyebrow="Experiencia del cliente"
      tone="sand"
      title={<>Un recorrido <em className="italic text-olive">sin fricción</em>, de la primera visita a la siguiente sesión.</>}
      wide
    >
      <ol className="flex gap-1 overflow-x-auto pb-2 scrollbar-none" aria-label="Etapas del recorrido">
        {STEPS.map((s, idx) => (
          <li key={s.t} className="min-w-[7.5rem] flex-1">
            <button type="button" onClick={() => setI(idx)} aria-current={idx === i ? "step" : undefined} className="group w-full cursor-pointer text-left">
              <span className={cn("block h-0.5 transition-colors", idx <= i ? "bg-ink" : "bg-ink/15 group-hover:bg-ink/35")} />
              <span className="mt-3 block text-[0.65rem] font-semibold tabular text-ink-soft">{String(idx + 1).padStart(2, "0")}</span>
              <span className={cn("block font-display text-xl transition-colors", idx === i ? "text-ink" : "text-ink-soft group-hover:text-ink")}>{s.t}</span>
            </button>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait">
        <motion.div key={step.t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-12 grid items-center gap-10 md:grid-cols-12">
          <Photo id={step.img} ratio={4 / 3} className="md:col-span-6" />
          <div className="md:col-span-5 md:col-start-8">
            <p className="eyebrow">{step.who}</p>
            <h3 className="mt-3 font-display text-5xl">{step.t}</h3>
            <p className="mt-5 text-lg leading-relaxed">{step.d}</p>
            <div className="mt-8 border-l-2 border-olive pl-4">
              <p className="eyebrow text-olive">Lo que hace el sistema</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.sys}</p>
            </div>
            <div className="mt-8 flex gap-2">
              <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="h-9 cursor-pointer border border-ink/20 px-4 text-xs font-semibold disabled:opacity-30">
                Anterior
              </button>
              <button type="button" disabled={i === STEPS.length - 1} onClick={() => setI(i + 1)} className="h-9 cursor-pointer bg-ink px-4 text-xs font-semibold text-ivory disabled:opacity-30">
                Siguiente etapa
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </Chapter>
  );
}
