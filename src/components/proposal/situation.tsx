"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section } from "./section";

const hypotheses = [
  {
    title: "Dependencia tecnológica",
    body: "Las reglas, los datos y la experiencia de las familias quedan sujetos a las decisiones, precios y tiempos de un proveedor externo.",
    question: "¿Qué pasaría si mañana la plataforma cambia su precio o deja de ofrecer una función que Kanu usa todos los días?",
  },
  {
    title: "Falta de personalización",
    body: "Una herramienta genérica atiende a gimnasios, estudios y escuelas por igual. Las particularidades de la estimulación temprana, como rangos de edad o acompañamiento del tutor, pueden quedar fuera.",
    question: "¿Hay procesos que hoy se resuelven por fuera de la plataforma porque no se adaptan a Kanu?",
  },
  {
    title: "Procesos administrativos fragmentados",
    body: "Si reservaciones, cobros, WhatsApp y hojas de cálculo viven en lugares distintos, la información se duplica y la recepción hace trabajo de conciliación.",
    question: "¿Cuántas herramientas toca el equipo para registrar a una familia nueva de principio a fin?",
  },
  {
    title: "Limitaciones en reservaciones y pagos",
    body: "Listas de espera, reposiciones, paquetes por vencer y cobros pendientes suelen requerir seguimiento manual cuando el sistema no fue pensado para ello.",
    question: "¿Qué tan seguido se reprograman clases o se persiguen pagos de forma manual?",
  },
  {
    title: "Falta de indicadores centralizados",
    body: "Sin un tablero propio es difícil responder rápido cuánto se vendió, qué programa se llena, qué familias están por irse o cuántas clases muestra se convierten.",
    question: "¿Cuánto tiempo toma hoy armar el reporte del mes?",
  },
];

export function SituationSection() {
  return (
    <Section
      id="situacion"
      index="01"
      eyebrow="Situación actual"
      title={<>Oportunidades por validar, no problemas comprobados.</>}
      lead={
        <p>
          No conocemos todavía la operación interna de Kanu. Estas son las limitaciones más comunes al operar con plataformas genéricas, planteadas como hipótesis para revisar juntos en el diagnóstico.
        </p>
      }
    >
      <div className="grid gap-10 md:grid-cols-12">
        <aside className="md:col-span-3">
          <div className="rounded-2xl bg-sand-soft p-5 text-sm leading-relaxed text-ink">
            <p className="font-semibold">Cómo leer esta sección</p>
            <p className="mt-2 text-ink-soft">Cada punto incluye una pregunta. Las respuestas definen el alcance real del proyecto.</p>
          </div>
        </aside>
        <Accordion type="single" collapsible defaultValue="h-0" className="border-t border-line md:col-span-9">
          {hypotheses.map((h, i) => (
            <AccordionItem key={h.title} value={`h-${i}`}>
              <AccordionTrigger className="md:text-xl md:font-display md:font-normal">
                <span className="flex items-baseline gap-4">
                  <span className="w-6 text-sm font-semibold text-forest/50 tabular">{String(i + 1).padStart(2, "0")}</span>
                  {h.title}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pl-10">
                <p className="text-[0.98rem] text-ink">{h.body}</p>
                <p className="mt-4 border-l-2 border-clay pl-4 italic">Para validar: {h.question}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}
