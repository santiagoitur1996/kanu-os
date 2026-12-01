"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SHOOTERS, STUDIO_HOURS } from "@/config/studio";
import { addDays, addMinutes, combine, datePart, fmt, minutesOf, parseLocal, startOfMonth, startOfWeek, timePart, toISODate } from "@/lib/dates";
import { adminUpdateBooking, bookingBalance, bookingPaid, cancelBooking, createBooking, payBalance, quote, refundPolicy } from "@/lib/demo/engine";
import { bookingLabel, clientName, spaceName, staffName } from "@/lib/demo/selectors";
import { useAction } from "@/lib/demo/store";
import type { Booking, DemoState } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn, money } from "@/lib/utils";
import { PageHeader, useAdmin } from "./shell";

type View = "day" | "week" | "month";
const START_H = 8;
const END_H = 20;
const HOUR_PX = 52;
const SPACE_STYLE: Record<string, string> = {
  "sp-a": "bg-ink text-ivory",
  "sp-b": "bg-olive text-ivory",
  "sp-ext": "bg-taupe text-ink",
};

function EventBlock({ s, b, onOpen, compact }: { s: DemoState; b: Booking; onOpen: () => void; compact?: boolean }) {
  const top = ((minutesOf(timePart(b.start)) - START_H * 60) / 60) * HOUR_PX;
  const h = (b.durationMin / 60) * HOUR_PX;
  const buffer = (s.catalog.settings.bufferMin / 60) * HOUR_PX;
  const cancelled = b.status === "cancelled";
  return (
    <>
      {!cancelled ? <div className="absolute inset-x-1 bg-[repeating-linear-gradient(135deg,rgba(37,37,34,0.07)_0_4px,transparent_4px_8px)]" style={{ top: top + h, height: buffer }} aria-hidden title="Intervalo entre sesiones" /> : null}
      <button
        type="button"
        onClick={onOpen}
        className={cn("absolute inset-x-1 cursor-pointer overflow-hidden rounded-[3px] px-2 py-1 text-left text-[0.68rem] leading-tight transition hover:brightness-110", cancelled ? "border border-dashed border-danger/50 bg-danger-soft text-danger line-through opacity-70" : SPACE_STYLE[b.spaceId])}
        style={{ top, height: Math.max(22, h - 2) }}
      >
        <span className="block font-semibold">{fmt.time(b.start)} {clientName(s, b.clientId)}</span>
        {!compact ? <span className="block opacity-80">{bookingLabel(s, b)}</span> : null}
        {!compact && h > 70 ? <span className="block opacity-70">{staffName(s, b.photographerId)}</span> : null}
      </button>
    </>
  );
}

