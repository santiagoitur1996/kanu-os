"use client";

import {
  ArrowUpRight,
  Bot,
  CalendarRange,
  CreditCard,
  Globe,
  type LucideIcon,
  LayoutDashboard,
  Smartphone,
  UsersRound,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Section } from "./section";

type Module = {
  id: string;
  name: string;
  icon: LucideIcon;
  who: string;
  pitch: string;
  features: string[];
  demo: { href: string; label: string };
};

const modules: Module[] = [
  {
    id: "web",
    name: "Página web",
    icon: Globe,
    who: "Familias que aún no conocen Kanu",
    pitch: "La puerta de entrada desde Instagram y Google, pensada para convertir una visita en una clase muestra.",
    features: ["Programas por edad", "Reservación de clase muestra", "Horarios en vivo", "Optimizada para celular"],
    demo: { href: "/sitio", label: "Ver la nueva página" },
  },
  {
    id: "portal",
    name: "Portal de padres",
    icon: Smartphone,
    who: "Familias inscritas",
    pitch: "Todo lo que una familia necesita desde su celular, sin escribir por WhatsApp para cada trámite.",
    features: ["Varios hijos por cuenta", "Reservar, cancelar y reprogramar", "Créditos y paquetes", "Historial y asistencias"],
    demo: { href: "/portal", label: "Probar el portal" },
  },
  {
    id: "booking",
    name: "Motor de reservaciones",
    icon: CalendarRange,
    who: "Todo el sistema",
    pitch: "Las reglas de Kanu convertidas en lógica: cupos, edades, ventanas de cancelación y listas de espera.",
    features: ["Cupos sin sobreventa", "Validación por edad", "Reposiciones con reglas", "Lista de espera automática"],
    demo: { href: "/admin/calendario", label: "Ver el calendario" },
  },
  {
    id: "admin",
    name: "Back Office",
    icon: LayoutDashboard,
    who: "Dirección y recepción",
    pitch: "Una sola pantalla para saber cómo va el día, la semana y el mes.",
    features: ["Dashboard ejecutivo", "Calendario y asistencias", "Expedientes de alumnos", "Finanzas y conciliación"],
    demo: { href: "/admin", label: "Abrir el Back Office" },
  },
  {
    id: "crm",
    name: "CRM",
    icon: UsersRound,
    who: "Quien da seguimiento comercial",
    pitch: "Cada prospecto tiene una etapa, un origen y un siguiente paso. Nadie se queda sin respuesta.",
    features: ["Embudo por etapas", "Origen de cada familia", "Conversión de clases muestra", "Reactivación de inactivos"],
    demo: { href: "/admin/crm", label: "Ver el CRM" },
  },
  {
    id: "payments",
    name: "Pagos digitales",
    icon: CreditCard,
    who: "Familias y administración",
    pitch: "Cobro en línea de clases y paquetes, con registro automático y conciliación.",
    features: ["Tarjeta en línea", "Paquetes y créditos", "Pagos pendientes", "Reembolsos con trazabilidad"],
    demo: { href: "/admin/finanzas", label: "Ver finanzas" },
  },
  {
    id: "automation",
    name: "Automatizaciones",
    icon: Bot,
    who: "El equipo, sin esfuerzo extra",
    pitch: "Mensajes que hoy dependen de la memoria de alguien, enviados en el momento justo.",
    features: ["Confirmaciones y recordatorios", "Renovación de paquetes", "Listas de espera", "Reporte semanal"],
    demo: { href: "/admin/automatizaciones", label: "Explorar automatizaciones" },
  },
];

export function EcosystemSection() {
  const [active, setActive] = useState(modules[0]!.id);
  const current = modules.find((m) => m.id === active)!;
  const n = modules.length;
  const pos = (i: number) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    return { x: 50 + 39 * Math.cos(a), y: 50 + 39 * Math.sin(a) };
  };

  return (
    <Section
      id="solucion"
      index="02"
      eyebrow="Nuestra solución"
      title={<>Siete piezas, un solo sistema.</>}
      lead={<p>Cada módulo comparte la misma información. Una reservación hecha por una mamá desde su celular aparece al instante en el calendario, en finanzas y en el expediente del alumno. Selecciona un módulo para explorarlo.</p>}
    >
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div className="relative mx-auto aspect-square w-full max-w-[540px]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
            <circle cx="50" cy="50" r="39" fill="none" stroke="var(--kanu-line)" strokeWidth="0.3" strokeDasharray="1 1.2" />
            {modules.map((m, i) => {
              const p = pos(i);
              const on = m.id === active;
              return (
                <line
                  key={m.id}
                  x1="50"
                  y1="50"
                  x2={p.x}
                  y2={p.y}
                  stroke={on ? "var(--kanu-forest)" : "var(--kanu-line)"}
                  strokeWidth={on ? 0.6 : 0.35}
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>
          <div className="absolute left-1/2 top-1/2 grid size-[30%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-forest text-center text-cream shadow-[0_20px_50px_-20px_rgba(36,51,42,0.6)]">
            <div>
              <p className="font-display text-xl italic md:text-2xl">Kanu OS</p>
              <p className="mt-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-cream/70 md:text-[0.65rem]">Datos compartidos</p>
            </div>
          </div>
          <div role="group" aria-label="Módulos del ecosistema">
            {modules.map((m, i) => {
              const p = pos(i);
              const on = m.id === active;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(m.id)}
                  onMouseEnter={() => setActive(m.id)}
                  className="group absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-1.5 rounded-xl p-1 outline-none"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full border transition-all duration-300 md:size-14",
                      on ? "scale-110 border-forest bg-forest text-cream shadow-lg" : "border-line bg-paper text-forest group-hover:border-forest/50 group-focus-visible:ring-2 group-focus-visible:ring-forest",
                    )}
                  >
                    <m.icon className="size-4 md:size-5" aria-hidden />
                  </span>
                  <span className={cn("max-w-24 text-center text-[0.66rem] font-semibold leading-tight md:text-xs", on ? "text-ink" : "text-ink-soft")}>{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div aria-live="polite" className="min-h-[340px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl border border-line bg-paper p-7 md:p-9"
            >
              <p className="eyebrow">Para: {current.who}</p>
              <h3 className="mt-3 font-display text-3xl">{current.name}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{current.pitch}</p>
              <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {current.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-clay" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href={current.demo.href} className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline">
                {current.demo.label} <ArrowUpRight className="size-4" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}
