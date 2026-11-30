"use client";

import { ArrowDown, ArrowRight, CalendarCheck2, Check } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { commercial } from "@/config/commercial";
import { cn } from "@/lib/utils";
import { useIsSlide } from "./section";

export function ProposalHero({ onExplore }: { onExplore?: () => void }) {
  const slide = useIsSlide();
  return (
    <section id="portada" aria-labelledby="portada-title" className={cn("relative overflow-hidden", slide ? "py-10" : "pt-14 pb-20 md:pt-24 md:pb-28")}>
      <div className="paper-grain pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-forest/40" aria-hidden />
            Propuesta para {commercial.client} · {commercial.proposalDate}
          </p>
          <h1 id="portada-title" className="mt-6 font-display text-[3.4rem] leading-[0.95] text-forest md:text-[5.6rem]">
            Kanu <span className="italic text-ink">OS</span>
          </h1>
          <p className="mt-7 max-w-xl font-display text-[1.65rem] leading-[1.2] text-ink text-balance md:text-[2.1rem]">
            Una mejor experiencia para las familias. <span className="text-ink-soft">Una operación más sencilla para Kanu.</span>
          </p>
          <p className="mt-6 max-w-lg text-[1.02rem] leading-relaxed text-ink-soft">
            Un ecosistema digital propio que reúne página web, reservaciones, pagos, alumnos y seguimiento comercial en un mismo lugar, diseñado alrededor de cómo trabaja Kanu.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {onExplore ? (
              <Button size="lg" onClick={onExplore}>
                Explorar la propuesta <ArrowDown />
              </Button>
            ) : (
              <Button size="lg" asChild>
                <a href="#situacion">
                  Explorar la propuesta <ArrowDown />
                </a>
              </Button>
            )}
            <Button size="lg" variant="outline" asChild>
              <Link href="/portal">
                Probar la plataforma <ArrowRight />
              </Link>
            </Button>
          </div>
        </motion.div>

        <HeroComposition />
      </div>
    </section>
  );
}

function HeroComposition() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
      className="relative mx-auto aspect-[4/5] w-full max-w-[420px]"
      aria-hidden
    >
      <div className="absolute inset-[8%_6%_4%_10%] rounded-[44%_56%_48%_52%/52%_44%_56%_48%] bg-sage/45" />
      <div className="absolute right-[2%] top-[4%] size-24 rounded-full bg-sand/80" />
      <div className="absolute bottom-[10%] left-0 size-16 rounded-full bg-clay/80" />

      {/* Teléfono */}
      <div className="absolute left-[16%] top-[6%] w-[58%] rounded-[2.2rem] border-[6px] border-ink bg-paper p-3 shadow-[0_30px_60px_-25px_rgba(36,51,42,0.5)]">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/15" />
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.15em] text-ink-soft">Hola, Mariana</p>
        <p className="mt-1 font-display text-[1.05rem] leading-tight">Emma · 9 meses</p>
        <div className="mt-3 space-y-1.5">
          {[
            ["09:30", "Exploración sensorial", "2 lugares"],
            ["11:30", "Música y desarrollo", "Lista de espera"],
          ].map(([t, n, s], i) => (
            <div key={t} className={cn("rounded-xl px-2.5 py-2", i === 0 ? "bg-forest text-cream" : "bg-sage-soft")}>
              <div className="flex justify-between text-[0.58rem] font-semibold opacity-80">
                <span>{t}</span>
                <span>{s}</span>
              </div>
              <p className="text-[0.72rem] font-semibold">{n}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-sand-soft p-2.5">
          <p className="text-[0.58rem] font-semibold text-ink-soft">Paquete 8 clases</p>
          <div className="mt-1.5 h-1 rounded-full bg-forest/15">
            <div className="h-full w-[62%] rounded-full bg-forest" />
          </div>
          <p className="mt-1 text-[0.58rem] text-ink-soft">5 clases disponibles</p>
        </div>
      </div>

      {/* Tarjeta admin */}
      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="absolute bottom-[8%] right-0 w-[52%] rounded-2xl border border-line bg-paper p-3.5 shadow-[0_24px_50px_-24px_rgba(36,51,42,0.45)]"
      >
        <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-ink-soft">Back Office</p>
        <p className="mt-1 font-display text-2xl">78%</p>
        <p className="text-[0.62rem] text-ink-soft">Ocupación de la semana</p>
        <div className="mt-2 flex h-8 items-end gap-1">
          {[40, 62, 55, 78, 70, 88].map((h, i) => (
            <div key={i} className="flex-1 rounded-sm bg-sage" style={{ height: `${h}%` }} />
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ x: -10, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="absolute left-0 top-[64%] flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-3.5 shadow-lg"
      >
        <span className="grid size-7 place-items-center rounded-full bg-forest text-cream">
          <Check className="size-3.5" />
        </span>
        <span className="text-[0.7rem] font-semibold">Reserva confirmada</span>
      </motion.div>
      <motion.div
        initial={{ x: 10, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="absolute right-0 top-[20%] flex items-center gap-2 rounded-full bg-clay py-1.5 pl-2 pr-3.5 shadow-lg"
      >
        <CalendarCheck2 className="size-3.5" />
        <span className="text-[0.7rem] font-semibold">Pago simulado</span>
      </motion.div>
    </motion.div>
  );
}
