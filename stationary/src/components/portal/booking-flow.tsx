"use client";

import { AlertCircle, ArrowLeft, Check, ChevronLeft, ChevronRight, Clock, Images } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Photo } from "@/components/brand/photo";
import { Button } from "@/components/ui/button";
import { addDays, combine, fmt, startOfMonth, startOfWeek, toISODate } from "@/lib/dates";
import { createBooking, dayAvailability, quote, signContract, slotsForDay } from "@/lib/demo/engine";
import { useAction } from "@/lib/demo/store";
import type { Booking, DemoState, TestCardId } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { ContractText, TestCardPicker } from "./shared";

const SERVICE_IMG: Record<string, string> = { "sv-retrato": "ret-1", "sv-pareja": "par-1", "sv-familia": "fam-2", "sv-maternidad": "mat-1", "sv-marca": "mar-1", "sv-boda": "bod-1" };
const STEPS = ["Servicio", "Paquete", "Fecha", "Extras", "Pago"] as const;

/** Calendario mensual con disponibilidad. Reutilizable para reservar y reprogramar. */
export function AvailabilityCalendar({
  s,
  serviceId,
  durationMin,
  value,
  onChange,
  now,
}: {
  s: DemoState;
  serviceId: string;
  durationMin: number;
  value: string | null;
  onChange: (date: string) => void;
  now: Date;
}) {
  const [month, setMonth] = useState(() => startOfMonth(value ? new Date(value + "T00:00") : addDays(now, 1)));
  const gridStart = startOfWeek(month);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const minMonth = startOfMonth(now);
  const maxMonth = startOfMonth(addDays(now, 120));
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-2xl">{fmt.monthLong(month)}</p>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon-sm" aria-label="Mes anterior" disabled={month <= minMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Mes siguiente" disabled={month >= maxMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-ink-soft">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <span key={i} className="pb-2">{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d) => {
          const iso = toISODate(d);
          const inMonth = d.getMonth() === month.getMonth();
          const a = inMonth ? dayAvailability(s, iso, durationMin, serviceId, now) : "closed";
          const bookable = a === "open" || a === "few";
          return (
            <button
              key={iso}
              type="button"
              disabled={!bookable}
              onClick={() => onChange(iso)}
              aria-label={`${fmt.long(iso)}${bookable ? (a === "few" ? ", pocos horarios" : ", disponible") : ", sin horarios"}`}
              aria-pressed={value === iso}
              className={cn(
                "relative flex aspect-square cursor-pointer flex-col items-center justify-center text-sm tabular transition disabled:cursor-default",
                !inMonth && "invisible",
                value === iso ? "bg-ink text-ivory" : bookable ? "hover:bg-sand-soft" : "text-ink/25",
              )}
            >
              {d.getDate()}
              {bookable ? <span className={cn("absolute bottom-1.5 size-1 rounded-full", value === iso ? "bg-ivory" : a === "few" ? "bg-taupe" : "bg-olive")} /> : null}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex gap-4 text-[0.68rem] text-ink-soft">
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-olive" /> Disponible</span>
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-taupe" /> Pocos horarios</span>
      </div>
    </div>
  );
}

export function SlotPicker({ s, date, serviceId, durationMin, value, onChange, now, ignoreBookingId }: { s: DemoState; date: string; serviceId: string; durationMin: number; value: string | null; onChange: (t: string) => void; now: Date; ignoreBookingId?: string }) {
  const slots = slotsForDay(s, date, durationMin, serviceId, now, ignoreBookingId);
  return (
    <div>
      <p className="mb-2 text-[0.78rem] font-semibold text-ink-soft">{fmt.long(date)}</p>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
        {slots.map((x) => (
          <button
            key={x.time}
            type="button"
            disabled={!x.available}
            onClick={() => onChange(x.time)}
            className={cn(
              "h-10 cursor-pointer border text-[0.8rem] font-semibold tabular transition disabled:cursor-not-allowed disabled:border-transparent disabled:text-ink/25 disabled:line-through",
              value === x.time ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink/40",
            )}
          >
            {x.time}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.68rem] text-ink-soft">Los horarios tachados están ocupados o no cumplen el intervalo de {s.catalog.settings.bufferMin} min entre sesiones.</p>
    </div>
  );
}

export function BookingFlow({ s, clientId, initialPackageId, onDone, onViewSession }: { s: DemoState; clientId: string; initialPackageId?: string; onDone: () => void; onViewSession: (b: Booking) => void }) {
  const run = useAction();
  const initialPkg = s.catalog.packages.find((p) => p.id === initialPackageId);
  const [step, setStep] = useState(initialPkg ? 2 : 0);
  const [serviceId, setServiceId] = useState(initialPkg?.serviceId ?? "");
  const [packageId, setPackageId] = useState(initialPkg?.id ?? "");
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [plan, setPlan] = useState<"deposit" | "full">("deposit");
  const [card, setCard] = useState<TestCardId>("approved");
  const [declined, setDeclined] = useState<string | null>(null);
  const [created, setCreated] = useState<Booking | null>(null);
  const [now] = useState(() => new Date());

  const services = s.catalog.services.filter((x) => x.active);
  const pkgs = s.catalog.packages.filter((p) => p.serviceId === serviceId && p.active);
  const q = useMemo(() => quote(s, packageId, addOnIds, plan), [s, packageId, addOnIds, plan]);
  const booking = created ? s.bookings.find((b) => b.id === created.id) ?? created : null;

  const pay = () => {
    if (!date || !time) return;
    const r = run((st, n) => createBooking(st, { clientId, packageId, addOnIds, start: combine(date, time), plan, card, source: "portal" }, n));
    if (r.ok) {
      setCreated(r.data.booking);
      setDeclined(null);
    } else if (r.code === "busy") {
      setDeclined(r.message);
      setTime(null);
      setStep(2);
    } else setDeclined(r.message);
  };

  if (booking) return <Confirmation s={s} booking={booking} onSign={() => run((st, n) => signContract(st, booking.id, n), { notify: true })} onDone={onDone} onView={() => onViewSession(booking)} />;

  return (
    <div className="pb-28">
      <div className="px-5 pt-6">
        <div className="flex items-center gap-2">
          {step > 0 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="-ml-1 cursor-pointer p-1" aria-label="Paso anterior">
              <ArrowLeft className="size-5" />
            </button>
          ) : null}
          <p className="eyebrow">Paso {step + 1} de {STEPS.length} · {STEPS[step]}</p>
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {STEPS.map((_, i) => (
            <span key={i} className={cn("h-0.5 flex-1 transition-colors", i <= step ? "bg-ink" : "bg-ink/12")} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22 }} className="px-5 pt-6">
          {step === 0 ? (
            <>
              <h2 className="font-display text-4xl">¿Qué sesión quieres reservar?</h2>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {services.map((sv) => (
                  <button
                    key={sv.id}
                    type="button"
                    onClick={() => {
                      setServiceId(sv.id);
                      setPackageId((s.catalog.packages.find((p) => p.serviceId === sv.id && p.featured) ?? s.catalog.packages.find((p) => p.serviceId === sv.id))?.id ?? "");
                      setDate(null);
                      setTime(null);
                      setStep(1);
                    }}
                    className="group cursor-pointer text-left"
                  >
                    <Photo id={SERVICE_IMG[sv.id] ?? "ret-1"} ratio={4 / 5} label={false} className="transition group-hover:opacity-90" />
                    <span className="mt-2 block font-display text-xl leading-tight">{sv.name}</span>
                    <span className="text-xs text-ink-soft">Desde {money(Math.min(...s.catalog.packages.filter((p) => p.serviceId === sv.id).map((p) => p.price)))}</span>
                  </button>
                ))}
              </div>
            </>
          ) : step === 1 ? (
            <>
              <h2 className="font-display text-4xl">Elige tu paquete</h2>
              <p className="mt-2 text-sm text-ink-soft">{services.find((x) => x.id === serviceId)?.description}</p>
              <div className="mt-6 space-y-3">
                {pkgs.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPackageId(p.id)}
                    aria-pressed={packageId === p.id}
                    className={cn("w-full cursor-pointer border p-5 text-left transition", packageId === p.id ? "border-ink bg-paper" : "border-line hover:border-ink/40")}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-3xl">{p.name}</span>
                      <span className="font-semibold tabular">{money(p.price)}</span>
                    </span>
                    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                      <span className="flex items-center gap-1"><Clock className="size-3" /> {p.durationMin} min</span>
                      <span className="flex items-center gap-1"><Images className="size-3" /> {p.includedPhotos} fotografías</span>
                      <span>{p.looks} {p.looks === 1 ? "look" : "looks"}</span>
                    </span>
                    <span className="mt-3 block text-xs text-ink-soft">{p.highlights.join(" · ")}</span>
                  </button>
                ))}
              </div>
            </>
          ) : step === 2 ? (
            <>
              <h2 className="font-display text-4xl">Fecha y horario</h2>
              {declined ? <p className="mt-3 flex items-start gap-2 bg-danger-soft p-3 text-sm text-danger"><AlertCircle className="mt-0.5 size-4 shrink-0" /> {declined}</p> : null}
              <div className="mt-6">
                <AvailabilityCalendar s={s} serviceId={serviceId} durationMin={q.durationMin} value={date} now={now} onChange={(d) => { setDate(d); setTime(null); }} />
              </div>
              {date ? (
                <div className="mt-6 border-t border-line pt-5">
                  <SlotPicker s={s} date={date} serviceId={serviceId} durationMin={q.durationMin} value={time} now={now} onChange={setTime} />
                </div>
              ) : null}
            </>
          ) : step === 3 ? (
            <>
              <h2 className="font-display text-4xl">Servicios adicionales</h2>
              <p className="mt-2 text-sm text-ink-soft">Opcionales. Algunos agregan tiempo a la sesión; volveremos a validar tu horario.</p>
              <div className="mt-6 divide-y divide-line border-y border-line">
                {s.catalog.addOns.filter((a) => a.active).map((a) => {
                  const on = addOnIds.includes(a.id);
                  return (
                    <label key={a.id} className="flex cursor-pointer items-start gap-3 py-4">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setAddOnIds(on ? addOnIds.filter((x) => x !== a.id) : [...addOnIds, a.id])}
                        className="mt-1 size-4 accent-[var(--st-charcoal)]"
                      />
                      <span className="flex-1">
                        <span className="block text-sm font-semibold">{a.name}</span>
                        <span className="block text-xs text-ink-soft">{a.description}{a.extraMin ? ` · +${a.extraMin} min` : ""}</span>
                      </span>
                      <span className="text-sm tabular">{money(a.price)}</span>
                    </label>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display text-4xl">Confirma y paga</h2>
              <Summary s={s} serviceId={serviceId} q={q} date={date} time={time} />
              <fieldset className="mt-6">
                <legend className="mb-2 text-[0.78rem] font-semibold text-ink-soft">¿Cuánto quieres pagar hoy?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ["deposit", `Anticipo ${s.catalog.settings.depositPct}%`, q.deposit],
                      ["full", "Pago total", q.total],
                    ] as const
                  ).map(([id, label, amt]) => (
                    <button key={id} type="button" onClick={() => setPlan(id)} aria-pressed={plan === id} className={cn("cursor-pointer border p-4 text-left", plan === id ? "border-ink bg-paper" : "border-line")}>
                      <span className="block text-xs text-ink-soft">{label}</span>
                      <span className="font-display text-2xl tabular">{money(amt)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6">
                <TestCardPicker value={card} onChange={setCard} />
              </div>
              {declined ? (
                <div role="alert" className="mt-5 border-l-2 border-danger bg-danger-soft p-4 text-sm text-danger">
                  <p className="font-semibold">Pago rechazado</p>
                  <p className="mt-1">{declined}</p>
                </div>
              ) : null}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {step > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ivory/95 backdrop-blur md:absolute">
          <div className="mx-auto flex max-w-[440px] items-center gap-4 px-5 py-3">
            <div className="flex-1">
              <p className="text-[0.68rem] text-ink-soft">{step === 4 ? "A pagar hoy" : "Total estimado"}</p>
              <p className="font-display text-2xl tabular">{money(step === 4 ? q.dueNow : q.total)}</p>
            </div>
            {step === 4 ? (
              <Button size="lg" onClick={pay}>Pagar {money(q.dueNow)}</Button>
            ) : (
              <Button size="lg" disabled={(step === 1 && !packageId) || (step === 2 && (!date || !time))} onClick={() => setStep(step + 1)}>
                Continuar
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Summary({ s, serviceId, q, date, time }: { s: DemoState; serviceId: string; q: ReturnType<typeof quote>; date: string | null; time: string | null }) {
  return (
    <dl className="mt-6 space-y-2 border-y border-line py-5 text-sm">
      <div className="flex justify-between gap-4"><dt className="text-ink-soft">Sesión</dt><dd className="text-right">{s.catalog.services.find((x) => x.id === serviceId)?.name} · {q.pkg?.name}</dd></div>
      <div className="flex justify-between gap-4"><dt className="text-ink-soft">Fecha</dt><dd className="text-right">{date && time ? `${fmt.short(date)}, ${fmt.range(combine(date, time), q.durationMin)}` : "—"}</dd></div>
      <div className="flex justify-between"><dt className="text-ink-soft">Paquete</dt><dd className="tabular">{money(q.base)}</dd></div>
      {q.addOns.map((a) => (
        <div key={a.id} className="flex justify-between"><dt className="text-ink-soft">{a.name}</dt><dd className="tabular">{money(a.price)}</dd></div>
      ))}
      <div className="flex justify-between border-t border-line pt-2 font-semibold"><dt>Total</dt><dd className="tabular">{money(q.total)}</dd></div>
    </dl>
  );
}

function Confirmation({ s, booking, onSign, onDone, onView }: { s: DemoState; booking: Booking; onSign: () => void; onDone: () => void; onView: () => void }) {
  const sv = s.catalog.services.find((x) => x.id === booking.serviceId);
  const paid = s.payments.filter((p) => p.bookingId === booking.id && p.status === "paid").reduce((a, p) => a + p.amount, 0);
  const [showContract, setShowContract] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="px-5 pb-16 pt-8">
      <span className="grid size-12 place-items-center rounded-full bg-ink text-ivory"><Check className="size-5" /></span>
      <p className="eyebrow mt-6">Reservación {booking.code}</p>
      <h2 className="mt-2 font-display text-5xl leading-none">¡Tu fecha está apartada!</h2>
      <p className="mt-4 text-sm text-ink-soft">{sv?.name} · {fmt.long(booking.start)}, {fmt.range(booking.start, booking.durationMin)}</p>
      <dl className="mt-6 grid grid-cols-2 border-y border-line py-4 text-sm">
        <div><dt className="text-xs text-ink-soft">Pagado</dt><dd className="font-display text-2xl tabular">{money(paid)}</dd></div>
        <div><dt className="text-xs text-ink-soft">Saldo pendiente</dt><dd className="font-display text-2xl tabular">{money(booking.total - paid)}</dd></div>
      </dl>

      <div className="mt-6 border border-line p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Contrato de servicio</p>
            <p className="text-xs text-ink-soft">{booking.contractSignedAt ? `Aceptado el ${fmt.dateTime(booking.contractSignedAt)}` : "Pendiente de aceptar"}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setShowContract((v) => !v)}>{showContract ? "Ocultar" : "Leer"}</Button>
        </div>
        {showContract ? <div className="mt-4 border-t border-line pt-4"><ContractText s={s} booking={booking} /></div> : null}
        {!booking.contractSignedAt ? <Button className="mt-4 w-full" onClick={onSign}>Aceptar contrato</Button> : null}
      </div>

      <div className="mt-6">
        <p className="text-sm font-semibold">Para prepararte</p>
        <ul className="mt-2 space-y-2 text-sm text-ink-soft">
          {sv?.preparation.map((p) => <li key={p}>— {p}</li>)}
        </ul>
      </div>

      <div className="mt-8 grid gap-2">
        <Button size="lg" onClick={onView}>Ver mi sesión</Button>
        <Button size="lg" variant="ghost" onClick={onDone}>Volver al inicio</Button>
      </div>
      <p className="mt-6 text-center text-xs text-ink-soft">Abre el Back Office: la sesión ya aparece en la agenda, el proyecto, el CRM y los indicadores.</p>
    </motion.div>
  );
}