function TimeGrid({ s, columns, onOpen, onCreate, now }: { s: DemoState; columns: { key: string; label: React.ReactNode; date: string; filter: (b: Booking) => boolean }[]; onOpen: (b: Booking) => void; onCreate: (date: string, time: string, spaceId?: string) => void; now: Date }) {
  const hours = Array.from({ length: END_H - START_H }, (_, i) => START_H + i);
  return (
    <div className="overflow-x-auto border border-line bg-paper">
      <div className="grid min-w-[760px]" style={{ gridTemplateColumns: `56px repeat(${columns.length}, minmax(0,1fr))` }}>
        <div className="sticky top-0 border-b border-line" />
        {columns.map((c) => (
          <div key={c.key} className={cn("border-b border-l border-line px-2 py-2 text-xs", c.date === toISODate(now) && "bg-sand-soft")}>{c.label}</div>
        ))}
        <div className="relative">
          {hours.map((h) => (
            <div key={h} className="pr-2 text-right text-[0.65rem] text-ink-soft tabular" style={{ height: HOUR_PX }}>{String(h).padStart(2, "0")}:00</div>
          ))}
        </div>
        {columns.map((c) => {
          const hrs = STUDIO_HOURS[parseLocal(c.date).getDay()];
          const items = s.bookings.filter((b) => datePart(b.start) === c.date && c.filter(b));
          return (
            <div key={c.key} className="relative border-l border-line" style={{ height: hours.length * HOUR_PX }}>
              {hours.map((h) => {
                const open = hrs && h * 60 >= minutesOf(hrs.open) && h * 60 < minutesOf(hrs.close);
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={!open}
                    aria-label={open ? `Nueva sesión ${fmt.short(c.date)} ${h}:00` : undefined}
                    onClick={() => onCreate(c.date, `${String(h).padStart(2, "0")}:00`, c.key.startsWith("sp-") ? c.key : undefined)}
                    className={cn("block w-full border-b border-line/70", open ? "cursor-cell hover:bg-sand-soft/60" : "cursor-default bg-ink/[0.035]")}
                    style={{ height: HOUR_PX }}
                  />
                );
              })}
              {items.map((b) => <EventBlock key={b.id} s={s} b={b} onOpen={() => onOpen(b)} compact={columns.length > 5} />)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Agenda() {
  const s = useAdmin();
  const now = useNow();
  const [view, setView] = useState<View>("week");
  const [cursor, setCursor] = useState(() => toISODate(new Date()));
  const [showCancelled, setShowCancelled] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [create, setCreate] = useState<{ date: string; time: string; spaceId?: string } | null>(null);
  const base = parseLocal(cursor);
  const visible = (b: Booking) => showCancelled || b.status !== "cancelled";

  const shift = (dir: number) => {
    const d = view === "day" ? addDays(base, dir) : view === "week" ? addDays(base, 7 * dir) : new Date(base.getFullYear(), base.getMonth() + dir, 1);
    setCursor(toISODate(d));
  };
  const title = view === "day" ? fmt.long(cursor) : view === "week" ? `Semana del ${fmt.dayMonth(toISODate(startOfWeek(base)))}` : fmt.monthLong(base);
  const open = openId ? s.bookings.find((b) => b.id === openId) : null;

  return (
    <div>
      <PageHeader
        title="Agenda"
        description="Considera duración de cada paquete, el intervalo entre sesiones (zona rayada) y la disponibilidad de espacios y fotógrafas."
        actions={<Button onClick={() => setCreate({ date: toISODate(addDays(now, 1)), time: "10:00" })}><Plus /> Nueva sesión</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" aria-label="Anterior" onClick={() => shift(-1)}><ChevronLeft /></Button>
          <Button variant="outline" size="sm" onClick={() => setCursor(toISODate(new Date()))}>Hoy</Button>
          <Button variant="outline" size="icon-sm" aria-label="Siguiente" onClick={() => shift(1)}><ChevronRight /></Button>
        </div>
        <p className="font-display text-2xl">{title}</p>
        <div className="ml-auto flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-ink-soft"><Switch checked={showCancelled} onCheckedChange={setShowCancelled} aria-label="Mostrar canceladas" /> Canceladas</label>
          <Tabs value={view} onValueChange={(v) => setView(v as View)}>
            <TabsList>
              <TabsTrigger value="day">Día</TabsTrigger>
              <TabsTrigger value="week">Semana</TabsTrigger>
              <TabsTrigger value="month">Mes</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      <div className="mb-3 flex flex-wrap gap-4 text-[0.7rem] text-ink-soft">
        {s.spaces.map((sp) => <span key={sp.id} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-[2px]", SPACE_STYLE[sp.id]?.split(" ")[0])} />{sp.name}</span>)}
        <span className="flex items-center gap-1.5"><span className="size-2.5 bg-[repeating-linear-gradient(135deg,rgba(37,37,34,0.25)_0_2px,transparent_2px_4px)]" />Intervalo de {s.catalog.settings.bufferMin} min</span>
      </div>

      {view === "day" ? (
        <TimeGrid
          s={s}
          now={now}
          onOpen={(b) => setOpenId(b.id)}
          onCreate={(date, time, spaceId) => setCreate({ date, time, spaceId })}
          columns={s.spaces.map((sp) => ({ key: sp.id, date: cursor, label: <span className="font-semibold">{sp.name}</span>, filter: (b) => b.spaceId === sp.id && visible(b) }))}
        />
      ) : view === "week" ? (
        <TimeGrid
          s={s}
          now={now}
          onOpen={(b) => setOpenId(b.id)}
          onCreate={(date, time) => setCreate({ date, time })}
          columns={Array.from({ length: 7 }, (_, i) => {
            const d = toISODate(addDays(startOfWeek(base), i));
            return { key: d, date: d, label: <button type="button" className="cursor-pointer text-left" onClick={() => { setCursor(d); setView("day"); }}><span className="text-ink-soft">{fmt.weekday(d)}</span> <span className="font-display text-lg">{Number(d.slice(8))}</span></button>, filter: visible };
          })}
        />
      ) : (
        <MonthGrid s={s} base={base} now={now} visible={visible} onOpen={(b) => setOpenId(b.id)} onDay={(d) => { setCursor(d); setView("day"); }} />
      )}

      {open ? <BookingDialog key={open.id} s={s} booking={open} onClose={() => setOpenId(null)} now={now} /> : null}
      {create ? <CreateDialog s={s} initial={create} onClose={() => setCreate(null)} /> : null}
    </div>
  );
}

function MonthGrid({ s, base, now, visible, onOpen, onDay }: { s: DemoState; base: Date; now: Date; visible: (b: Booking) => boolean; onOpen: (b: Booking) => void; onDay: (d: string) => void }) {
  const start = startOfWeek(startOfMonth(base));
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  return (
    <div className="grid grid-cols-7 gap-px border border-line bg-line">
      {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <div key={d} className="bg-paper px-2 py-1.5 text-[0.68rem] font-semibold text-ink-soft">{d}</div>)}
      {cells.map((d) => {
        const iso = toISODate(d);
        const items = s.bookings.filter((b) => datePart(b.start) === iso && visible(b)).sort((a, b) => a.start.localeCompare(b.start));
        const inMonth = d.getMonth() === base.getMonth();
        return (
          <div key={iso} className={cn("min-h-28 bg-paper p-1.5", !inMonth && "bg-ivory text-ink/35", iso === toISODate(now) && "bg-sand-soft")}>
            <button type="button" onClick={() => onDay(iso)} className="cursor-pointer px-1 font-display text-lg tabular hover:underline">{d.getDate()}</button>
            <ul className="mt-1 space-y-0.5">
              {items.slice(0, 4).map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => onOpen(b)} className={cn("block w-full cursor-pointer truncate rounded-[2px] px-1.5 py-0.5 text-left text-[0.65rem]", b.status === "cancelled" ? "bg-danger-soft text-danger line-through" : SPACE_STYLE[b.spaceId])}>
                    {fmt.time(b.start)} {clientName(s, b.clientId)}
                  </button>
                </li>
              ))}
              {items.length > 4 ? <li className="px-1 text-[0.62rem] text-ink-soft">+{items.length - 4} más</li> : null}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function BookingDialog({ s, booking: b, onClose, now }: { s: DemoState; booking: Booking; onClose: () => void; now: Date }) {
  const run = useAction();
  const [mode, setMode] = useState<"view" | "edit" | "cancel">("view");
  const [date, setDate] = useState(datePart(b.start));
  const [time, setTime] = useState(timePart(b.start));
  const [spaceId, setSpaceId] = useState(b.spaceId);
  const [ph, setPh] = useState(b.photographerId);
  const [duration, setDuration] = useState(b.durationMin);
  const [fullRefund, setFullRefund] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pol = refundPolicy(s, b, now);
  const bal = bookingBalance(s, b);
  const svc = s.catalog.services.find((x) => x.id === b.serviceId);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent side="right" title={`${clientName(s, b.clientId)}`} description={`${b.code} · ${bookingLabel(s, b)}`}>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={b.status === "cancelled" ? "danger" : b.status === "completed" ? "sand" : "success"}>{b.status === "cancelled" ? "Cancelada" : b.status === "completed" ? "Realizada" : "Confirmada"}</Badge>
          <Badge tone="outline">{b.source === "portal" ? "Reservada en portal" : b.source === "backoffice" ? "Creada en Back Office" : "Histórico"}</Badge>
          {b.contractSignedAt ? <Badge tone="olive">Contrato aceptado</Badge> : <Badge tone="taupe">Contrato pendiente</Badge>}
          {b.reschedules ? <Badge tone="neutral">Reprogramada ×{b.reschedules}</Badge> : null}
        </div>

        {mode === "view" ? (
          <>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div><dt className="text-xs text-ink-soft">Fecha</dt><dd>{fmt.long(b.start)}</dd></div>
              <div><dt className="text-xs text-ink-soft">Horario</dt><dd>{fmt.range(b.start, b.durationMin)} ({b.durationMin} min)</dd></div>
              <div><dt className="text-xs text-ink-soft">Espacio</dt><dd>{spaceName(s, b.spaceId)}</dd></div>
              <div><dt className="text-xs text-ink-soft">Fotógrafa</dt><dd>{staffName(s, b.photographerId)}</dd></div>
              <div><dt className="text-xs text-ink-soft">Total</dt><dd className="tabular">{money(b.total)}</dd></div>
              <div><dt className="text-xs text-ink-soft">Pagado / saldo</dt><dd className="tabular">{money(bookingPaid(s, b.id))} / <span className={bal ? "text-danger" : ""}>{money(bal)}</span></dd></div>
              <div className="col-span-2"><dt className="text-xs text-ink-soft">Extras</dt><dd>{b.addOnIds.length ? b.addOnIds.map((id) => s.catalog.addOns.find((a) => a.id === id)?.name).join(", ") : "—"}</dd></div>
              {b.cancelReason ? <div className="col-span-2"><dt className="text-xs text-ink-soft">Motivo de cancelación</dt><dd>{b.cancelReason}</dd></div> : null}
            </dl>
            <div className="mt-6 flex flex-wrap gap-2">
              {b.status === "confirmed" ? <Button variant="outline" onClick={() => setMode("edit")}>Editar / reprogramar</Button> : null}
              {b.status === "confirmed" && bal > 0 ? <Button variant="outline" onClick={() => run((x, n) => payBalance(x, b.id, "manual", n), { notify: true })}>Registrar pago de saldo</Button> : null}
              {b.status === "confirmed" ? <Button variant="ghost" className="text-danger" onClick={() => setMode("cancel")}>Cancelar</Button> : null}
            </div>
            <div className="mt-6 flex gap-4 text-xs">
              <Link href={`/admin/clientes#${b.clientId}`} className="text-olive hover:underline">Expediente del cliente →</Link>
              <Link href="/admin/proyectos" className="text-olive hover:underline">Proyecto →</Link>
            </div>
            <div className="mt-8">
              <p className="eyebrow">Historial</p>
              <ul className="mt-2 space-y-1 text-xs text-ink-soft">
                {[...b.history].reverse().map((h, i) => <li key={i}><span className="tabular">{fmt.dateTime(h.at)}</span> — {h.label}</li>)}
              </ul>
            </div>
            {svc ? <p className="mt-6 text-xs text-ink-soft">Preparación enviada al cliente: {svc.preparation[0]}</p> : null}
          </>
        ) : mode === "edit" ? (
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const r = run((x, n) => adminUpdateBooking(x, b.id, { start: combine(date, time), spaceId, photographerId: ph, durationMin: duration }, n), { notify: true });
              if (r.ok) setMode("view");
              else setError(r.message);
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="Fecha" htmlFor="e-date"><Input id="e-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <Field label="Hora" htmlFor="e-time"><Input id="e-time" type="time" step={1800} value={time} onChange={(e) => setTime(e.target.value)} /></Field>
              <Field label="Espacio" htmlFor="e-sp">
                <NativeSelect id="e-sp" value={spaceId} onChange={(e) => setSpaceId(e.target.value)}>
                  {s.spaces.filter((sp) => svc?.spaceIds.includes(sp.id)).map((sp) => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
                </NativeSelect>
              </Field>
              <Field label="Fotógrafa" htmlFor="e-ph">
                <NativeSelect id="e-ph" value={ph} onChange={(e) => setPh(e.target.value)}>
                  {SHOOTERS.map((id) => <option key={id} value={id}>{staffName(s, id)}</option>)}
                </NativeSelect>
              </Field>
              <Field label="Duración (min)" htmlFor="e-dur"><Input id="e-dur" type="number" min={30} step={15} value={duration} onChange={(e) => setDuration(Number(e.target.value) || b.durationMin)} /></Field>
              <div className="flex items-end text-xs text-ink-soft">Termina a las {timePart(addMinutes(combine(date, time), duration))}</div>
            </div>
            {error ? <p role="alert" className="border-l-2 border-danger bg-danger-soft p-3 text-sm text-danger">{error}</p> : null}
            <div className="flex gap-2">
              <Button type="submit">Guardar cambios</Button>
              <Button type="button" variant="ghost" onClick={() => { setMode("view"); setError(null); }}>Volver</Button>
            </div>
          </form>
        ) : (
          <div className="mt-6">
            <p className="text-sm">Política aplicable: <strong>{pol.tier.label}</strong> ({pol.tier.refundPct}% de devolución). Faltan {pol.days} días.</p>
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-ink-soft">Pagado</dt><dd className="tabular">{money(pol.paid)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Reembolso</dt><dd className="tabular">{money(fullRefund ? pol.paid : pol.refund)}</dd></div>
            </dl>
            <label className="mt-4 flex items-center gap-2 text-sm"><Switch checked={fullRefund} onCheckedChange={setFullRefund} aria-label="Reembolso completo por excepción" /> Reembolso completo por excepción (cancelación del estudio)</label>
            <div className="mt-6 flex gap-2">
              <Button variant="danger" onClick={() => { run((x, n) => cancelBooking(x, b.id, { by: "estudio", reason: "Cancelada desde Back Office", fullRefund }, n), { notify: true }); onClose(); }}>Confirmar cancelación</Button>
              <Button variant="ghost" onClick={() => setMode("view")}>Volver</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateDialog({ s, initial, onClose }: { s: DemoState; initial: { date: string; time: string; spaceId?: string }; onClose: () => void }) {
  const run = useAction();
  const [clientId, setClientId] = useState(s.clients[1]?.id ?? s.clients[0]!.id);
  const [packageId, setPackageId] = useState(s.catalog.packages[0]!.id);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [spaceId, setSpaceId] = useState(initial.spaceId ?? "");
  const [ph, setPh] = useState("");
  const [registerPayment, setRegisterPayment] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const q = quote(s, packageId, addOnIds);
  const pkg = s.catalog.packages.find((p) => p.id === packageId)!;
  const svc = s.catalog.services.find((x) => x.id === pkg.serviceId)!;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent side="right" title="Nueva sesión" description="Se crea la reservación, el proyecto y (opcionalmente) el anticipo, igual que desde el portal.">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const r = run((x, n) => createBooking(x, { clientId, packageId, addOnIds, start: combine(date, time), plan: "deposit", card: "manual", source: "backoffice", registerPayment, spaceId: spaceId || undefined, photographerId: ph || undefined }, n), { notify: true });
            if (r.ok) onClose();
            else setError(r.message);
          }}
        >
          <Field label="Cliente" htmlFor="n-cl">
            <NativeSelect id="n-cl" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              {[...s.clients].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Paquete" htmlFor="n-pk">
            <NativeSelect id="n-pk" value={packageId} onChange={(e) => { setPackageId(e.target.value); setSpaceId(""); }}>
              {s.catalog.services.map((sv) => (
                <optgroup key={sv.id} label={sv.name}>
                  {s.catalog.packages.filter((p) => p.serviceId === sv.id).map((p) => <option key={p.id} value={p.id}>{sv.name} · {p.name} ({p.durationMin} min · {money(p.price)})</option>)}
                </optgroup>
              ))}
            </NativeSelect>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha" htmlFor="n-d"><Input id="n-d" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <Field label="Hora" htmlFor="n-t"><Input id="n-t" type="time" step={1800} value={time} onChange={(e) => setTime(e.target.value)} /></Field>
            <Field label="Espacio" htmlFor="n-sp">
              <NativeSelect id="n-sp" value={spaceId} onChange={(e) => setSpaceId(e.target.value)}>
                <option value="">Asignar automáticamente</option>
                {s.spaces.filter((sp) => svc.spaceIds.includes(sp.id)).map((sp) => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
              </NativeSelect>
            </Field>
            <Field label="Fotógrafa" htmlFor="n-ph">
              <NativeSelect id="n-ph" value={ph} onChange={(e) => setPh(e.target.value)}>
                <option value="">Asignar automáticamente</option>
                {SHOOTERS.map((id) => <option key={id} value={id}>{staffName(s, id)}</option>)}
              </NativeSelect>
            </Field>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-[0.78rem] font-semibold text-ink-soft">Extras</legend>
            <div className="flex flex-wrap gap-2">
              {s.catalog.addOns.filter((a) => a.active).map((a) => {
                const on = addOnIds.includes(a.id);
                return <button key={a.id} type="button" aria-pressed={on} onClick={() => setAddOnIds(on ? addOnIds.filter((x) => x !== a.id) : [...addOnIds, a.id])} className={cn("cursor-pointer border px-2.5 py-1 text-xs", on ? "border-ink bg-ink text-ivory" : "border-line")}>{a.name}</button>;
              })}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm"><Switch checked={registerPayment} onCheckedChange={setRegisterPayment} aria-label="Registrar anticipo" /> Registrar anticipo de {money(q.deposit)} como recibido</label>
          <p className="text-xs text-ink-soft">Total {money(q.total)} · duración {q.durationMin} min · termina {timePart(addMinutes(combine(date, time), q.durationMin))}</p>
          {error ? <p role="alert" className="border-l-2 border-danger bg-danger-soft p-3 text-sm text-danger">{error}</p> : null}
          <Button type="submit" className="w-full">Crear reservación</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
