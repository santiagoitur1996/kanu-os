"use client";

import { ArrowRight, AtSign, CalendarHeart, Clock, Info, MapPin, MessageCircle, Smartphone, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { KanuMark } from "@/components/brand/logo";
import { MediaFrame } from "@/components/brand/media-frame";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { commercial } from "@/config/commercial";
import { instructors, plans, policies, programs, weeklyTemplate } from "@/config/demo";
import { cn, initials, money } from "@/lib/utils";
import { TrialDialog } from "./trial-dialog";

const ageGroups = [
  { id: "baby", label: "3 – 12 meses", months: 8 },
  { id: "toddler", label: "1 – 2 años", months: 18 },
  { id: "two", label: "2 – 3 años", months: 30 },
  { id: "three", label: "3 – 5 años", months: 44 },
];

const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

function ageRange(min: number, max: number) {
  const f = (m: number) => (m < 24 ? `${m} m` : `${Math.round(m / 12)} años`);
  return `${f(min)} – ${f(max)}`;
}

function Illustrative({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-clay-soft px-2 py-0.5 text-[0.65rem] font-semibold text-ink", className)}>
      <Info className="size-3" aria-hidden /> Contenido ilustrativo
    </span>
  );
}

export function SitePage() {
  const [trialOpen, setTrialOpen] = useState(false);
  const [trialProgram, setTrialProgram] = useState<string | undefined>();
  const [age, setAge] = useState(ageGroups[0]!.id);
  const [scheduleFilter, setScheduleFilter] = useState<string | null>(null);
  const months = ageGroups.find((g) => g.id === age)!.months;

  const openTrial = (programId?: string) => {
    setTrialProgram(programId);
    setTrialOpen(true);
  };

  const times = [...new Set(weeklyTemplate.map((t) => t.time))].sort();

  return (
    <div className="bg-paper">
      <div className="border-b border-line bg-sand-soft px-4 py-2 text-center text-xs text-ink">
        <strong>Propuesta visual del nuevo sitio de Kanu.</strong> Programas, precios, textos y horarios son ilustrativos y están pendientes de validación.
      </div>

      <header className="sticky top-14 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:px-8">
          <a href="#inicio" className="flex items-center gap-2">
            <KanuMark />
            <span className="font-display text-xl italic text-forest">kanu</span>
            <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-ink-soft">center</span>
          </a>
          <nav aria-label="Secciones del sitio" className="hidden flex-1 lg:block">
            <ul className="flex items-center justify-center gap-6 text-sm text-ink-soft">
              {[
                ["#programas", "Programas"],
                ["#instalaciones", "Instalaciones"],
                ["#especialistas", "Equipo"],
                ["#horarios", "Horarios"],
                ["#paquetes", "Paquetes"],
                ["#preguntas", "Preguntas"],
                ["#contacto", "Contacto"],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={h} className="transition hover:text-ink">{l}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/portal">
                <Smartphone /> Portal de padres
              </Link>
            </Button>
            <Button size="sm" onClick={() => openTrial()}>
              Reservar clase
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section id="inicio" className="scroll-mt-32">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Estimulación temprana · 3 meses a 5 años</p>
              <h1 className="mt-5 font-display text-[3rem] leading-[0.98] text-ink text-balance md:text-[4.4rem]">
                Crecer juntos, <em className="text-forest">desde el primer día.</em>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
                Clases en grupos pequeños donde tu bebé explora, se mueve y descubre, siempre acompañado por ti y por especialistas en desarrollo infantil.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={() => openTrial()}>
                  <CalendarHeart /> Reservar clase muestra
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#programas">Ver programas</a>
                </Button>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 text-sm">
                {[
                  ["5", "programas por edad"],
                  ["6–10", "niños por grupo"],
                  [money(policies.trialClassPrice), "clase muestra"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <dt className="sr-only">{l}</dt>
                    <dd className="font-display text-2xl text-forest">{v}</dd>
                    <dd className="text-xs text-ink-soft">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <MediaFrame mediaKey="hero" scene="play" alt="Bebé jugando con bloques en una sala de Kanu" className="aspect-[4/5] w-full lg:aspect-[5/6]" priority />
          </div>
        </section>

        {/* Programas */}
        <section id="programas" className="scroll-mt-32 bg-cream py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Programas por edad</p>
                <h2 className="mt-3 max-w-xl font-display text-4xl leading-tight md:text-5xl">Una clase para cada etapa.</h2>
              </div>
              <Illustrative />
            </div>
            <div className="mt-8" role="radiogroup" aria-label="Edad de tu hijo(a)">
              <p className="mb-3 text-sm font-semibold">¿Qué edad tiene tu hijo(a)?</p>
              <div className="flex flex-wrap gap-2">
                {ageGroups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="radio"
                    aria-checked={age === g.id}
                    onClick={() => setAge(g.id)}
                    className={cn(
                      "h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition",
                      age === g.id ? "border-forest bg-forest text-cream" : "border-line bg-paper hover:border-forest/40",
                    )}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {programs.map((p) => {
                const fits = months >= p.minMonths && months <= p.maxMonths;
                return (
                  <li key={p.id} className={cn("grid gap-4 py-7 transition-opacity md:grid-cols-12 md:items-center", !fits && "opacity-40")}>
                    <div className="md:col-span-4">
                      <p className="text-xs font-semibold text-ink-soft">{ageRange(p.minMonths, p.maxMonths)} · {p.durationMin} min</p>
                      <h3 className="mt-1 font-display text-2xl">{p.name}</h3>
                    </div>
                    <p className="text-ink-soft md:col-span-4">{p.summary}</p>
                    <ul className="flex flex-wrap gap-1.5 md:col-span-2">
                      {p.focus.map((f) => (
                        <li key={f} className="rounded-full bg-sage-soft px-2.5 py-1 text-[0.7rem] font-semibold text-forest">{f}</li>
                      ))}
                    </ul>
                    <div className="md:col-span-2 md:text-right">
                      <Button size="sm" variant={fits ? "default" : "outline"} onClick={() => openTrial(p.id)} aria-label={`Reservar clase muestra de ${p.name}`}>
                        Clase muestra
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Beneficios */}
        <section className="py-20 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 md:px-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Por qué estimulación temprana</p>
              <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Los primeros años construyen la base de todo lo demás.</h2>
              <Illustrative className="mt-5" />
            </div>
            <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
              {[
                ["Movimiento", "Gatear, trepar y equilibrarse fortalece el cuerpo y la confianza para explorar."],
                ["Lenguaje", "Canciones, ritmos y juego compartido estimulan la comunicación desde antes de hablar."],
                ["Emociones", "Convivir en grupo ayuda a reconocer y expresar lo que sienten, a su ritmo."],
                ["Vínculo", "Compartir la clase contigo convierte el juego en un momento de conexión."],
              ].map(([t, b], i) => (
                <li key={t}>
                  <span className="font-display text-sm text-clay tabular">0{i + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold">{t}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{b}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Instalaciones */}
        <section id="instalaciones" className="scroll-mt-32 bg-cream py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <p className="eyebrow">Instalaciones</p>
            <h2 className="mt-3 max-w-xl font-display text-4xl leading-tight md:text-5xl">Espacios pensados a su altura.</h2>
            <p className="mt-4 max-w-xl text-ink-soft">Las imágenes son ilustraciones de referencia. En la versión final se usarán fotografías reales de las instalaciones de Kanu.</p>
            <div className="mt-10 grid gap-4 md:grid-cols-3 md:grid-rows-2">
              <MediaFrame mediaKey="salaBosque" scene="room" alt="Sala Bosque" className="aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto" />
              <MediaFrame mediaKey="salaSol" scene="music" alt="Sala Sol" className="aspect-[4/3]" />
              <MediaFrame mediaKey="salaArena" scene="garden" alt="Sala Arena" className="aspect-[4/3]" />
            </div>
            <ul className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
              {[
                ["Sala Bosque", "Estímulos sensoriales y gateo."],
                ["Sala Arena", "Circuitos de psicomotricidad."],
                ["Sala Sol", "Música, arte y juego simbólico."],
              ].map(([t, b]) => (
                <li key={t}>
                  <p className="font-semibold">{t}</p>
                  <p className="text-ink-soft">{b}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Especialistas */}
        <section id="especialistas" className="scroll-mt-32 py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Especialistas</p>
                <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Un equipo que acompaña.</h2>
              </div>
              <span className="text-xs text-ink-soft">Perfiles ficticios de ejemplo</span>
            </div>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {instructors.map((ins, i) => (
                <li key={ins.id}>
                  <div className={cn("grid aspect-square place-items-center rounded-2xl font-display text-5xl italic", ["bg-sage-soft text-forest", "bg-clay-soft text-ink", "bg-sand-soft text-ink", "bg-forest text-cream"][i % 4])} aria-hidden>
                    {initials(ins.name)}
                  </div>
                  <p className="mt-4 font-semibold">{ins.name}</p>
                  <p className="text-sm text-ink-soft">{ins.specialty}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Horarios */}
        <section id="horarios" className="scroll-mt-32 bg-cream py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Horarios</p>
                <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Semana tipo.</h2>
                <p className="mt-3 max-w-lg text-ink-soft">Los cupos en tiempo real se consultan en el portal de padres o al reservar tu clase muestra.</p>
              </div>
              <Illustrative />
            </div>
            <div className="mt-8 flex flex-wrap gap-2" aria-label="Filtrar por programa">
              <button type="button" aria-pressed={!scheduleFilter} onClick={() => setScheduleFilter(null)} className={cn("h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold", !scheduleFilter ? "border-forest bg-forest text-cream" : "border-line bg-paper")}>Todos</button>
              {programs.map((p) => (
                <button key={p.id} type="button" aria-pressed={scheduleFilter === p.id} onClick={() => setScheduleFilter(p.id)} className={cn("h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold", scheduleFilter === p.id ? "border-forest bg-forest text-cream" : "border-line bg-paper")}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-paper">
              <table className="w-full min-w-[760px] text-sm">
                <caption className="sr-only">Horario semanal ilustrativo</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="w-20 px-4 py-3 text-left text-xs font-semibold text-ink-soft">Hora</th>
                    {WEEKDAYS.map((d) => (
                      <th key={d} scope="col" className="px-3 py-3 text-left text-xs font-semibold text-ink-soft">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {times.map((t) => (
                    <tr key={t} className="border-b border-line last:border-0">
                      <th scope="row" className="px-4 py-3 text-left font-semibold tabular">{t}</th>
                      {WEEKDAYS.map((_, i) => {
                        const slot = weeklyTemplate.find((s) => s.time === t && s.weekdays.includes(i + 1));
                        const p = slot ? programs.find((x) => x.id === slot.programId) : undefined;
                        const show = p && (!scheduleFilter || scheduleFilter === p.id);
                        return (
                          <td key={i} className="px-2 py-2 align-top">
                            {show ? (
                              <div className={cn("rounded-lg px-2.5 py-2 text-xs", { sage: "bg-sage-soft", clay: "bg-clay-soft", sand: "bg-sand-soft", forest: "bg-forest text-cream" }[p.tone])}>
                                <p className="font-semibold leading-tight">{p.name}</p>
                                <p className="mt-0.5 opacity-75">{slot!.room}</p>
                              </div>
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Paquetes */}
        <section id="paquetes" className="scroll-mt-32 py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Paquetes</p>
                <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Elige cómo quieres venir.</h2>
              </div>
              <Illustrative />
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-line p-6">
                <p className="font-semibold">Clase muestra</p>
                <p className="mt-3 font-display text-4xl">{money(policies.trialClassPrice)}</p>
                <p className="mt-2 text-sm text-ink-soft">Para conocernos sin compromiso.</p>
                <Button className="mt-6 w-full" onClick={() => openTrial()}>Reservar</Button>
              </div>
              {plans.map((p) => (
                <div key={p.id} className={cn("relative rounded-2xl p-6", p.featured ? "bg-forest text-cream" : "border border-line")}>
                  {p.featured ? <span className="absolute right-5 top-5 rounded-full bg-sand px-2 py-0.5 text-[0.65rem] font-bold text-ink">Más elegido</span> : null}
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-3 font-display text-4xl">{money(p.price)}</p>
                  <p className={cn("mt-2 text-sm", p.featured ? "text-cream/75" : "text-ink-soft")}>
                    {money(p.price / p.credits)} por clase · vigencia {p.validityDays} días
                  </p>
                  <p className={cn("mt-3 text-sm", p.featured ? "text-cream/90" : "text-ink-soft")}>{p.description}</p>
                  <Button className="mt-6 w-full" variant={p.featured ? "clay" : "outline"} asChild>
                    <Link href="/portal">Comprar en el portal</Link>
                  </Button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-ink-soft">Clase suelta: {money(policies.singleClassPrice)}. Cancelación sin costo hasta {policies.cancelWindowHours} horas antes.</p>
          </div>
        </section>

        {/* FAQ */}
        <section id="preguntas" className="scroll-mt-32 bg-cream py-20 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 md:px-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Preguntas frecuentes</p>
              <h2 className="mt-3 font-display text-4xl leading-tight">Lo que suelen preguntarnos.</h2>
              <Illustrative className="mt-5" />
            </div>
            <Accordion type="single" collapsible className="border-t border-line lg:col-span-8">
              {[
                ["¿Desde qué edad pueden asistir?", "Desde los 3 meses. Cada programa tiene un rango de edad para que el grupo comparta etapa de desarrollo."],
                ["¿Tengo que entrar a la clase?", "En los programas para bebés, sí: mamá, papá o un adulto de confianza participa en la clase. A partir de los 2 años los pequeños pueden integrarse de forma gradual."],
                ["¿Qué pasa si no podemos asistir?", `Puedes cancelar o reprogramar desde el portal hasta ${policies.cancelWindowHours} horas antes y la clase regresa a tu paquete.`],
                ["¿Qué pasa si la clase está llena?", "Puedes unirte a la lista de espera. Si se libera un lugar, te avisamos automáticamente."],
                ["¿Cómo pago?", "En línea con tarjeta desde el portal de padres, o en recepción."],
                ["¿Qué debemos llevar?", "Ropa cómoda, calcetas antiderrapantes y una muda de cambio."],
              ].map(([q, a], i) => (
                <AccordionItem key={q} value={`q${i}`}>
                  <AccordionTrigger>{q}</AccordionTrigger>
                  <AccordionContent>{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Contacto */}
        <section id="contacto" className="scroll-mt-32 py-20 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 md:px-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Contacto</p>
              <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Ven a conocernos.</h2>
              <ul className="mt-8 space-y-5">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 text-forest" aria-hidden />
                  <span><span className="block font-semibold">Dirección</span><span className="text-ink-soft">Por confirmar con Kanu</span></span>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-5 text-forest" aria-hidden />
                  <span><span className="block font-semibold">Horario de atención</span><span className="text-ink-soft">Lunes a sábado (ilustrativo)</span></span>
                </li>
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 size-5 text-forest" aria-hidden />
                  <span><span className="block font-semibold">WhatsApp</span><span className="text-ink-soft">Número por confirmar</span></span>
                </li>
                <li className="flex gap-3">
                  <AtSign className="mt-0.5 size-5 text-forest" aria-hidden />
                  <span>
                    <span className="block font-semibold">Instagram</span>
                    <a href={commercial.instagram} target="_blank" rel="noopener noreferrer" className="text-forest underline-offset-4 hover:underline">
                      {commercial.instagramHandle}
                    </a>
                  </span>
                </li>
              </ul>
            </div>
            <div className="flex flex-col justify-between rounded-2xl bg-forest p-8 text-cream md:p-10">
              <div>
                <Users className="size-6 text-sand" aria-hidden />
                <p className="mt-6 font-display text-3xl leading-tight">La mejor forma de conocer Kanu es vivir una clase.</p>
                <p className="mt-3 text-cream/75">Reserva en menos de un minuto. Sin llamadas ni mensajes.</p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="clay" size="lg" onClick={() => openTrial()}>
                  Reservar clase muestra <ArrowRight />
                </Button>
                <Button variant="ghost" size="lg" asChild className="text-cream hover:bg-cream/10">
                  <Link href="/portal">Soy familia Kanu</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-soft md:px-8">
          <span className="flex items-center gap-2"><KanuMark className="size-5" /> Kanu Center · Propuesta de sitio</span>
          <Link href="/portal" className="font-semibold text-forest underline-offset-4 hover:underline">Acceso al portal de padres</Link>
        </div>
      </footer>

      {/* CTA fijo en móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur sm:hidden">
        <Button className="w-full" size="lg" onClick={() => openTrial()}>
          <CalendarHeart /> Reservar clase muestra
        </Button>
      </div>
      <div className="h-20 sm:hidden" aria-hidden />

      <TrialDialog key={trialProgram ?? "all"} open={trialOpen} onOpenChange={setTrialOpen} programId={trialProgram} />
    </div>
  );
}
