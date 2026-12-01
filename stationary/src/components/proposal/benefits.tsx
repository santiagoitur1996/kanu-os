"use client";

import { useState } from "react";
import { ROADMAP } from "@/config/commercial";
import { cn } from "@/lib/utils";
import { Chapter, Reveal } from "./section";

const COMMERCIAL = [
  ["Más reservaciones directas", "Paquetes, precios y disponibilidad visibles convierten el interés de Instagram en reservaciones confirmadas."],
  ["Ticket promedio más alto", "Extras al reservar, fotografías adicionales, álbumes e impresiones dentro de la galería."],
  ["Clientes que regresan", "Aniversarios, campañas de temporada y seguimiento automático."],
  ["Una marca más sólida", "Un sitio editorial a la altura del trabajo fotográfico."],
];
const ADMIN = [
  ["Menos mensajes repetitivos", "Las respuestas frecuentes, cotizaciones y confirmaciones dejan de depender del chat."],
  ["Cero dobles reservas", "La agenda considera duración, intervalos, espacios y fotógrafas."],
  ["Cobros conciliados", "Anticipos, saldos, reembolsos y ventas adicionales en un solo lugar."],
  ["Visión del negocio", "Indicadores, pipeline de producción y rentabilidad por tipo de sesión."],
];

export function Benefits() {
  return (
    <Chapter id="beneficios" number={7} eyebrow="Beneficios" title={<>Más tiempo para fotografiar, <em className="italic text-olive">menos para administrar</em>.</>}>
      <div className="grid gap-16 md:grid-cols-2">
        {[
          ["Comerciales", COMMERCIAL],
          ["Administrativos", ADMIN],
        ].map(([title, list]) => (
          <div key={title as string}>
            <p className="eyebrow border-b border-ink pb-3">{title as string}</p>
            <ul>
              {(list as string[][]).map(([t, d], i) => (
                <Reveal key={t} delay={i * 0.05}>
                  <li className="grid grid-cols-[2.5rem_1fr] border-b border-line py-6">
                    <span className="font-display text-xl text-taupe tabular">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="font-display text-[1.7rem] leading-tight">{t}</p>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Chapter>
  );
}

export function Roadmap() {
  const [open, setOpen] = useState(0);
  return (
    <Chapter
      id="roadmap"
      number={8}
      eyebrow="Roadmap"
      tone="paper"
      title={<>Seis meses, <em className="italic text-olive">entregas mensuales</em>.</>}
      intro="Cada mes termina con algo que Stationary puede usar. El orden se ajusta tras el diagnóstico."
      wide
    >
      <div className="grid gap-px bg-line md:grid-cols-6">
        {ROADMAP.map((m, i) => (
          <button
            key={m.month}
            type="button"
            onClick={() => setOpen(i)}
            aria-expanded={open === i}
            className={cn("flex min-h-64 cursor-pointer flex-col bg-paper p-5 text-left transition", open === i ? "bg-charcoal text-ivory" : "hover:bg-sand-soft")}
          >
            <span className={cn("eyebrow", open === i && "text-ivory/55")}>Mes {m.month}</span>
            <span className="mt-3 font-display text-2xl leading-tight">{m.title}</span>
            <ul className={cn("mt-4 space-y-1.5 text-[0.78rem] leading-snug", open === i ? "text-ivory/75" : "text-ink-soft")}>
              {m.items.map((it) => (
                <li key={it}>— {it}</li>
              ))}
            </ul>
            <span className={cn("mt-auto pt-6 text-[0.7rem] font-semibold uppercase tracking-[0.14em]", open === i ? "text-sand" : "text-olive")}>Entregable: {m.deliverable}</span>
          </button>
        ))}
      </div>
    </Chapter>
  );
}
