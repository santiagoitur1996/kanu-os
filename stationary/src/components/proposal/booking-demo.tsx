"use client";

import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Photo } from "@/components/brand/photo";
import { PhoneFrame } from "@/components/shell/phone";
import { Skeleton } from "@/components/ui/misc";
import { addDays, combine, fmt, toISODate } from "@/lib/dates";
import { quote, slotsForDay } from "@/lib/demo/engine";
import { useDemo } from "@/lib/demo/store";
import { cn, money } from "@/lib/utils";
import { Chapter } from "./section";

const SERVICE_IMG: Record<string, string> = { "sv-retrato": "ret-1", "sv-pareja": "par-1", "sv-familia": "fam-1", "sv-maternidad": "mat-1", "sv-marca": "mar-1", "sv-boda": "bod-1" };

function MiniBooking() {
  const s = useDemo();
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState("sv-retrato");
  const [packageId, setPackageId] = useState("pk-ret-2");
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [now] = useState(() => new Date());
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => toISODate(addDays(now, i + 2))), [now]);

  if (!s) return <Skeleton className="m-4 h-[540px]" />;
  const services = s.catalog.services.filter((x) => x.active);
  const pkgs = s.catalog.packages.filter((p) => p.serviceId === serviceId && p.active);
  const q = quote(s, packageId, []);
  const slots = date ? slotsForDay(s, date, q.durationMin, serviceId, now) : [];

  const header = (title: string) => (
    <div className="flex items-center gap-2 px-5 pb-3">
      {step > 0 ? (
        <button type="button" onClick={() => setStep(step - 1)} className="-ml-1 cursor-pointer p-1" aria-label="Atrás">
          <ArrowLeft className="size-4" />
        </button>
      ) : null}
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-soft">Paso {step + 1} de 4</p>
        <p className="font-display text-2xl leading-tight">{title}</p>
      </div>
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
        {step === 0 ? (
          <>
            {header("¿Qué sesión buscas?")}
            <div className="grid grid-cols-2 gap-2 px-4">
              {services.map((sv) => (
                <button
                  key={sv.id}
                  type="button"
                  onClick={() => {
                    setServiceId(sv.id);
                    const first = s.catalog.packages.find((p) => p.serviceId === sv.id && p.featured) ?? s.catalog.packages.find((p) => p.serviceId === sv.id);
                    if (first) setPackageId(first.id);
                    setStep(1);
                  }}
                  className="cursor-pointer text-left"
                >
                  <Photo id={SERVICE_IMG[sv.id] ?? "ret-1"} ratio={4 / 5} label={false} />
                  <span className="mt-1.5 block text-[0.78rem] font-semibold">{sv.name}</span>
                </button>
              ))}
            </div>
          </>
        ) : step === 1 ? (
          <>
            {header("Elige tu paquete")}
            <div className="space-y-2 px-4">
              {pkgs.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPackageId(p.id);
                    setStep(2);
                  }}
                  className={cn("w-full cursor-pointer border p-4 text-left transition", p.id === packageId ? "border-ink bg-paper" : "border-line hover:border-ink/40")}
                >
                  <span className="flex items-baseline justify-between">
                    <span className="font-display text-xl">{p.name}</span>
                    <span className="text-sm font-semibold tabular">{money(p.price)}</span>
                  </span>
                  <span className="mt-1 block text-xs text-ink-soft">
                    {p.durationMin} min · {p.includedPhotos} fotografías · {p.looks} {p.looks === 1 ? "look" : "looks"}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : step === 2 ? (
          <>
            {header("Fecha y horario")}
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 scrollbar-none">
              {days.map((d) => {
                const open = slotsForDay(s, d, q.durationMin, serviceId, now).some((x) => x.available);
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!open}
                    onClick={() => {
                      setDate(d);
                      setTime(null);
                    }}
                    className={cn("flex w-12 shrink-0 cursor-pointer flex-col items-center border py-2 text-xs disabled:cursor-not-allowed disabled:opacity-30", d === date ? "border-ink bg-ink text-ivory" : "border-line")}
                  >
                    <span className="text-[0.6rem] uppercase">{fmt.weekday(d)}</span>
                    <span className="font-display text-lg leading-none">{Number(d.slice(8))}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5 px-4 pt-3">
              {date ? (
                slots.filter((x) => x.available).length ? (
                  slots
                    .filter((x) => x.available)
                    .slice(0, 12)
                    .map((x) => (
                      <button
                        key={x.time}
                        type="button"
                        onClick={() => {
                          setTime(x.time);
                          setStep(3);
                        }}
                        className={cn("h-9 cursor-pointer border text-xs font-semibold tabular", x.time === time ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink/40")}
                      >
                        {x.time}
                      </button>
                    ))
                ) : (
                  <p className="col-span-3 text-xs text-ink-soft">Sin horarios ese día.</p>
                )
              ) : (
                <p className="col-span-3 text-xs text-ink-soft">Elige un día para ver horarios disponibles en tiempo real.</p>
              )}
            </div>
          </>
        ) : (
          <>
            {header("Resumen")}
            <div className="space-y-3 px-5 text-sm">
              <Photo id={SERVICE_IMG[serviceId] ?? "ret-1"} ratio={16 / 9} label={false} />
              <p className="font-display text-xl">
                {services.find((x) => x.id === serviceId)?.name} · {q.pkg?.name}
              </p>
              <p className="text-ink-soft">{date && time ? `${fmt.long(combine(date, time))}, ${time} h` : ""}</p>
              <dl className="space-y-1.5 border-t border-line pt-3">
                <div className="flex justify-between"><dt className="text-ink-soft">Total</dt><dd className="tabular">{money(q.total)}</dd></div>
                <div className="flex justify-between font-semibold"><dt>Anticipo hoy ({s.catalog.settings.depositPct}%)</dt><dd className="tabular">{money(q.deposit)}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">Saldo antes de la sesión</dt><dd className="tabular">{money(q.total - q.deposit)}</dd></div>
              </dl>
              <Link href="/portal" className="mt-2 flex h-11 w-full items-center justify-center gap-2 bg-ink text-xs font-semibold text-ivory">
                Continuar en el portal <ArrowUpRight className="size-4" />
              </Link>
              <p className="text-center text-[0.65rem] text-ink-soft">Demostración: no se realiza ningún cargo.</p>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export function BookingDemo() {
  return (
    <Chapter
      id="demo-reservacion"
      number={5}
      eyebrow="Demostración · Reservación"
      title={<>Reservar toma <em className="italic text-olive">menos de dos minutos</em>.</>}
      intro="Prueba el flujo: los horarios que ves se calculan con la agenda real de la demostración, considerando duración, intervalo entre sesiones, espacios y fotógrafas disponibles."
    >
      <div className="grid items-center gap-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <PhoneFrame>
            <MiniBooking />
          </PhoneFrame>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <ul className="space-y-6">
            {[
              ["Disponibilidad real", "El calendario solo ofrece horarios libres; al reservar, el horario se bloquea de inmediato para evitar dobles reservas."],
              ["Anticipo configurable", "El porcentaje de anticipo, los paquetes y los extras se ajustan desde el catálogo del Back Office."],
              ["Contrato e instrucciones", "Cada reservación genera su contrato simulado y la guía de preparación del tipo de sesión."],
              ["Pagos de prueba", "La demo incluye un pago aprobado y uno rechazado para mostrar ambos escenarios, sin pedir datos bancarios."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4 border-b border-line pb-6">
                <Check className="mt-1 size-4 shrink-0 text-olive" />
                <div>
                  <p className="font-display text-2xl">{t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Chapter>
  );
}
