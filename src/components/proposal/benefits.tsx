"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Section } from "./section";

const groups = [
  {
    id: "operativo",
    label: "Operativo",
    headline: "Menos tiempo en tareas repetitivas, más tiempo con las familias.",
    items: [
      ["Reservaciones autogestionadas", "Las familias reservan, cancelan y reprograman sin intervención de recepción."],
      ["Reglas consistentes", "Cancelaciones, cupos y edades se aplican igual para todos."],
      ["Asistencia en un toque", "Lista de cada clase lista en el celular o tableta de recepción."],
    ],
    measure: "Horas por semana dedicadas a confirmar, cobrar y reprogramar.",
  },
  {
    id: "comercial",
    label: "Comercial",
    headline: "Convertir mejor el interés que ya genera Instagram.",
    items: [
      ["Clase muestra en minutos", "Del perfil de Instagram a una clase reservada sin esperar respuesta."],
      ["Seguimiento ordenado", "Cada prospecto con etapa y siguiente paso en el CRM."],
      ["Reactivación", "Detectar familias inactivas y paquetes por vencer antes de perderlas."],
    ],
    measure: "Porcentaje de clases muestra que contratan un paquete.",
  },
  {
    id: "financiero",
    label: "Financiero",
    headline: "Cobrar a tiempo y saber exactamente cuánto entra.",
    items: [
      ["Pago anticipado", "Menos clases sin cobrar y menos transferencias por validar."],
      ["Conciliación", "Cada pago ligado a una familia, un paquete o una clase."],
      ["Costos claros", "Infraestructura pagada directamente por Kanu, sin intermediarios."],
    ],
    measure: "Pagos pendientes al cierre de mes y días promedio de cobro.",
  },
  {
    id: "estrategico",
    label: "Estratégico",
    headline: "Una plataforma propia que crece con Kanu.",
    items: [
      ["Independencia", "La experiencia y las reglas se definen por Kanu, no por un proveedor genérico."],
      ["Datos para decidir", "Qué programas llenar, qué horarios abrir, dónde invertir en publicidad."],
      ["Base para crecer", "Preparada para nuevas sedes, programas o servicios."],
    ],
    measure: "Indicadores mensuales disponibles sin trabajo manual.",
  },
];

export function BenefitsSection() {
  return (
    <Section id="beneficios" index="05" eyebrow="Beneficios para los propietarios" title={<>Impacto en cuatro frentes.</>}>
      <Tabs defaultValue="operativo">
        <TabsList className="mb-10 flex w-full max-w-full overflow-x-auto scrollbar-none sm:inline-flex sm:w-auto" aria-label="Tipo de beneficio">
          {groups.map((g) => (
            <TabsTrigger key={g.id} value={g.id} className="flex-1 sm:flex-none">
              {g.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map((g) => (
          <TabsContent key={g.id} value={g.id} className="grid gap-10 outline-none md:grid-cols-12 data-[state=active]:animate-[fade-in_250ms_ease-out]">
            <div className="md:col-span-5">
              <p className="font-display text-[1.9rem] leading-tight text-balance">{g.headline}</p>
              <div className="mt-8 rounded-2xl bg-forest p-6 text-cream">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-cream/70">Cómo lo mediríamos</p>
                <p className="mt-2 leading-relaxed">{g.measure}</p>
              </div>
            </div>
            <ul className="divide-y divide-line border-y border-line md:col-span-7">
              {g.items.map(([t, b]) => (
                <li key={t} className="py-6">
                  <h3 className="font-semibold">{t}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{b}</p>
                </li>
              ))}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}
