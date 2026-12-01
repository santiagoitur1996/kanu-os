"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Analysis, BeforeAfter, Cover, DirectSales, Ecosystem, International, Opportunities, TradeProgram } from "./chapters-a";
import { Closing, PersonalizationDemo, Pricing, ProductionControl, Roadmap, Simulator } from "./chapters-b";

export const CHAPTERS = [
  { id: "portada", title: "Portada", C: Cover },
  { id: "analisis", title: "Análisis del negocio", C: Analysis },
  { id: "oportunidades", title: "Oportunidades", C: Opportunities },
  { id: "antes-despues", title: "Antes y después", C: BeforeAfter },
  { id: "ecosistema", title: "Ecosistema", C: Ecosystem },
  { id: "venta-directa", title: "Venta directa", C: DirectSales },
  { id: "internacional", title: "Internacionalización", C: International },
  { id: "distribuidores", title: "Distribuidores", C: TradeProgram },
  { id: "personalizacion", title: "Personalización", C: PersonalizationDemo },
  { id: "produccion", title: "Producción", C: ProductionControl },
  { id: "roadmap", title: "Roadmap", C: Roadmap },
  { id: "simulador", title: "Simulador", C: Simulator },
  { id: "inversion", title: "Propuesta económica", C: Pricing },
  { id: "cierre", title: "Accesos a la demo", C: Closing },
] as const;

export function Proposal() {
  const [active, setActive] = useState("portada");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.2, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? window.scrollY / h : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="relative">
      <div className="fixed inset-x-0 top-10 z-40 h-px bg-transparent" aria-hidden>
        <div className="h-full bg-petrol transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>
      <nav aria-label="Capítulos de la propuesta" className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
        <ol className="space-y-1.5">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className="group flex items-center justify-end gap-3" aria-current={active === c.id ? "true" : undefined}>
                <span className={cn("text-[0.65rem] uppercase tracking-[0.14em] transition", active === c.id ? "text-charcoal" : "text-ink-soft", "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")}>
                  {String(i).padStart(2, "0")} · {c.title}
                </span>
                <span className={cn("h-px transition-all", active === c.id ? "w-8 bg-charcoal" : "w-4 bg-line-strong group-hover:w-6")} />
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {CHAPTERS.map(({ id, C }) => (
        <C key={id} />
      ))}
      <footer className="border-t border-line bg-ivory">
        <p className="mx-auto max-w-[1320px] px-5 py-8 text-xs leading-relaxed text-ink-soft md:px-10">
          Propuesta y demostración comercial preparadas para Iturbide Herrera Studio. Datos, clientes, distribuidores y métricas son ficticios; precios de catálogo como referencia del rango publicado en Etsy; escenarios financieros hipotéticos. Las imágenes provisionales deben sustituirse por fotografías originales autorizadas.
        </p>
      </footer>
    </div>
  );
}
