"use client";

import { AlertTriangle, ArrowRight, CalendarX2, CheckCircle2, ChevronRight, Clock, Loader2, Package, Plus, Repeat2, Sparkles, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/misc";
import { policies } from "@/config/demo";
import { addDays, ageInMonths, endTime, fmt, formatAge, sessionStart, toISODate } from "@/lib/dates";
import { addChild, cancel, cancellationPolicy, type CardOutcome, joinWaitlist, leaveWaitlist, purchasePackage, reschedule } from "@/lib/demo/engine";
import {
  attendanceStats,
  byId,
  creditsLeft,
  familyPackagesSorted,
  isExpiringSoon,
  isPast,
  packageStatus,
  programFits,
  seatsLeft,
  SEAT_STATUSES,
} from "@/lib/demo/selectors";
import { useDemoAction } from "@/lib/demo/store";
import type { Booking, ClassSession, DemoState } from "@/lib/demo/types";
import { cn, money, plural } from "@/lib/utils";
import { CardPicker } from "./card-picker";
import { PhoneSheet, Seg } from "./phone-sheet";
import { BookingStatusBadge, PaymentStatusBadge } from "./status";

export type Tab = "home" | "book" | "classes" | "packages" | "account";

interface Ctx {
  state: DemoState;
  familyId: string;
  childId: string;
  go: (tab: Tab, opts?: { programId?: string; date?: string }) => void;
  openBooking: (sessionId: string) => void;
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-7 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft first:mt-0">{children}</h2>;

function SessionLine({ state, session }: { state: DemoState; session: ClassSession }) {
  const program = byId(state.programs, session.programId);
  return (
    <>
      <p className="font-semibold leading-tight">{program?.name}</p>
      <p className="mt-0.5 text-xs text-ink-soft">
        {fmt.short(session.date)} · {session.time}–{endTime(session.time, session.durationMin)} · {session.room}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Inicio
// ---------------------------------------------------------------------------

export function HomeScreen({ state, familyId, childId, go, openBooking }: Ctx) {
  const now = new Date();
  const child = byId(state.children, childId)!;
  const age = ageInMonths(child.birthDate);
  const upcoming = state.bookings
    .filter((b) => b.childId === childId && b.status === "confirmed")
    .map((b) => ({ b, s: byId(state.sessions, b.sessionId)! }))
    .filter(({ s }) => s && !isPast(s, now))
    .sort((a, z) => (a.s.date + a.s.time).localeCompare(z.s.date + z.s.time));
  const next = upcoming[0];
  const pkgs = familyPackagesSorted(state, familyId);
  const active = pkgs.filter((p) => packageStatus(p, now) === "active");
  const expiredWithCredits = pkgs.find((p) => packageStatus(p, now) === "expired" && creditsLeft(p) > 0 && (now.getTime() - new Date(p.expiresAt).getTime()) / 864e5 < 30);
  const freed = state.waitlist.filter((w) => w.familyId === familyId && w.notifiedAt);
  const recommended = state.programs.filter((p) => programFits(p, age));

  return (
    <div>
      {freed.map((w) => {
        const s = byId(state.sessions, w.sessionId);
        if (!s || isPast(s, now) || seatsLeft(state, s) === 0) return null;
        return (
          <div key={w.id} className="mb-4 rounded-2xl bg-forest p-4 text-cream">
            <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4" /> Se liberó un lugar</p>
            <p className="mt-1 text-sm text-cream/80">{byId(state.children, w.childId)?.name} · {byId(state.programs, s.programId)?.name} · {fmt.short(s.date)} {s.time}</p>
            <Button size="sm" variant="clay" className="mt-3" onClick={() => openBooking(s.id)}>Reservar ahora</Button>
          </div>
        );
      })}

      <H2>Próxima clase de {child.name}</H2>
      {next ? (
        <button type="button" onClick={() => go("classes")} className="flex w-full cursor-pointer items-center justify-between rounded-2xl bg-forest p-4 text-left text-cream">
          <div>
            <p className="text-xs text-cream/70">{fmt.day(next.s.date)}</p>
            <p className="mt-1 font-display text-2xl leading-none">{next.s.time}</p>
            <p className="mt-2 text-sm font-semibold">{byId(state.programs, next.s.programId)?.name}</p>
            <p className="text-xs text-cream/70">{next.s.room} · {byId(state.instructors, next.s.instructorId)?.name}</p>
          </div>
          <ChevronRight className="size-5 text-cream/60" aria-hidden />
        </button>
      ) : (
        <div className="rounded-2xl border border-dashed border-forest/30 p-5 text-center">
          <p className="text-sm text-ink-soft">{child.name} no tiene clases próximas.</p>
          <Button size="sm" className="mt-3" onClick={() => go("book")}>Reservar una clase</Button>
        </div>
      )}
      {upcoming.length > 1 ? <p className="mt-2 text-xs text-ink-soft">Y {plural(upcoming.length - 1, "clase más", "clases más")} reservadas.</p> : null}

      <H2>Mis paquetes</H2>
      {active.length ? (
        active.map((p) => {
          const plan = byId(state.plans, p.planId);
          const soon = isExpiringSoon(p, now);
          return (
            <div key={p.id} className="mb-2 rounded-2xl border border-line bg-paper p-4">
              <div className="flex items-baseline justify-between">
                <p className="font-semibold">{plan?.name}</p>
                <p className="text-sm font-semibold text-forest tabular">{creditsLeft(p)} de {p.credits}</p>
              </div>
              <Progress value={(creditsLeft(p) / p.credits) * 100} className="mt-3" label="Clases disponibles" />
              <p className={cn("mt-2 text-xs", soon ? "font-semibold text-danger" : "text-ink-soft")}>
                {soon ? "Por vencer: " : "Vigente hasta "} {fmt.date(p.expiresAt)}
              </p>
            </div>
          );
        })
      ) : (
        <div className="rounded-2xl bg-sand-soft p-4 text-sm">
          <p className="font-semibold">No tienes un paquete vigente</p>
          <p className="mt-1 text-ink-soft">Compra uno para reservar con créditos.</p>
          <Button size="sm" className="mt-3" onClick={() => go("packages")}>Ver paquetes</Button>
        </div>
      )}
      {expiredWithCredits ? (
        <div className="mt-2 flex gap-2.5 rounded-2xl bg-danger-soft p-3.5 text-sm text-danger">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Tu {byId(state.plans, expiredWithCredits.planId)?.name} venció el {fmt.date(expiredWithCredits.expiresAt)} con {plural(creditsLeft(expiredWithCredits), "clase", "clases")} sin usar. Los créditos vencidos no se pueden usar.
          </p>
        </div>
      ) : null}

      <H2>Programas para {child.name} ({formatAge(age)})</H2>
      <ul className="space-y-2">
        {recommended.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => go("book", { programId: p.id })} className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-sage-soft p-4 text-left">
              <span>
                <span className="block font-semibold">{p.name}</span>
                <span className="mt-0.5 block text-xs text-ink-soft">{p.summary}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-forest" aria-hidden />
            </button>
          </li>
        ))}
        {!recommended.length ? <li className="text-sm text-ink-soft">No hay programas para esta edad en la demo.</li> : null}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reservar
// ---------------------------------------------------------------------------

export function BookScreen({ state, childId, openBooking, initialProgram, initialDate }: Ctx & { initialProgram?: string; initialDate?: string }) {
  const now = new Date();
  const child = byId(state.children, childId)!;
  const age = ageInMonths(child.birthDate);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => toISODate(addDays(new Date(), i))), []);
  const [date, setDate] = useState(initialDate ?? days[0]!);
  const [part, setPart] = useState<"all" | "am" | "pm">("all");
  const [onlyAge, setOnlyAge] = useState(true);
  const [programId, setProgramId] = useState<string>(initialProgram ?? "");
  const run = useDemoAction();
  const [waitMsg, setWaitMsg] = useState<string | null>(null);

  const sessions = state.sessions
    .filter((s) => s.date === date && !isPast(s, now))
    .filter((s) => (part === "all" ? true : part === "am" ? s.time < "13:00" : s.time >= "13:00"))
    .filter((s) => (programId ? s.programId === programId : true))
    .filter((s) => (onlyAge ? programFits(byId(state.programs, s.programId)!, age) : true))
    .sort((a, b) => a.time.localeCompare(b.time));

  const countFor = (d: string) =>
    state.sessions.filter((s) => s.date === d && !isPast(s, now) && (!onlyAge || programFits(byId(state.programs, s.programId)!, age))).length;

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 scrollbar-none">
        <div className="flex gap-1.5 pb-1" role="radiogroup" aria-label="Fecha">
          {days.map((d) => {
            const on = d === date;
            const n = countFor(d);
            return (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setDate(d)}
                aria-label={`${fmt.day(d)}, ${n} clases`}
                className={cn("flex w-12 shrink-0 cursor-pointer flex-col items-center rounded-2xl py-2 transition", on ? "bg-forest text-cream" : "bg-paper", n === 0 && !on && "opacity-45")}
              >
                <span className="text-[0.62rem] font-semibold uppercase">{fmt.weekdayLetter(d)}</span>
                <span className="font-display text-lg leading-tight">{fmt.dayNumber(d)}</span>
                <span className={cn("mt-0.5 size-1 rounded-full", n ? (on ? "bg-sand" : "bg-forest/50") : "bg-transparent")} aria-hidden />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <Seg label="Horario" value={part} onChange={setPart} options={[{ id: "all", label: "Todo el día" }, { id: "am", label: "Mañana" }, { id: "pm", label: "Tarde" }]} />
        <div className="flex gap-2">
          <select
            aria-label="Programa"
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            className="h-9 min-w-0 flex-1 rounded-full border border-line bg-paper px-3 text-xs font-semibold"
          >
            <option value="">Todos los programas</option>
            {state.programs.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            type="button"
            aria-pressed={onlyAge}
            onClick={() => setOnlyAge((v) => !v)}
            className={cn("h-9 shrink-0 cursor-pointer rounded-full border px-3 text-xs font-semibold", onlyAge ? "border-forest bg-sage-soft text-forest" : "border-line bg-paper text-ink-soft")}
          >
            Solo su edad
          </button>
        </div>
      </div>

      {waitMsg ? <p role="status" className="mt-4 rounded-xl bg-sage-soft p-3 text-sm text-forest">{waitMsg}</p> : null}

      <h2 className="mb-2 mt-6 text-sm font-semibold">{fmt.day(date)}</h2>
      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest/30 p-6 text-center text-sm text-ink-soft">
          No hay clases con estos filtros. Prueba otro día{onlyAge ? " o desactiva “Solo su edad”" : ""}.
        </div>
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => {
            const program = byId(state.programs, s.programId)!;
            const left = seatsLeft(state, s);
            const fits = programFits(program, age);
            const mine = state.bookings.find((b) => b.sessionId === s.id && b.childId === childId && SEAT_STATUSES.includes(b.status));
            const waiting = state.waitlist.filter((w) => w.sessionId === s.id);
            const myWait = waiting.findIndex((w) => w.childId === childId);
            return (
              <li key={s.id} className="rounded-2xl border border-line bg-paper p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink-soft tabular">{s.time}–{endTime(s.time, s.durationMin)}</p>
                    <p className="mt-0.5 font-semibold leading-tight">{program.name}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">{byId(state.instructors, s.instructorId)?.name} · {s.room}</p>
                  </div>
                  <span className={cn("shrink-0 text-xs font-semibold", left === 0 ? "text-danger" : left <= 2 ? "text-[color-mix(in_oklab,var(--kanu-clay)_45%,var(--kanu-ink))]" : "text-forest")}>
                    {left === 0 ? "Llena" : `${left} ${left === 1 ? "lugar" : "lugares"}`}
                  </span>
                </div>
                <Progress value={((s.capacity - left) / s.capacity) * 100} className="mt-3" tone={left === 0 ? "danger" : "forest"} label={`Ocupación ${s.capacity - left} de ${s.capacity}`} />
                <div className="mt-3">
                  {mine ? (
                    <Badge tone="forest"><CheckCircle2 /> {child.name} ya tiene lugar</Badge>
                  ) : !fits ? (
                    <p className="text-xs text-ink-soft">Para {program.minMonths}–{program.maxMonths} meses · no corresponde a la edad de {child.name}</p>
                  ) : left === 0 ? (
                    myWait >= 0 ? (
                      <Badge tone="sand"><Clock /> En lista de espera · posición {myWait + 1}</Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const res = run((st) => joinWaitlist(st, s.id, childId));
                          setWaitMsg(res.message);
                        }}
                      >
                        Unirme a la lista de espera {waiting.length ? `(${waiting.length})` : ""}
                      </Button>
                    )
                  ) : (
                    <Button size="sm" onClick={() => openBooking(s.id)}>Reservar</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}


// ---------------------------------------------------------------------------
// Mis clases
// ---------------------------------------------------------------------------

export function ClassesScreen({ state, childId, familyId, openBooking }: Ctx) {
  const now = new Date();
  const run = useDemoAction();
  const [view, setView] = useState<"next" | "history" | "wait">("next");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [moveId, setMoveId] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);
  const child = byId(state.children, childId)!;

  const rows = state.bookings
    .filter((b) => b.childId === childId)
    .map((b) => ({ b, s: byId(state.sessions, b.sessionId)! }))
    .filter((r) => r.s);
  const upcoming = rows.filter((r) => r.b.status === "confirmed" && !isPast(r.s, now)).sort((a, z) => (a.s.date + a.s.time).localeCompare(z.s.date + z.s.time));
  const history = rows.filter((r) => !(r.b.status === "confirmed" && !isPast(r.s, now))).sort((a, z) => (z.s.date + z.s.time).localeCompare(a.s.date + a.s.time));
  const waits = state.waitlist.filter((w) => w.childId === childId);
  const stats = attendanceStats(state, childId);

  const cancelling = cancelId ? byId(state.bookings, cancelId) : undefined;
  const policy = cancelId ? cancellationPolicy(state, cancelId, now) : null;

  return (
    <div>
      <Seg
        label="Mis clases"
        value={view}
        onChange={setView}
        options={[
          { id: "next", label: "Próximas", count: upcoming.length },
          { id: "history", label: "Historial" },
          { id: "wait", label: "Espera", count: waits.length },
        ]}
      />
      {flash ? (
        <p role="status" className={cn("mt-4 rounded-xl p-3 text-sm", flash.ok ? "bg-sage-soft text-forest" : "bg-danger-soft text-danger")}>{flash.text}</p>
      ) : null}

      {view === "next" ? (
        <ul className="mt-4 space-y-2">
          {upcoming.length === 0 ? <li className="rounded-2xl border border-dashed border-forest/30 p-6 text-center text-sm text-ink-soft">Sin clases próximas para {child.name}.</li> : null}
          {upcoming.map(({ b, s }) => (
            <li key={b.id} className="rounded-2xl border border-line bg-paper p-4">
              <SessionLine state={state} session={s} />
              <p className="mt-2 text-xs text-ink-soft">{paymentLabel(state, b)}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setMoveId(b.id)}><Repeat2 /> Reprogramar</Button>
                <Button size="sm" variant="ghost" onClick={() => setCancelId(b.id)}><CalendarX2 /> Cancelar</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {view === "history" ? (
        <div className="mt-4">
          <div className="mb-4 grid grid-cols-3 gap-2 text-center">
            <Stat label="Asistencias" value={String(stats.attended)} />
            <Stat label="Faltas" value={String(stats.total - stats.attended)} />
            <Stat label="Asistencia" value={stats.total ? `${Math.round(stats.rate * 100)}%` : "—"} />
          </div>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
            {history.length === 0 ? <li className="p-5 text-center text-sm text-ink-soft">Aún no hay historial.</li> : null}
            {history.map(({ b, s }) => (
              <li key={b.id} className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0"><SessionLine state={state} session={s} /></div>
                <BookingStatusBadge status={b.status === "confirmed" ? "attended" : b.status} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {view === "wait" ? (
        <ul className="mt-4 space-y-2">
          {waits.length === 0 ? <li className="rounded-2xl border border-dashed border-forest/30 p-6 text-center text-sm text-ink-soft">No estás en ninguna lista de espera. Cuando una clase está llena puedes anotarte desde “Reservar”.</li> : null}
          {waits.map((w) => {
            const s = byId(state.sessions, w.sessionId);
            if (!s) return null;
            const queue = state.waitlist.filter((x) => x.sessionId === w.sessionId).sort((a, z) => a.createdAt.localeCompare(z.createdAt));
            const pos = queue.findIndex((x) => x.id === w.id) + 1;
            const free = seatsLeft(state, s) > 0 && !isPast(s, now);
            return (
              <li key={w.id} className={cn("rounded-2xl border p-4", free ? "border-forest bg-sage-soft" : "border-line bg-paper")}>
                <SessionLine state={state} session={s} />
                <p className="mt-2 text-xs font-semibold">{free ? "¡Hay un lugar disponible!" : `Posición ${pos} en la lista`}</p>
                <div className="mt-3 flex gap-2">
                  {free ? <Button size="sm" onClick={() => openBooking(s.id)}>Reservar ahora</Button> : null}
                  <Button size="sm" variant="ghost" onClick={() => { const r = run((st) => leaveWaitlist(st, w.id)); setFlash({ ok: r.ok, text: r.message }); }}>Salir de la lista</Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <PhoneSheet open={!!cancelling} onClose={() => setCancelId(null)} title="Cancelar clase">
        {cancelling && policy ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-sand-soft p-4"><SessionLine state={state} session={byId(state.sessions, cancelling.sessionId)!} /></div>
            {policy.onTime ? (
              <p className="flex gap-2 rounded-xl bg-sage-soft p-3 text-sm text-forest">
                <Undo2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                {cancelling.payment === "package" ? "Faltan más de " + policies.cancelWindowHours + " h: la clase regresará a tu paquete." : cancelling.payment === "card" ? "Faltan más de " + policies.cancelWindowHours + " h: se reembolsará tu pago." : "Se cancelará el cobro pendiente."}
              </p>
            ) : (
              <p className="flex gap-2 rounded-xl bg-danger-soft p-3 text-sm text-danger">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                Faltan menos de {policies.cancelWindowHours} h. Según la política, la clase {cancelling.payment === "package" ? "se descontará de tu paquete" : "no es reembolsable"}.
              </p>
            )}
            <div className="grid gap-2">
              <Button
                variant="danger"
                onClick={() => {
                  const r = run((st) => cancel(st, cancelling.id, "family"));
                  setFlash({ ok: r.ok, text: r.message });
                  setCancelId(null);
                }}
              >
                Sí, cancelar
              </Button>
              <Button variant="ghost" onClick={() => setCancelId(null)}>Conservar mi lugar</Button>
            </div>
          </div>
        ) : null}
      </PhoneSheet>

      <PhoneSheet open={!!moveId} onClose={() => setMoveId(null)} title="Reprogramar">
        {moveId ? (
          <RescheduleList
            state={state}
            bookingId={moveId}
            familyId={familyId}
            onDone={(ok, text) => {
              setFlash({ ok, text });
              if (ok) setMoveId(null);
            }}
          />
        ) : null}
      </PhoneSheet>
    </div>
  );
}

function paymentLabel(state: DemoState, b: Booking) {
  if (b.payment === "package") {
    const p = byId(state.familyPackages, b.familyPackageId);
    return `Pagada con crédito · ${byId(state.plans, p?.planId ?? "")?.name ?? "paquete"}`;
  }
  if (b.payment === "card") return `Pagada con tarjeta · ${money(byId(state.payments, b.paymentId)?.amount ?? 0)}`;
  if (b.payment === "trial") return "Clase muestra · pago en recepción";
  return "Pago pendiente en recepción";
}

function RescheduleList({ state, bookingId, onDone }: { state: DemoState; bookingId: string; familyId: string; onDone: (ok: boolean, text: string) => void }) {
  const run = useDemoAction();
  const now = new Date();
  const b = byId(state.bookings, bookingId)!;
  const current = byId(state.sessions, b.sessionId)!;
  const policy = cancellationPolicy(state, bookingId, now);
  const [pending, setPending] = useState<string | null>(null);
  const limit = addDays(now, 14).getTime();
  const options = state.sessions
    .filter((s) => s.programId === current.programId && s.id !== current.id && !isPast(s, now) && sessionStart(s.date, s.time).getTime() < limit)
    .sort((a, z) => (a.date + a.time).localeCompare(z.date + z.time));

  if (!policy.onTime) {
    return (
      <p className="rounded-xl bg-danger-soft p-3 text-sm text-danger">
        Solo puedes reprogramar con al menos {policies.cancelWindowHours} h de anticipación. Esta clase empieza en {Math.max(0, Math.floor(policy.hours))} h.
      </p>
    );
  }
  return (
    <div>
      <p className="mb-3 text-sm text-ink-soft">Mismo programa, próximos 14 días. Sin costo.</p>
      <ul className="space-y-2">
        {options.map((s) => {
          const left = seatsLeft(state, s);
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={left === 0 || pending !== null}
                onClick={async () => {
                  setPending(s.id);
                  await new Promise((r) => setTimeout(r, 600));
                  const r = run((st) => reschedule(st, bookingId, s.id));
                  setPending(null);
                  onDone(r.ok, r.message);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-line px-4 py-3 text-left text-sm transition hover:border-forest/40 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>
                  <span className="block font-semibold">{fmt.short(s.date)} · {s.time}</span>
                  <span className="block text-xs text-ink-soft">{s.room}</span>
                </span>
                {pending === s.id ? <Loader2 className="size-4 animate-spin" /> : <span className={cn("text-xs font-semibold", left ? "text-forest" : "text-danger")}>{left ? `${left} lugares` : "Llena"}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-paper p-3">
      <p className="font-display text-2xl leading-none tabular">{value}</p>
      <p className="mt-1 text-[0.68rem] text-ink-soft">{label}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Paquetes
// ---------------------------------------------------------------------------

export function PackagesScreen({ state, familyId }: Ctx) {
  const now = new Date();
  const run = useDemoAction();
  const [buying, setBuying] = useState<string | null>(null);
  const [card, setCard] = useState<CardOutcome>("approved");
  const [phase, setPhase] = useState<"choose" | "processing" | "done" | "error">("choose");
  const [msg, setMsg] = useState("");
  const pkgs = familyPackagesSorted(state, familyId);
  const active = pkgs.filter((p) => packageStatus(p, now) === "active");
  const past = pkgs.filter((p) => packageStatus(p, now) !== "active");
  const plan = buying ? byId(state.plans, buying) : undefined;

  const close = () => {
    setBuying(null);
    setPhase("choose");
  };

  return (
    <div>
      <H2>Vigentes</H2>
      {active.length === 0 ? <p className="rounded-2xl bg-sand-soft p-4 text-sm">No tienes paquetes vigentes.</p> : null}
      {active.map((p) => (
        <div key={p.id} className="mb-2 rounded-2xl border border-line bg-paper p-4">
          <div className="flex items-baseline justify-between">
            <p className="font-semibold">{byId(state.plans, p.planId)?.name}</p>
            <p className="text-sm font-semibold text-forest tabular">{creditsLeft(p)} de {p.credits}</p>
          </div>
          <Progress value={(creditsLeft(p) / p.credits) * 100} className="mt-3" label="Clases disponibles" />
          <p className={cn("mt-2 text-xs", isExpiringSoon(p, now) ? "font-semibold text-danger" : "text-ink-soft")}>Vence {fmt.date(p.expiresAt)}</p>
        </div>
      ))}

      <H2>Comprar paquete</H2>
      <ul className="space-y-2">
        {state.plans.map((pl) => (
          <li key={pl.id}>
            <button type="button" onClick={() => setBuying(pl.id)} className={cn("flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl p-4 text-left", pl.featured ? "bg-forest text-cream" : "border border-line bg-paper")}>
              <span>
                <span className="block font-semibold">{pl.name}</span>
                <span className={cn("block text-xs", pl.featured ? "text-cream/75" : "text-ink-soft")}>{money(pl.price / pl.credits)} por clase · {pl.validityDays} días</span>
              </span>
              <span className="font-display text-xl">{money(pl.price)}</span>
            </button>
          </li>
        ))}
      </ul>

      {past.length ? (
        <>
          <H2>Anteriores</H2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
            {past.map((p) => {
              const st = packageStatus(p, now);
              return (
                <li key={p.id} className="flex items-center justify-between p-4 text-sm">
                  <span>
                    <span className="block font-semibold">{byId(state.plans, p.planId)?.name}</span>
                    <span className="block text-xs text-ink-soft">{p.used} de {p.credits} usadas · {fmt.date(p.purchasedAt)}</span>
                  </span>
                  <Badge tone={st === "expired" ? "danger" : "neutral"}>{st === "expired" ? "Vencido" : st === "depleted" ? "Agotado" : "Cancelado"}</Badge>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      <PhoneSheet open={!!plan} onClose={close} title={plan ? plan.name : ""}>
        {plan ? (
          phase === "processing" ? (
            <div className="flex flex-col items-center py-10" role="status">
              <Loader2 className="size-8 animate-spin text-forest" aria-hidden />
              <p className="mt-3 font-semibold">Procesando pago simulado…</p>
            </div>
          ) : phase === "done" ? (
            <div className="text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-forest text-cream"><Package className="size-6" /></div>
              <p className="mt-4 font-display text-xl" role="status">{msg}</p>
              <p className="mt-1 text-sm text-ink-soft">{plan.credits} clases disponibles por {plan.validityDays} días.</p>
              <Button className="mt-5 w-full" onClick={close}>Listo</Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-baseline justify-between rounded-2xl bg-sand-soft p-4">
                <span className="text-sm">{plan.credits} clases · {plan.validityDays} días</span>
                <span className="font-display text-2xl">{money(plan.price)}</span>
              </div>
              {phase === "error" ? <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm text-danger">{msg}</p> : null}
              <CardPicker value={card} onChange={setCard} />
              <Button
                className="w-full"
                size="lg"
                onClick={async () => {
                  setPhase("processing");
                  await new Promise((r) => setTimeout(r, 900));
                  const r = run((st) => purchasePackage(st, familyId, plan.id, card));
                  setMsg(r.message);
                  setPhase(r.ok ? "done" : "error");
                }}
              >
                Pagar {money(plan.price)}
              </Button>
            </div>
          )
        ) : null}
      </PhoneSheet>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Cuenta
// ---------------------------------------------------------------------------

export function AccountScreen({ state, familyId, onLogout, onChildAdded }: Ctx & { onLogout: () => void; onChildAdded: (id: string) => void }) {
  const run = useDemoAction();
  const family = byId(state.families, familyId)!;
  const kids = state.children.filter((c) => c.familyId === familyId);
  const payments = state.payments.filter((p) => p.familyId === familyId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [err, setErr] = useState<string | null>(null);

  return (
    <div>
      <H2>Tutor</H2>
      <div className="rounded-2xl border border-line bg-paper p-4 text-sm">
        <p className="font-semibold">{family.tutorName}</p>
        <p className="text-ink-soft">{family.email}</p>
        <p className="text-ink-soft">{family.phone}</p>
      </div>

      <H2>Mis hijos</H2>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
        {kids.map((k) => {
          const st = attendanceStats(state, k.id);
          return (
            <li key={k.id} className="flex items-center justify-between p-4 text-sm">
              <span>
                <span className="block font-semibold">{k.name}</span>
                <span className="block text-xs text-ink-soft">{formatAge(ageInMonths(k.birthDate))} · nació {fmt.date(k.birthDate + "T12:00:00")}</span>
              </span>
              <span className="text-right text-xs text-ink-soft">
                <span className="block font-semibold text-ink">{st.attended}</span> asistencias
              </span>
            </li>
          );
        })}
      </ul>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setAdding(true)}><Plus /> Registrar a otro hijo(a)</Button>

      <H2>Historial de pagos</H2>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
        {payments.length === 0 ? <li className="p-4 text-sm text-ink-soft">Sin pagos.</li> : null}
        {payments.map((p) => (
          <li key={p.id} className="flex items-start justify-between gap-3 p-4 text-sm">
            <span className="min-w-0">
              <span className="block font-semibold">{p.concept}</span>
              <span className="block text-xs text-ink-soft">
                {fmt.date(p.createdAt)} · {p.method === "card" ? `Tarjeta •••• ${p.last4 ?? ""}` : p.method === "transfer" ? "Transferencia" : "Recepción"}
              </span>
              {p.failureReason ? <span className="block text-xs text-danger">{p.failureReason}</span> : null}
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-semibold tabular">{money(p.amount)}</span>
              <PaymentStatusBadge status={p.status} />
            </span>
          </li>
        ))}
      </ul>

      <Button variant="ghost" className="mt-6 w-full" onClick={onLogout}>Cerrar sesión</Button>

      <PhoneSheet open={adding} onClose={() => setAdding(false)} title="Registrar hijo(a)">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const r = run((st) => addChild(st, familyId, name, birth));
            if (!r.ok) return setErr(r.message);
            setErr(null);
            setName("");
            setBirth("");
            setAdding(false);
            if (r.data) onChildAdded(r.data.childId);
          }}
        >
          <Field label="Nombre" htmlFor="kid-name">
            <Input id="kid-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre ficticio" autoComplete="off" />
          </Field>
          <Field label="Fecha de nacimiento" htmlFor="kid-birth">
            <Input id="kid-birth" type="date" max={toISODate(new Date())} value={birth} onChange={(e) => setBirth(e.target.value)} />
          </Field>
          {err ? <p role="alert" className="text-sm text-danger">{err}</p> : null}
          <Button type="submit" className="w-full">Guardar</Button>
        </form>
      </PhoneSheet>
    </div>
  );
}
