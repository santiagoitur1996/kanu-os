"use client";

import { ArrowUpRight, Building2, Globe, Images, Smartphone, Workflow } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Chapter } from "./section";

const NODES = [
  {
    id: "sitio",
    label: "Sitio y portafolio",
    icon: Globe,
    href: "/sitio",
    x: 50,
    y: 8,
    body: "La vitrina del estudio: portafolio por categorías, servicios, paquetes, disponibilidad y preguntas frecuentes. Cada visita puede convertirse en una reservación.",
    writes: ["Prospectos", "Solicitudes de contacto"],
    reads: ["Catálogo", "Disponibilidad"],
  },
  {
    id: "portal",
    label: "Portal de clientes",
    icon: Smartphone,
    href: "/portal",
    x: 92,
    y: 40,
    body: "Reservación en línea, anticipo, contrato, saldos, instrucciones de preparación y estado del proyecto, todo desde el teléfono.",
    writes: ["Reservaciones", "Pagos", "Contratos"],
    reads: ["Agenda", "Catálogo", "Proyectos"],
  },
  {
    id: "galerias",
    label: "Galerías privadas",
    icon: Images,
    href: "/galerias",
    x: 76,
    y: 90,
    body: "Galerías con favoritas, selección guiada, compra de fotografías adicionales, álbumes e impresiones, y descarga de archivos finales.",
    writes: ["Selección", "Ventas adicionales", "Pedidos"],
    reads: ["Proyectos", "Paquete contratado"],
  },
  {
    id: "admin",
    label: "Back Office",
    icon: Building2,
    href: "/admin",
    x: 24,
    y: 90,
    body: "Dashboard, CRM, agenda, pipeline de producción, expedientes, finanzas y catálogo. Una sola fuente de verdad para el equipo.",
    writes: ["Catálogo", "Agenda", "Etapas de proyecto"],
    reads: ["Todo"],
  },
  {
    id: "auto",
    label: "Automatizaciones",
    icon: Workflow,
    href: "/admin/automatizaciones",
    x: 8,
    y: 40,
    body: "Seguimiento comercial, recordatorios de sesión, avisos de galería, entrega y campañas de temporada, sin depender de la memoria del equipo.",
    writes: ["Mensajes", "Tareas"],
    reads: ["Eventos de todo el sistema"],
  },
] as const;

export function Ecosystem() {
  const [active, setActive] = useState<(typeof NODES)[number]["id"]>("portal");
  const node = NODES.find((n) => n.id === active)!;
  return (
    <Chapter
      id="ecosistema"
      number={3}
      eyebrow="Ecosistema"
      title={<>Cinco experiencias, <em className="italic text-olive">una sola fuente de verdad</em>.</>}
      intro="Cada pieza lee y escribe sobre los mismos datos. Una reservación en el portal aparece al instante en la agenda, el proyecto, las finanzas y los indicadores."
      wide
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="relative mx-auto aspect-square w-full max-w-[560px] lg:col-span-7">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
            <circle cx="50" cy="50" r="38" fill="none" stroke="var(--st-line)" strokeWidth=".25" />
            <circle cx="50" cy="50" r="24" fill="none" stroke="var(--st-line)" strokeWidth=".25" strokeDasharray="1 1.2" />
            {NODES.map((n) => (
              <line
                key={n.id}
                x1="50"
                y1="50"
                x2={n.x}
                y2={n.y}
                stroke={n.id === active ? "var(--st-olive)" : "var(--st-line)"}
                strokeWidth={n.id === active ? 0.5 : 0.3}
                className="transition-all duration-500"
              />
            ))}
            {NODES.map((n) =>
              n.id === active ? (
                <motion.circle key={`p-${n.id}`} r="0.9" fill="var(--st-olive)" initial={{ cx: n.x, cy: n.y }} animate={{ cx: [n.x, 50, n.x], cy: [n.y, 50, n.y] }} transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }} />
              ) : null,
            )}
          </svg>
          <div className="absolute left-1/2 top-1/2 flex size-[34%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-charcoal p-4 text-center text-ivory">
            <span className="font-display text-xl leading-none md:text-3xl">Studio OS</span>
            <span className="mt-2 text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-ivory/60 md:text-[0.6rem]">Datos compartidos</span>
          </div>
          {NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActive(n.id)}
              aria-pressed={n.id === active}
              className={cn(
                "absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-2 text-center transition",
                n.id === active ? "text-ink" : "text-ink-soft hover:text-ink",
              )}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <span className={cn("grid size-11 place-items-center rounded-full border bg-ivory transition md:size-14", n.id === active ? "border-ink bg-ink text-ivory" : "border-ink/20")}>
                <n.icon className="size-4 md:size-5" />
              </span>
              <span className="w-24 text-[0.68rem] font-semibold leading-tight md:text-xs">{n.label}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-5 lg:pt-10">
          <AnimatePresence mode="wait">
            <motion.div key={node.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              <p className="eyebrow">Experiencia</p>
              <h3 className="mt-3 font-display text-4xl md:text-5xl">{node.label}</h3>
              <p className="mt-5 text-pretty leading-relaxed text-ink-soft">{node.body}</p>
              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 text-sm">
                <div>
                  <dt className="eyebrow">Escribe</dt>
                  <dd className="mt-2 space-y-1">{node.writes.map((w) => <p key={w}>{w}</p>)}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Consulta</dt>
                  <dd className="mt-2 space-y-1">{node.reads.map((w) => <p key={w}>{w}</p>)}</dd>
                </div>
              </dl>
              <Link href={node.href} className="mt-8 inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-semibold">
                Abrir la demostración <ArrowUpRight className="size-4" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Chapter>
  );
}
