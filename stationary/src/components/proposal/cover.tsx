"use client";

import { ArrowDown, ArrowRight, Presentation } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Photo } from "@/components/brand/photo";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/config/studio";
import { cn } from "@/lib/utils";
import { useSlide } from "./section";

export function Cover({ next }: { next?: () => void }) {
  const slide = useSlide();
  return (
    <section id="portada" aria-label="Portada" className={cn("relative bg-ivory", slide ? "min-h-full" : "min-h-[calc(100svh-2.75rem)]")}>
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 pb-14 pt-10 md:grid-cols-12 md:px-10 md:pb-20 md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          className="flex flex-col justify-between md:col-span-6"
        >
          <div>
            <p className="eyebrow">Propuesta de transformación digital · Confidencial</p>
            <p className="mt-2 text-xs text-ink-soft">Preparada para {BRAND.fullName} · {BRAND.instagram}</p>
          </div>
          <div className="my-12 md:my-0">
            <h1 className="font-display text-[3.4rem] leading-[0.92] tracking-[-0.02em] sm:text-7xl lg:text-[6.6rem]">
              Stationary
              <br />
              <em className="font-light italic text-olive">Studio OS</em>
            </h1>
            <p className="mt-8 max-w-md text-pretty text-[1.05rem] leading-relaxed text-ink-soft">
              Una plataforma propia que reúne portafolio, reservaciones, galerías privadas y administración en un solo lugar, diseñada con el mismo cuidado que una buena fotografía.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {next ? (
              <Button size="lg" onClick={next}>
                Comenzar <ArrowRight />
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/presentacion">
                    <Presentation /> Modo presentación
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#diagnostico">
                    Leer la propuesta <ArrowDown />
                  </a>
                </Button>
              </>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative grid grid-cols-6 gap-3 md:col-span-6"
        >
          <Photo id="proposal-cover" ratio={4 / 5} className="col-span-4" priority />
          <div className="col-span-2 flex flex-col gap-3 pt-16">
            <Photo id="detail" ratio={3 / 4} />
            <Photo id="hero-portrait" ratio={3 / 4} />
          </div>
          <p className="col-span-6 mt-1 flex justify-between text-[0.7rem] text-ink-soft">
            <span>Imágenes: placeholders identificados, sustituibles por material de Stationary.</span>
            <span className="tabular">MMXXVI</span>
          </p>
        </motion.div>
      </div>

      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-y-6 border-t border-line px-5 py-6 text-sm md:grid-cols-5 md:px-10">
        {[
          ["01", "Propuesta"],
          ["02", "Sitio y portafolio"],
          ["03", "Portal de clientes"],
          ["04", "Galerías privadas"],
          ["05", "Back Office"],
        ].map(([n, t]) => (
          <div key={n} className="flex items-baseline gap-3">
            <span className="font-display text-xl text-taupe tabular">{n}</span>
            <span className="text-ink-soft">{t}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
