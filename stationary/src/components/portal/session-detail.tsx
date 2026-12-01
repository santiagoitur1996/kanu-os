"use client";

import { ArrowLeft, CalendarClock, Check, FileSignature, Images, Wallet, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { PROJECT_STAGES } from "@/config/studio";
import { combine, fmt, hoursUntil } from "@/lib/dates";
import { bookingBalance, bookingPaid, cancelBooking, payBalance, refundPolicy, rescheduleBooking, signContract } from "@/lib/demo/engine";
import { useAction } from "@/lib/demo/store";
import { bookingLabel, spaceName, staffName } from "@/lib/demo/selectors";
import type { Booking, DemoState, TestCardId } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { AvailabilityCalendar, SlotPicker } from "./booking-flow";
import { ContractText, SessionStatus, TestCardPicker } from "./shared";

export function ProjectTimeline({ s, booking }: { s: DemoState; booking: Booking }) {
  const project = s.projects.find((p) => p.id === booking.projectId);
  if (!project) return null;
  const idx = PROJECT_STAGES.findIndex((x) => x.id === project.stage);
  return (
    <ol className="space-y-0">
      {PROJECT_STAGES.map((st, i) => (
        <li key={st.id} className="flex gap-3">
          <span className="flex flex-col items-center">
            <span className={cn("grid size-5 place-items-center rounded-full border text-[0.6rem]", i < idx ? "border-ink bg-ink text-ivory" : i === idx ? "border-ink bg-ivory" : "border-ink/20")}>
              {i < idx ? <Check className="size-3" /> : i === idx ? <span className="size-1.5 rounded-full bg-ink" /> : null}
            </span>
            {i < PROJECT_STAGES.length - 1 ? <span className={cn("w-px flex-1", i < idx ? "bg-ink" : "bg-ink/15")} /> : null}
          </span>
          <span className={cn("pb-4 text-sm", i === idx ? "font-semibold" : i > idx ? "text-ink-soft" : "")}>{st.label}</span>
        </li>
      ))}
    </ol>
  );
}

export function SessionDetail({ s, booking, onBack }: { s: DemoState; booking: Booking; onBack: () => void }) {
  const run = useAction();
  const [mode, setMode] = useState<null | "pay" | "reschedule" | "cancel" | "contract">(null);
  const [card, setCard] = useState<TestCardId>("approved");
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [now] = useState(() => new Date());
  const balance = bookingBalance(s, booking);
  const paid = bookingPaid(s, booking.id);
  const sv = s.catalog.services.find((x) => x.id === booking.serviceId);
  const gallery = s.galleries.find((g) => g.projectId === booking.projectId);
  const canChange = booking.status === "confirmed";
  const pol = refundPolicy(s, booking, now);
  const tooLate = hoursUntil(booking.start, now) < s.catalog.settings.rescheduleMinHours;
  const close = () => {
    setMode(null);
    setError(null);
    setDate(null);
    setTime(null);
  };

  return (
    <div className="px-5 pb-16 pt-5">
      <button type="button" onClick={onBack} className="-ml-1 flex cursor-pointer items-center gap-1 p-1 text-sm text-ink-soft">
        <ArrowLeft className="size-4" /> Mis sesiones
      </button>
      <div className="mt-4 flex items-center gap-2">
        <SessionStatus b={booking} />
        <span className="text-xs text-ink-soft">{booking.code}</span>
      </div>
      <h2 className="mt-3 font-display text-4xl leading-tight">{bookingLabel(s, booking)}</h2>
      <p className="mt-2 text-sm text-ink-soft">{fmt.long(booking.start)} · {fmt.range(booking.start, booking.durationMin)}</p>
      <p className="text-sm text-ink-soft">{spaceName(s, booking.spaceId)} · {staffName(s, booking.photographerId)}</p>

      <dl className="mt-6 grid grid-cols-3 border-y border-line py-4 text-sm">
        <div><dt className="text-[0.68rem] text-ink-soft">Total</dt><dd className="font-display text-xl tabular">{money(booking.total)}</dd></div>
        <div><dt className="text-[0.68rem] text-ink-soft">Pagado</dt><dd className="font-display text-xl tabular">{money(paid)}</dd></div>
        <div><dt className="text-[0.68rem] text-ink-soft">Saldo</dt><dd className={cn("font-display text-xl tabular", balance > 0 && "text-danger")}>{money(balance)}</dd></div>
      </dl>

      {canChange ? (
        <div className="mt-5 grid grid-cols-2 gap-2">
          {balance > 0 ? <Button className="col-span-2" onClick={() => setMode("pay")}><Wallet /> Liquidar saldo</Button> : null}
          <Button variant="outline" onClick={() => setMode("reschedule")}><CalendarClock /> Reprogramar</Button>
          <Button variant="outline" onClick={() => setMode("cancel")}><XCircle /> Cancelar</Button>
        </div>
      ) : null}

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Contrato</p>
          <Button size="sm" variant="link" onClick={() => setMode("contract")}><FileSignature /> {booking.contractSignedAt ? "Ver" : "Leer y aceptar"}</Button>
        </div>
        <p className="text-xs text-ink-soft">{booking.contractSignedAt ? `Aceptado el ${fmt.date(booking.contractSignedAt)}` : "Pendiente de aceptar"}</p>
      </section>

      {booking.status !== "cancelled" ? (
        <section className="mt-8">
          <p className="mb-4 text-sm font-semibold">Estado del proyecto</p>
          <ProjectTimeline s={s} booking={booking} />
          {gallery && gallery.status !== "draft" ? (
            <Button asChild variant="soft" className="mt-2 w-full">
              <Link href={`/galerias#${gallery.id}`}><Images /> Abrir galería</Link>
            </Button>
          ) : null}
        </section>
      ) : null}

      {booking.status === "confirmed" ? (
        <section className="mt-8">
          <p className="text-sm font-semibold">Instrucciones de preparación</p>
          <ul className="mt-2 space-y-2 text-sm text-ink-soft">{sv?.preparation.map((p) => <li key={p}>— {p}</li>)}</ul>
        </section>
      ) : null}

      <section className="mt-8">
        <p className="text-sm font-semibold">Historial</p>
        <ul className="mt-2 space-y-1.5 text-xs text-ink-soft">
          {[...booking.history].reverse().map((h, i) => (
            <li key={i} className="flex gap-3"><span className="w-24 shrink-0 tabular">{fmt.short(h.at)}</span><span>{h.label}</span></li>
          ))}
        </ul>
      </section>

      <Dialog open={mode === "pay"} onOpenChange={(o) => !o && close()}>
        <DialogContent title="Liquidar saldo" description={`Saldo pendiente de ${booking.code}: ${money(balance)}`}>
          <TestCardPicker value={card} onChange={setCard} />
          {error ? <p role="alert" className="mt-4 border-l-2 border-danger bg-danger-soft p-3 text-sm text-danger">{error}</p> : null}
          <Button
            className="mt-5 w-full"
            size="lg"
            onClick={() => {
              const r = run((st, n) => payBalance(st, booking.id, card, n));
              if (r.ok) { close(); toast.success(r.message); } else setError(r.message);
            }}
          >
            Pagar {money(balance)}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={mode === "contract"} onOpenChange={(o) => !o && close()}>
        <DialogContent title="Contrato de servicio" description={booking.code}>
          <ContractText s={s} booking={booking} />
          {!booking.contractSignedAt && booking.status === "confirmed" ? (
            <Button className="mt-6 w-full" onClick={() => { run((st, n) => signContract(st, booking.id, n), { notify: true }); close(); }}>
              Acepto los términos
            </Button>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={mode === "reschedule"} onOpenChange={(o) => !o && close()}>
        <DialogContent title="Reprogramar sesión" description={`Sin costo con al menos ${s.catalog.settings.rescheduleMinHours} h de anticipación.`}>
          {tooLate ? (
            <p className="border-l-2 border-danger bg-danger-soft p-3 text-sm text-danger">Faltan menos de {s.catalog.settings.rescheduleMinHours} horas para tu sesión. Escríbenos para revisar opciones.</p>
          ) : (
            <>
              <AvailabilityCalendar s={s} serviceId={booking.serviceId} durationMin={booking.durationMin} value={date} now={now} onChange={(d) => { setDate(d); setTime(null); }} />
              {date ? <div className="mt-5 border-t border-line pt-4"><SlotPicker s={s} date={date} serviceId={booking.serviceId} durationMin={booking.durationMin} value={time} now={now} onChange={setTime} ignoreBookingId={booking.id} /></div> : null}
              {error ? <p role="alert" className="mt-4 text-sm text-danger">{error}</p> : null}
              <Button
                className="mt-5 w-full"
                disabled={!date || !time}
                onClick={() => {
                  const r = run((st, n) => rescheduleBooking(st, booking.id, combine(date!, time!), { by: "cliente" }, n), { notify: true });
                  if (r.ok) close(); else setError(r.message);
                }}
              >
                Confirmar nuevo horario
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={mode === "cancel"} onOpenChange={(o) => !o && close()}>
        <DialogContent title="Cancelar sesión" description="Revisa la política antes de confirmar.">
          <ul className="space-y-1.5 text-sm">
            {s.catalog.settings.cancellation.map((t) => (
              <li key={t.label} className={cn("flex justify-between px-3 py-2", t === pol.tier ? "bg-sand-soft font-semibold" : "text-ink-soft")}>
                <span>{t.label}</span><span>{t.refundPct}%</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-soft">Faltan</dt><dd>{pol.days} días</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Pagado</dt><dd className="tabular">{money(pol.paid)}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Reembolso simulado</dt><dd className="tabular">{money(pol.refund)}</dd></div>
          </dl>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={close}>Conservar</Button>
            <Button variant="danger" onClick={() => { run((st, n) => cancelBooking(st, booking.id, { by: "cliente", reason: "Cancelada desde el portal" }, n), { notify: true }); close(); }}>
              Cancelar sesión
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
