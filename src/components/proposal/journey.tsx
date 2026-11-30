"use client";

import { Check, CreditCard, Heart, MessageCircle, Pause, Play, Search, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Section } from "./section";

const steps = [
  { id: "ig", title: "Descubre a Kanu", body: "Ve una publicación en Instagram y toca el enlace del perfil." },
  { id: "web", title: "Conoce la propuesta", body: "Llega a una página clara, pensada para celular, con programas por edad." },
  { id: "age", title: "Encuentra su programa", body: "Indica la edad de su bebé y ve solo las clases que le corresponden." },
  { id: "slot", title: "Elige horario", body: "Ve cupos reales y elige el horario que le acomoda." },
  { id: "pay", title: "Paga en línea", body: "Paga la clase o usa un crédito de su paquete, sin transferencias ni capturas." },
  { id: "confirm", title: "Recibe confirmación", body: "Confirmación inmediata y recordatorio un día antes, automáticos." },
  { id: "class", title: "Vive la clase", body: "La recepción registra la asistencia con un toque." },
  { id: "pkg", title: "Se queda", body: "Contrata un paquete desde el portal y el CRM marca la conversión." },
] as const;

type StepId = (typeof steps)[number]["id"];

function Screen({ id }: { id: StepId }) {
  const row = "rounded-xl bg-sage-soft px-3 py-2.5 text-[0.72rem]";
  switch (id) {
    case "ig":
      return (
        <div>
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-full bg-gradient-to-br from-clay to-sand p-0.5">
              <div className="size-full rounded-full bg-paper" />
            </div>
            <p className="text-[0.72rem] font-bold">kanu.center</p>
          </div>
          <div className="mt-3 aspect-[5/4] rounded-xl bg-sand-soft p-4">
            <div className="grid h-full place-items-center rounded-lg bg-sage/50 font-display text-lg italic text-forest">Crecer jugando</div>
          </div>
          <div className="mt-2.5 flex gap-3 text-ink-soft">
            <Heart className="size-4" />
            <MessageCircle className="size-4" />
          </div>
          <p className="mt-2 rounded-lg bg-forest/90 px-3 py-2 text-center text-[0.7rem] font-semibold text-cream">Enlace en el perfil → kanu.center</p>
        </div>
      );
    case "web":
      return (
        <div>
          <p className="font-display text-[1.35rem] leading-tight">Crecer juntos, desde el primer día.</p>
          <p className="mt-2 text-[0.7rem] text-ink-soft">Estimulación temprana de 3 meses a 5 años.</p>
          <div className="mt-4 h-24 rounded-xl bg-sage/50" />
          <div className="mt-4 rounded-full bg-forest py-2 text-center text-[0.72rem] font-semibold text-cream">Reservar clase muestra</div>
        </div>
      );
    case "age":
      return (
        <div>
          <p className="text-[0.7rem] font-semibold text-ink-soft">Edad de tu bebé</p>
          <div className="mt-2 flex items-center justify-between rounded-xl border border-line px-3 py-2 text-[0.8rem] font-semibold">
            9 meses <Search className="size-3.5 text-ink-soft" />
          </div>
          <p className="mt-4 text-[0.7rem] font-semibold text-ink-soft">Programas recomendados</p>
          <div className="mt-2 space-y-2">
            <div className={cn(row, "bg-forest text-cream")}>Exploración sensorial · 3–12 m</div>
            <div className={row}>Música y desarrollo · 6–36 m</div>
          </div>
        </div>
      );
    case "slot":
      return (
        <div>
          <div className="flex gap-1.5">
            {["Lun", "Mar", "Mié", "Jue"].map((d, i) => (
              <div key={d} className={cn("flex-1 rounded-lg py-1.5 text-center text-[0.62rem] font-semibold", i === 1 ? "bg-forest text-cream" : "bg-sage-soft")}>{d}</div>
            ))}
          </div>
          <div className="mt-3 space-y-2">
            <div className={cn(row, "flex justify-between")}><span>09:30</span><span className="font-semibold">3 lugares</span></div>
            <div className={cn(row, "flex justify-between border-2 border-forest bg-paper")}><span>10:30</span><span className="font-semibold">1 lugar</span></div>
            <div className={cn(row, "flex justify-between opacity-60")}><span>11:30</span><span>Llena</span></div>
          </div>
        </div>
      );
    case "pay":
      return (
        <div>
          <p className="text-[0.7rem] font-semibold text-ink-soft">Resumen</p>
          <p className="mt-1 font-display text-lg">Clase muestra</p>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-[0.75rem]">
            <CreditCard className="size-4 text-forest" /> •••• 4242
          </div>
          <div className="mt-3 flex justify-between text-[0.75rem]"><span>Total</span><span className="font-bold">$200</span></div>
          <div className="mt-4 rounded-full bg-forest py-2 text-center text-[0.72rem] font-semibold text-cream">Pagar</div>
        </div>
      );
    case "confirm":
      return (
        <div className="space-y-2.5">
          <div className="ml-auto w-[85%] rounded-2xl rounded-tr-sm bg-sage-soft p-3 text-[0.72rem] leading-snug">Hola Mariana, confirmamos la clase de Emma el martes a las 10:30 en Sala Bosque.</div>
          <div className="ml-auto w-[85%] rounded-2xl rounded-tr-sm bg-sage-soft p-3 text-[0.72rem] leading-snug">Recordatorio: mañana es la clase de Emma. ¡Las esperamos!</div>
          <p className="text-center text-[0.6rem] text-ink-soft">Mensajes automáticos</p>
        </div>
      );
    case "class":
      return (
        <div>
          <p className="text-[0.7rem] font-semibold text-ink-soft">Recepción · 10:30</p>
          <div className="mt-2 space-y-1.5">
            {["Emma", "Leo", "Valentina"].map((n, i) => (
              <div key={n} className={cn(row, "flex items-center justify-between")}>
                {n}
                <span className={cn("grid size-5 place-items-center rounded-full", i < 2 ? "bg-forest text-cream" : "border border-forest/30")}>{i < 2 ? <Check className="size-3" /> : null}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case "pkg":
      return (
        <div>
          <p className="text-[0.7rem] font-semibold text-ink-soft">Paquetes</p>
          <div className="mt-2 rounded-xl border-2 border-forest p-3">
            <p className="font-display text-base">8 clases</p>
            <p className="text-[0.68rem] text-ink-soft">Vigencia 45 días</p>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-sand-soft p-3 text-[0.7rem]">
            <Sparkles className="size-4 text-forest" /> CRM: prospecto convertido
          </div>
        </div>
      );
  }
}

export function JourneySection() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % steps.length), 3200);
    return () => clearInterval(t);
  }, [playing]);

  const step = steps[index]!;

  return (
    <Section
      id="familias"
      index="04"
      eyebrow="Experiencia de las familias"
      title={<>De Instagram a la clase, sin un solo mensaje de ida y vuelta.</>}
      lead={<p>Este es el recorrido completo de una familia nueva. Recórrelo paso a paso o reprodúcelo.</p>}
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-semibold hover:border-forest/40"
            >
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {playing ? "Pausar" : "Reproducir recorrido"}
            </button>
            <span className="text-sm text-ink-soft tabular">
              Paso {index + 1} de {steps.length}
            </span>
          </div>
          <ol className="relative space-y-1 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-line">
            {steps.map((s, i) => {
              const on = i === index;
              const done = i < index;
              return (
                <li key={s.id} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIndex(i);
                      setPlaying(false);
                    }}
                    aria-current={on ? "step" : undefined}
                    className={cn("flex w-full cursor-pointer items-start gap-4 rounded-xl py-2.5 pl-0 pr-3 text-left transition", on ? "" : "hover:bg-paper/60")}
                  >
                    <span
                      className={cn(
                        "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold transition tabular",
                        on ? "border-forest bg-forest text-cream" : done ? "border-sage bg-sage-soft text-forest" : "border-line bg-cream text-ink-soft",
                      )}
                    >
                      {done ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    <span className="pt-1">
                      <span className={cn("block font-semibold", on ? "text-ink" : "text-ink-soft")}>{s.title}</span>
                      <AnimatePresence initial={false}>
                        {on ? (
                          <motion.span
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="block overflow-hidden text-sm leading-relaxed text-ink-soft"
                          >
                            <span className="block pt-1">{s.body}</span>
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="mx-auto w-[280px] rounded-[2.4rem] border-[7px] border-ink bg-paper p-4 shadow-[0_30px_70px_-30px_rgba(36,51,42,0.55)]" aria-live="polite">
            <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-ink/15" aria-hidden />
            <div className="h-[330px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div key={step.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                  <p className="sr-only">Pantalla ilustrativa: {step.title}</p>
                  <Screen id={step.id} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-forest/10" aria-hidden>
              <div className="h-full bg-forest transition-[width] duration-500" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
