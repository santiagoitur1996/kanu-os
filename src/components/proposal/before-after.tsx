"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Section } from "./section";

const moments = [
  {
    moment: "Reservar una clase",
    before: "La familia escribe por WhatsApp, recepción revisa disponibilidad y confirma a mano.",
    after: "La familia ve cupos en vivo, reserva desde su celular y recibe confirmación al instante.",
  },
  {
    moment: "Cobrar",
    before: "Transferencias que hay que validar contra capturas de pantalla y una hoja de cálculo.",
    after: "Pago en línea registrado automáticamente; la recepción solo revisa excepciones.",
  },
  {
    moment: "Cancelar o reprogramar",
    before: "Mensajes de ida y vuelta, reglas aplicadas según quién atienda.",
    after: "La familia lo resuelve sola y el sistema aplica la misma regla de anticipación siempre.",
  },
  {
    moment: "Clase llena",
    before: "Se anota a la familia en una libreta y se le avisa si alguien se acuerda.",
    after: "Lista de espera automática: al liberarse un lugar se avisa a la siguiente familia.",
  },
  {
    moment: "Seguimiento de prospectos",
    before: "Conversaciones de Instagram que se pierden entre mensajes.",
    after: "Cada prospecto tiene etapa, origen y siguiente paso en el CRM.",
  },
  {
    moment: "Reporte del mes",
    before: "Horas cruzando información de varias herramientas.",
    after: "Tablero actualizado en tiempo real y reporte semanal automático.",
  },
];

export function BeforeAfterSection() {
  const [view, setView] = useState<"before" | "after">("after");
  return (
    <Section
      id="antes-despues"
      index="03"
      eyebrow="Antes y después"
      title={<>Los mismos momentos, con menos fricción.</>}
      lead={<p>La columna “hoy” describe una operación típica con herramientas genéricas; la validaremos con el equipo de Kanu.</p>}
    >
      <div className="mb-8 inline-flex rounded-full border border-line bg-paper p-1" role="radiogroup" aria-label="Comparar operación">
        {(
          [
            ["before", "Operación tradicional"],
            ["after", "Con Kanu OS"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={view === id}
            onClick={() => setView(id)}
            className={cn(
              "h-9 cursor-pointer rounded-full px-4 text-sm font-semibold transition",
              view === id ? (id === "after" ? "bg-forest text-cream" : "bg-clay text-ink") : "text-ink-soft hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <ol className="divide-y divide-line border-y border-line">
        {moments.map((m, i) => (
          <li key={m.moment} className="grid gap-2 py-6 md:grid-cols-12 md:gap-8">
            <div className="flex items-baseline gap-4 md:col-span-4">
              <span className="text-sm font-semibold text-forest/50 tabular">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-xl">{m.moment}</h3>
            </div>
            <div className="relative md:col-span-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={view}
                  initial={{ opacity: 0, x: view === "after" ? 12 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.03 }}
                  className={cn("flex items-start gap-3 leading-relaxed", view === "after" ? "text-ink" : "text-ink-soft")}
                >
                  <span className={cn("mt-2 size-2 shrink-0 rounded-full", view === "after" ? "bg-forest" : "bg-clay")} aria-hidden />
                  {view === "after" ? m.after : m.before}
                </motion.p>
              </AnimatePresence>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
