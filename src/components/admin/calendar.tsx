"use client";

import { Check, ChevronLeft, ChevronRight, Clock, Pencil, Plus, UserPlus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Progress } from "@/components/ui/misc";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { rooms } from "@/config/demo";
import { addDays, ageInMonths, endTime, fmt, formatAge, sessionStart, toISODate } from "@/lib/dates";
import { book, cancel, cancellationPolicy, setAttendance, upsertSession } from "@/lib/demo/engine";
import { activePackages, byId, creditsLeft, isPast, packageCovers, programFits, SEAT_STATUSES, seatsTaken, sessionBookings, weekDates } from "@/lib/demo/selectors";
import { useDemoAction } from "@/lib/demo/store";
import type { ClassSession, DemoState, Tone } from "@/lib/demo/types";
import { cn, uid } from "@/lib/utils";
import { BookingStatusBadge } from "../portal/status";
import { PageHeader, useAdminState } from "./admin-shell";

const toneBg: Record<Tone, string> = {
  sage: "bg-sage-soft border-sage",
  clay: "bg-clay-soft border-clay",
  sand: "bg-sand-soft border-sand",
  forest: "bg-forest/10 border-forest/40",
};

export function CalendarView() {
  const state = useAdminState();
  const [view, setView] = useState<"week" | "day">("week");
  const [anchor, setAnchor] = useState(() => toISODate(new Date()));
  const [instructor, setInstructor] = useState("");
  const [program, setProgram] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const anchorDate = new Date(anchor + "T12:00:00");
  const dates = view === "week" ? weekDates(anchorDate) : [anchor];
  const filtered = (d: string) =>
    state.sessions
      .filter((s) => s.date === d && (!instructor || s.instructorId === instructor) && (!program || s.programId === program))
      .sort((a, b) => a.time.localeCompare(b.time));

  const shift = (n: number) => setAnchor(toISODate(addDays(anchorDate, view === "week" ? n * 7 : n)));
  const rangeLabel = view === "week" ? `${fmt.short(dates[0]!)} – ${fmt.short(dates[dates.length - 1]!)}` : fmt.day(anchor);

  const visible = dates.flatMap(filtered);
  const cap = visible.reduce((a, s) => a + s.capacity, 0);
  const taken = visible.reduce((a, s) => a + seatsTaken(state, s.id), 0);
  const full = visible.filter((s) => seatsTaken(state, s.id) >= s.capacity).length;

  return (
    <div>
      <PageHeader title="Calendario" description={`${visible.length} clases · ${taken} de ${cap} lugares ocupados · ${full} llenas`}>
        <Button onClick={() => setCreating(true)}><Plus /> Nueva clase</Button>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs value={view} onValueChange={(v) => setView(v as "week" | "day")}>
          <TabsList aria-label="Vista">
            <TabsTrigger value="week">Semana</TabsTrigger>
            <TabsTrigger value="day">Día</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => shift(-1)} aria-label="Anterior"><ChevronLeft /></Button>
          <Button variant="outline" size="sm" onClick={() => setAnchor(toISODate(new Date()))}>Hoy</Button>
          <Button variant="outline" size="icon-sm" onClick={() => shift(1)} aria-label="Siguiente"><ChevronRight /></Button>
        </div>
        <p className="text-sm font-semibold" aria-live="polite">{rangeLabel}</p>
        <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
          <NativeSelect aria-label="Filtrar por instructora" value={instructor} onChange={(e) => setInstructor(e.target.value)} className="h-9 sm:w-48">
            <option value="">Todas las instructoras</option>
            {state.instructors.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </NativeSelect>
          <NativeSelect aria-label="Filtrar por programa" value={program} onChange={(e) => setProgram(e.target.value)} className="h-9 sm:w-52">
            <option value="">Todos los programas</option>
            {state.programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </NativeSelect>
        </div>
      </div>

      {view === "week" ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[900px] grid-cols-6 gap-3">
            {dates.map((d) => {
              const isToday = d === toISODate(new Date());
              return (
                <div key={d}>
                  <button type="button" onClick={() => { setAnchor(d); setView("day"); }} className={cn("mb-2 flex w-full cursor-pointer items-baseline gap-2 rounded-lg px-1 py-1 text-left hover:bg-paper", isToday && "text-forest")}>
                    <span className="text-xs font-semibold uppercase">{fmt.weekdayLetter(d)}</span>
                    <span className="font-display text-xl">{fmt.dayNumber(d)}</span>
                    {isToday ? <span className="ml-auto text-[0.62rem] font-bold uppercase tracking-wider">Hoy</span> : null}
                  </button>
                  <ul className="space-y-2">
                    {filtered(d).map((s) => <SessionBlock key={s.id} state={state} s={s} onOpen={() => setOpenId(s.id)} />)}
                    {filtered(d).length === 0 ? <li className="rounded-xl border border-dashed border-line p-3 text-center text-xs text-ink-soft">Sin clases</li> : null}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <DayList state={state} sessions={filtered(anchor)} onOpen={setOpenId} />
      )}

      <Dialog open={!!openId} onOpenChange={(o) => !o && setOpenId(null)}>
        {openId && byId(state.sessions, openId) ? <SessionPanel state={state} sessionId={openId} /> : null}
      </Dialog>

      <Dialog open={creating} onOpenChange={setCreating}>
        {creating ? (
          <DialogContent title="Nueva clase" description="Se agrega al calendario y queda disponible en el portal de padres.">
            <SessionForm state={state} initial={{ date: anchor }} onSaved={() => setCreating(false)} />
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}

function SessionBlock({ state, s, onOpen }: { state: DemoState; s: ClassSession; onOpen: () => void }) {
  const p = byId(state.programs, s.programId)!;
  const taken = seatsTaken(state, s.id);
  const isFull = taken >= s.capacity;
  const wl = state.waitlist.filter((w) => w.sessionId === s.id).length;
  const past = isPast(s);
  const recent = state.bookings.some((b) => b.sessionId === s.id && b.source !== "seed" && SEAT_STATUSES.includes(b.status));
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn("w-full cursor-pointer rounded-xl border-l-[3px] px-3 py-2.5 text-left transition hover:shadow-md", toneBg[p.tone], past && "opacity-60")}
        aria-label={`${p.name}, ${s.time}, ${taken} de ${s.capacity} lugares`}
      >
        <div className="flex items-center justify-between gap-1 text-[0.7rem] font-semibold text-ink-soft">
          <span className="tabular">{s.time}</span>
          <span className="tabular">{taken}/{s.capacity}</span>
        </div>
        <p className="mt-0.5 text-[0.8rem] font-semibold leading-tight">{p.name}</p>
        <p className="truncate text-[0.68rem] text-ink-soft">{byId(state.instructors, s.instructorId)?.name.split(" ")[0]} · {s.room}</p>
        {isFull || wl || recent ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {isFull ? <Badge tone="danger">Llena</Badge> : null}
            {wl ? <Badge tone="sand">{wl} en espera</Badge> : null}
            {recent ? <Badge tone="forest">Nueva</Badge> : null}
          </div>
        ) : null}
      </button>
    </li>
  );
}

function DayList({ state, sessions, onOpen }: { state: DemoState; sessions: ClassSession[]; onOpen: (id: string) => void }) {
  if (!sessions.length) return <p className="rounded-2xl border border-dashed border-line p-10 text-center text-sm text-ink-soft">No hay clases este día con los filtros elegidos.</p>;
  return (
    <ul className="space-y-3">
      {sessions.map((s) => {
        const p = byId(state.programs, s.programId)!;
        const roster = sessionBookings(state, s.id);
        return (
          <li key={s.id} className="grid gap-4 rounded-2xl border border-line bg-paper p-5 md:grid-cols-[7rem_1fr_auto]">
            <div>
              <p className="font-display text-2xl tabular">{s.time}</p>
              <p className="text-xs text-ink-soft">hasta {endTime(s.time, s.durationMin)}</p>
            </div>
            <div className="min-w-0">
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-ink-soft">{byId(state.instructors, s.instructorId)?.name} · {s.room}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {roster.length === 0 ? <span className="text-xs text-ink-soft">Sin reservaciones</span> : null}
                {roster.map((b) => (
                  <span key={b.id} className={cn("rounded-full px-2.5 py-1 text-xs font-medium", b.status === "attended" ? "bg-forest text-cream" : b.status === "no_show" ? "bg-danger-soft text-danger" : "bg-sage-soft")}>
                    {byId(state.children, b.childId)?.name}
                    {b.payment === "trial" ? " · muestra" : ""}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4 md:flex-col md:items-end">
              <span className="text-sm font-semibold tabular">{roster.length}/{s.capacity}</span>
              <Button size="sm" variant="outline" onClick={() => onOpen(s.id)}>Abrir</Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SessionPanel({ state, sessionId }: { state: DemoState; sessionId: string }) {
  const run = useDemoAction();
  const s = byId(state.sessions, sessionId)!;
  const p = byId(state.programs, s.programId)!;
  const roster = sessionBookings(state, s.id);
  const cancelled = state.bookings.filter((b) => b.sessionId === s.id && !SEAT_STATUSES.includes(b.status));
  const waitlist = state.waitlist.filter((w) => w.sessionId === s.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const [mode, setMode] = useState<"view" | "edit" | "add">("view");
  const started = isPast(s);
  const taken = roster.length;

  return (
    <DialogContent side="right" title={p.name} description={`${fmt.day(s.date)} · ${s.time}–${endTime(s.time, s.durationMin)} · ${s.room}`}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div className="mb-1 flex justify-between text-sm"><span>Ocupación</span><span className="font-semibold tabular">{taken} de {s.capacity}</span></div>
          <Progress value={(taken / s.capacity) * 100} tone={taken >= s.capacity ? "clay" : "forest"} label="Ocupación" />
        </div>
        {mode === "view" ? (
          <>
            <Button size="sm" variant="outline" onClick={() => setMode("edit")}><Pencil /> Editar</Button>
            <Button size="sm" onClick={() => setMode("add")} disabled={taken >= s.capacity || isPast(s)}><UserPlus /> Reservar</Button>
          </>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-ink-soft">Instructora: {byId(state.instructors, s.instructorId)?.name} · Edades {p.minMonths}–{p.maxMonths} meses</p>

      {mode === "edit" ? (
        <div className="mt-6 rounded-2xl border border-line p-4">
          <SessionForm state={state} initial={s} onSaved={() => setMode("view")} onCancel={() => setMode("view")} />
        </div>
      ) : null}
      {mode === "add" ? <AdminBooking state={state} session={s} onDone={() => setMode("view")} /> : null}

      <h3 className="mb-2 mt-7 text-sm font-semibold">Lista de asistencia</h3>
      {!started ? <p className="mb-2 text-xs text-ink-soft">La asistencia se registra una vez iniciada la clase.</p> : null}
      <ul className="divide-y divide-line rounded-2xl border border-line">
        {roster.length === 0 ? <li className="p-4 text-sm text-ink-soft">Sin reservaciones.</li> : null}
        {roster.map((b) => {
          const c = byId(state.children, b.childId);
          const f = byId(state.families, b.familyId);
          const pol = cancellationPolicy(state, b.id);
          return (
            <li key={b.id} className="flex flex-wrap items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {c?.name} <span className="font-normal text-ink-soft">· {c ? formatAge(ageInMonths(c.birthDate)) : ""}</span>
                </p>
                <p className="truncate text-xs text-ink-soft">
                  {f?.tutorName} · {b.payment === "package" ? "Crédito" : b.payment === "card" ? "Tarjeta" : b.payment === "trial" ? "Clase muestra" : "Pago en recepción"}
                  {b.source !== "seed" ? ` · vía ${b.source === "admin" ? "recepción" : b.source === "web" ? "sitio web" : "portal"}` : ""}
                </p>
              </div>
              {started ? (
                <div className="flex gap-1" role="group" aria-label={`Asistencia de ${c?.name}`}>
                  <Button size="sm" variant={b.status === "attended" ? "default" : "outline"} aria-pressed={b.status === "attended"} onClick={() => run((st) => setAttendance(st, b.id, b.status === "attended" ? "confirmed" : "attended"), { notify: true })}>
                    <Check /> Asistió
                  </Button>
                  <Button size="sm" variant={b.status === "no_show" ? "danger" : "outline"} aria-pressed={b.status === "no_show"} onClick={() => run((st) => setAttendance(st, b.id, b.status === "no_show" ? "confirmed" : "no_show"), { notify: true })}>
                    <X /> Faltó
                  </Button>
                </div>
              ) : (
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => run((st) => cancel(st, b.id, "admin"), { notify: true })} title={pol.onTime ? "Cancelación a tiempo: se devuelve crédito o pago" : "Cancelación tardía: aplica política"}>
                    Cancelar
                  </Button>
                  {!pol.onTime ? (
                    <Button size="sm" variant="ghost" onClick={() => run((st) => cancel(st, b.id, "admin", new Date(), true), { notify: true })} title="Cancelar devolviendo el crédito como excepción">
                      Cancelar sin cargo
                    </Button>
                  ) : null}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <h3 className="mb-2 mt-7 text-sm font-semibold">Lista de espera</h3>
      <ul className="divide-y divide-line rounded-2xl border border-line">
        {waitlist.length === 0 ? <li className="p-4 text-sm text-ink-soft">Nadie en espera.</li> : null}
        {waitlist.map((w, i) => (
          <li key={w.id} className="flex items-center justify-between p-3.5 text-sm">
            <span>{i + 1}. {byId(state.children, w.childId)?.name} <span className="text-ink-soft">· {byId(state.families, w.familyId)?.tutorName}</span></span>
            {w.notifiedAt ? <Badge tone="sage">Avisada</Badge> : <Badge tone="neutral"><Clock /> Esperando</Badge>}
          </li>
        ))}
      </ul>

      {cancelled.length ? (
        <>
          <h3 className="mb-2 mt-7 text-sm font-semibold">Cancelaciones</h3>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {cancelled.map((b) => (
              <li key={b.id} className="flex items-center justify-between p-3.5 text-sm">
                <span>{byId(state.children, b.childId)?.name}</span>
                <BookingStatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </DialogContent>
  );
}

function AdminBooking({ state, session, onDone }: { state: DemoState; session: ClassSession; onDone: () => void }) {
  const run = useDemoAction();
  const program = byId(state.programs, session.programId)!;
  const at = sessionStart(session.date, session.time);
  const [q, setQ] = useState("");
  const [childId, setChildId] = useState("");
  const [method, setMethod] = useState<"package" | "reception">("package");
  const [override, setOverride] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const candidates = useMemo(() => {
    const already = new Set(sessionBookings(state, session.id).map((b) => b.childId));
    return state.children
      .filter((c) => !already.has(c.id))
      .map((c) => ({ c, fits: programFits(program, ageInMonths(c.birthDate, at)), fam: byId(state.families, c.familyId) }))
      .filter((x) => !q || `${x.c.name} ${x.fam?.tutorName}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => Number(b.fits) - Number(a.fits) || a.c.name.localeCompare(b.c.name));
  }, [state, session.id, program, at, q]);

  const chosen = byId(state.children, childId);
  const pkg = chosen ? activePackages(state, chosen.familyId).find((p) => packageCovers(p, session)) : undefined;

  return (
    <form
      className="mt-6 space-y-4 rounded-2xl border border-line p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!chosen) return setError("Elige un alumno.");
        const m = method === "package" && pkg ? "package" : "reception";
        const r = run((st) => book(st, { sessionId: session.id, childId: chosen.id, method: m, familyPackageId: pkg?.id, source: "admin", allowAgeOverride: override }), { notify: true });
        if (r.ok) onDone();
        else setError(r.message);
      }}
    >
      <p className="text-sm font-semibold">Reservación administrativa</p>
      <Field label="Buscar alumno o tutor" htmlFor="ab-q">
        <Input id="ab-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre…" />
      </Field>
      <Field label="Alumno" htmlFor="ab-child">
        <NativeSelect id="ab-child" value={childId} onChange={(e) => setChildId(e.target.value)}>
          <option value="">Selecciona…</option>
          {candidates.slice(0, 80).map(({ c, fits, fam }) => (
            <option key={c.id} value={c.id}>
              {c.name} · {formatAge(ageInMonths(c.birthDate))} · {fam?.tutorName}{fits ? "" : " (fuera de rango)"}
            </option>
          ))}
        </NativeSelect>
      </Field>
      {chosen ? (
        <fieldset className="space-y-2 text-sm">
          <legend className="mb-1 text-xs font-semibold text-ink-soft">Cobro</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name="ab-m" checked={method === "package"} disabled={!pkg} onChange={() => setMethod("package")} className="accent-[var(--kanu-forest)]" />
            {pkg ? `Usar crédito (${creditsLeft(pkg)} disponibles)` : "Sin paquete vigente"}
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="ab-m" checked={method === "reception" || !pkg} onChange={() => setMethod("reception")} className="accent-[var(--kanu-forest)]" />
            Cobro pendiente en recepción
          </label>
          <label className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
            <input type="checkbox" checked={override} onChange={(e) => setOverride(e.target.checked)} className="accent-[var(--kanu-forest)]" />
            Permitir fuera del rango de edad (excepción autorizada)
          </label>
        </fieldset>
      ) : null}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>Cancelar</Button>
        <Button type="submit">Reservar</Button>
      </div>
    </form>
  );
}

function SessionForm({ state, initial, onSaved, onCancel }: { state: DemoState; initial: Partial<ClassSession>; onSaved: () => void; onCancel?: () => void }) {
  const run = useDemoAction();
  const [form, setForm] = useState({
    date: initial.date ?? toISODate(new Date()),
    time: initial.time ?? "12:00",
    programId: initial.programId ?? state.programs[0]!.id,
    instructorId: initial.instructorId ?? state.instructors[0]!.id,
    room: initial.room ?? rooms[0],
    capacity: initial.capacity ?? 8,
  });
  const [error, setError] = useState<string | null>(null);
  const isNew = !initial.id;

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (isNew && sessionStart(form.date, form.time).getTime() < Date.now()) return setError("No se pueden crear clases en el pasado.");
        const program = byId(state.programs, form.programId)!;
        const session: ClassSession = {
          id: initial.id ?? uid("s"),
          date: form.date,
          time: form.time,
          programId: form.programId,
          instructorId: form.instructorId,
          room: form.room,
          capacity: Number(form.capacity),
          durationMin: initial.durationMin ?? program.durationMin,
          custom: initial.custom ?? isNew,
        };
        const r = run((st) => upsertSession(st, session), { notify: true });
        if (r.ok) onSaved();
        else setError(r.message);
      }}
    >
      <Field label="Fecha" htmlFor="sf-date"><Input id="sf-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></Field>
      <Field label="Hora" htmlFor="sf-time"><Input id="sf-time" type="time" step={900} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required /></Field>
      <Field label="Programa" htmlFor="sf-prog">
        <NativeSelect id="sf-prog" value={form.programId} onChange={(e) => setForm({ ...form, programId: e.target.value })}>
          {state.programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Instructora" htmlFor="sf-ins">
        <NativeSelect id="sf-ins" value={form.instructorId} onChange={(e) => setForm({ ...form, instructorId: e.target.value })}>
          {state.instructors.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Sala" htmlFor="sf-room">
        <NativeSelect id="sf-room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })}>
          {rooms.map((r) => <option key={r} value={r}>{r}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Cupo" htmlFor="sf-cap">
        <Input id="sf-cap" type="number" min={1} max={20} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
      </Field>
      {error ? <p role="alert" className="text-sm text-danger sm:col-span-2">{error}</p> : null}
      <div className="flex justify-end gap-2 sm:col-span-2">
        {onCancel ? <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button> : null}
        <Button type="submit">{isNew ? "Crear clase" : "Guardar cambios"}</Button>
      </div>
    </form>
  );
}
