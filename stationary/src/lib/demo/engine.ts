/**
 * Motor de reglas de la demostración.
 * Funciones puras: reciben el estado y devuelven un estado nuevo + resultado.
 * No dependen de React ni de LocalStorage, para poder probarse y migrarse a un backend real.
 */
import { SHOOTERS, STUDIO_HOURS } from "@/config/studio";
import { addMinutes, combine, datePart, daysBetween, fromISODate, minutesOf, parseLocal, timeOf, timePart, toLocalDateTime } from "@/lib/dates";
import type {
  ActionResult,
  Booking,
  Channel,
  Client,
  DemoState,
  Gallery,
  ID,
  Lead,
  LeadStage,
  Notification,
  OrderLine,
  Payment,
  PaymentKind,
  Project,
  ProjectStage,
  TestCardId,
} from "./types";
import { galleryMediaIds, type Scene } from "@/config/media";

type Out<T = undefined> = { state: DemoState; result: ActionResult<T> };

const ok = <T,>(state: DemoState, message: string, data: T): Out<T> => ({ state, result: { ok: true, message, data } });
const fail = <T = undefined,>(state: DemoState, message: string, code?: string): Out<T> => ({ state, result: { ok: false, message, code } });

let counter = 0;
export function makeId(prefix: string): string {
  counter = (counter + 1) % 1e6;
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

const nowStr = (now: Date) => toLocalDateTime(now);

/* ───────────────────────── Catálogo y cotización ───────────────────────── */

export function getService(s: DemoState, id: ID) {
  return s.catalog.services.find((x) => x.id === id);
}
export function getPackage(s: DemoState, id: ID) {
  return s.catalog.packages.find((x) => x.id === id);
}
export function getClient(s: DemoState, id: ID) {
  return s.clients.find((x) => x.id === id);
}

export function quote(s: DemoState, packageId: ID, addOnIds: ID[], plan: "deposit" | "full" = "deposit") {
  const pkg = getPackage(s, packageId);
  const addOns = s.catalog.addOns.filter((a) => addOnIds.includes(a.id));
  const base = pkg?.price ?? 0;
  const extras = addOns.reduce((acc, a) => acc + a.price, 0);
  const total = base + extras;
  const deposit = Math.round((total * s.catalog.settings.depositPct) / 100);
  const durationMin = (pkg?.durationMin ?? 60) + addOns.reduce((acc, a) => acc + a.extraMin, 0);
  const dueNow = plan === "full" ? total : deposit;
  return { base, extras, total, deposit, durationMin, dueNow, balanceAfter: total - dueNow, addOns, pkg };
}

/* ───────────────────────── Disponibilidad ───────────────────────── */

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && bStart < aEnd;
}

/** Busca un espacio y una fotógrafa libres para el intervalo, respetando el intervalo entre sesiones. */
export function findAssignment(
  s: DemoState,
  start: string,
  durationMin: number,
  serviceId: ID,
  opts: { ignoreBookingId?: ID; spaceId?: ID; photographerId?: ID } = {},
): { spaceId: ID; photographerId: ID } | null {
  const service = getService(s, serviceId);
  if (!service) return null;
  const buffer = s.catalog.settings.bufferMin;
  const st = parseLocal(start).getTime();
  const en = st + durationMin * 60000;
  const busy = s.bookings.filter((b) => b.status !== "cancelled" && b.id !== opts.ignoreBookingId && datePart(b.start) === datePart(start));
  const clash = (b: Booking) => {
    const bs = parseLocal(b.start).getTime() - buffer * 60000;
    const be = parseLocal(b.start).getTime() + (b.durationMin + buffer) * 60000;
    return overlaps(st, en, bs, be);
  };
  const spaces = opts.spaceId ? [opts.spaceId] : service.spaceIds;
  const shooters = opts.photographerId ? [opts.photographerId] : SHOOTERS;
  for (const sp of spaces) {
    // Las locaciones exteriores no se bloquean entre sí; los estudios sí.
    const spaceBusy = sp !== "sp-ext" && busy.some((b) => b.spaceId === sp && clash(b));
    if (spaceBusy) continue;
    for (const ph of shooters) {
      if (!busy.some((b) => b.photographerId === ph && clash(b))) return { spaceId: sp, photographerId: ph };
    }
  }
  return null;
}

export function isOpen(date: string, start: string, durationMin: number): boolean {
  const hours = STUDIO_HOURS[fromISODate(date).getDay()];
  if (!hours) return false;
  const st = minutesOf(start);
  return st >= minutesOf(hours.open) && st + durationMin <= minutesOf(hours.close);
}

export interface Slot {
  time: string;
  available: boolean;
  reason?: "past" | "busy";
}

export function slotsForDay(s: DemoState, date: string, durationMin: number, serviceId: ID, now: Date, ignoreBookingId?: ID): Slot[] {
  const hours = STUDIO_HOURS[fromISODate(date).getDay()];
  if (!hours) return [];
  const step = s.catalog.settings.slotStepMin;
  const out: Slot[] = [];
  for (let m = minutesOf(hours.open); m + durationMin <= minutesOf(hours.close); m += step) {
    const time = timeOf(m);
    const start = combine(date, time);
    // Se requiere reservar con al menos 24 h de anticipación.
    if (parseLocal(start).getTime() < now.getTime() + 24 * 36e5) {
      out.push({ time, available: false, reason: "past" });
      continue;
    }
    const a = findAssignment(s, start, durationMin, serviceId, { ignoreBookingId });
    out.push({ time, available: !!a, reason: a ? undefined : "busy" });
  }
  return out;
}

export function dayAvailability(s: DemoState, date: string, durationMin: number, serviceId: ID, now: Date): "closed" | "full" | "few" | "open" {
  const slots = slotsForDay(s, date, durationMin, serviceId, now);
  if (!slots.length) return "closed";
  const free = slots.filter((x) => x.available).length;
  if (free === 0) return "full";
  if (free <= 3) return "few";
  return "open";
}

/* ───────────────────────── Notificaciones simuladas ───────────────────────── */

export function notify(s: DemoState, n: Omit<Notification, "id" | "at">, now: Date): DemoState {
  const item: Notification = { ...n, id: makeId("nt"), at: nowStr(now) };
  return { ...s, notifications: [item, ...s.notifications].slice(0, 200) };
}

function msg(s: DemoState, clientId: ID, channel: Channel, title: string, body: string, now: Date, flow?: string) {
  return notify(s, { channel, audience: "cliente", clientId, title, body, flow }, now);
}

function studioMsg(s: DemoState, title: string, body: string, now: Date, flow?: string) {
  return notify(s, { channel: "sistema", audience: "estudio", title, body, flow }, now);
}

/* ───────────────────────── Pagos ───────────────────────── */

function cardLabel(card: TestCardId | "manual") {
  if (card === "manual") return "Registrado en estudio";
  return card === "approved" ? "Tarjeta de prueba •••• 4242" : "Tarjeta de prueba •••• 0002";
}

function charge(
  s: DemoState,
  p: { clientId: ID; bookingId?: ID; galleryId?: ID; projectId?: ID; kind: PaymentKind; amount: number; note: string },
  card: TestCardId | "manual",
  now: Date,
): { state: DemoState; payment: Payment } {
  const payment: Payment = {
    id: makeId("pay"),
    ...p,
    status: card === "declined" ? "declined" : "paid",
    method: cardLabel(card),
    at: nowStr(now),
  };
  return { state: { ...s, payments: [payment, ...s.payments] }, payment };
}

export function bookingPaid(s: DemoState, bookingId: ID): number {
  return s.payments
    .filter((p) => p.bookingId === bookingId && p.status === "paid" && (p.kind === "deposit" || p.kind === "balance" || p.kind === "full"))
    .reduce((a, p) => a + p.amount, 0);
}

export function bookingRefunded(s: DemoState, bookingId: ID): number {
  return -s.payments.filter((p) => p.bookingId === bookingId && p.kind === "refund").reduce((a, p) => a + p.amount, 0);
}

export function bookingBalance(s: DemoState, b: Booking): number {
  if (b.status === "cancelled") return 0;
  return Math.max(0, b.total - bookingPaid(s, b.id));
}

/* ───────────────────────── Reservaciones ───────────────────────── */

export interface BookingInput {
  clientId: ID;
  packageId: ID;
  addOnIds: ID[];
  start: string;
  plan: "deposit" | "full";
  card: TestCardId | "manual";
  source: Booking["source"];
  /** Para reservaciones del Back Office: registrar el anticipo como pagado. */
  registerPayment?: boolean;
  spaceId?: ID;
  photographerId?: ID;
}

function nextCode(s: DemoState) {
  const max = s.bookings.reduce((m, b) => Math.max(m, Number(b.code.replace(/\D/g, "")) || 0), 1000);
  return `ST-${max + 1}`;
}

export function createBooking(s: DemoState, input: BookingInput, now: Date): Out<{ booking: Booking; project: Project }> {
  const pkg = getPackage(s, input.packageId);
  const client = getClient(s, input.clientId);
  if (!pkg || !client) return fail(s, "Paquete o cliente no encontrado.");
  const service = getService(s, pkg.serviceId)!;
  const q = quote(s, pkg.id, input.addOnIds, input.plan);
  const date = datePart(input.start);
  if (!isOpen(date, timePart(input.start), q.durationMin)) return fail(s, "El horario está fuera del horario del estudio.", "closed");
  if (input.source === "portal" && parseLocal(input.start).getTime() < now.getTime() + 24 * 36e5)
    return fail(s, "Las reservaciones en línea requieren al menos 24 horas de anticipación.", "too_soon");
  const assign = findAssignment(s, input.start, q.durationMin, service.id, { spaceId: input.spaceId, photographerId: input.photographerId });
  if (!assign) return fail(s, "Ese horario acaba de ocuparse. Elige otro, por favor.", "busy");

  let state = s;
  const bookingId = makeId("bk");
  const projectId = makeId("pj");

  // 1. Cobro simulado (antes de bloquear el horario).
  const shouldCharge = input.source === "portal" || input.registerPayment;
  if (shouldCharge) {
    const kind: PaymentKind = input.plan === "full" ? "full" : "deposit";
    const res = charge(state, { clientId: client.id, bookingId, kind, amount: q.dueNow, note: `${kind === "full" ? "Pago total" : "Anticipo"} · ${service.name} ${pkg.name}` }, input.card, now);
    state = res.state;
    if (res.payment.status === "declined") {
      state = studioMsg(state, "Pago rechazado", `${client.name} intentó reservar ${service.name}; la tarjeta de prueba fue rechazada.`, now);
      return fail(state, "El banco de prueba rechazó el pago. No se realizó ningún cargo y el horario sigue disponible.", "declined");
    }
  }

  // 2. Reservación + bloqueo de horario.
  const booking: Booking = {
    id: bookingId,
    code: nextCode(state),
    clientId: client.id,
    serviceId: service.id,
    packageId: pkg.id,
    addOnIds: input.addOnIds,
    start: input.start,
    durationMin: q.durationMin,
    spaceId: assign.spaceId,
    photographerId: assign.photographerId,
    status: "confirmed",
    total: q.total,
    depositDue: q.deposit,
    createdAt: nowStr(now),
    reschedules: 0,
    projectId,
    history: [{ at: nowStr(now), label: input.source === "portal" ? "Reservación creada desde el portal" : "Reservación creada en Back Office" }],
    source: input.source,
  };

  // 3. Proyecto de producción.
  const dueAt = addMinutes(input.start, 60 * 24 * (input.addOnIds.includes("ad-express") ? 3 : 14));
  const project: Project = {
    id: projectId,
    bookingId,
    clientId: client.id,
    title: `${service.name} · ${client.name.split(" ")[0]}`,
    stage: "booked",
    owner: assign.photographerId,
    sessionAt: input.start,
    dueAt,
    contractedPhotos: pkg.includedPhotos,
    extraPhotos: 0,
    updatedAt: nowStr(now),
  };

  state = { ...state, bookings: [...state.bookings, booking], projects: [...state.projects, project] };

  // 4. CRM: el prospecto pasa a "Reservación confirmada" (o "Cliente recurrente").
  const previous = state.bookings.filter((b) => b.clientId === client.id && b.id !== bookingId && b.status !== "cancelled").length;
  const stage: LeadStage = previous > 0 ? "recurring" : "booked";
  const lead = state.leads.find((l) => l.clientId === client.id && l.stage !== "lost");
  if (lead) {
    state = { ...state, leads: state.leads.map((l) => (l.id === lead.id ? { ...l, stage, value: q.total, serviceId: service.id, updatedAt: nowStr(now) } : l)) };
  } else {
    const nl: Lead = { id: makeId("ld"), name: client.name, clientId: client.id, serviceId: service.id, stage, value: q.total, source: client.source, createdAt: nowStr(now), updatedAt: nowStr(now), note: "Reservó directamente." };
    state = { ...state, leads: [nl, ...state.leads] };
  }

  // 5. Mensajes simulados.
  state = msg(state, client.id, "email", "Reservación confirmada", `${service.name} · ${pkg.name}, ${input.start.replace("T", " ")}. Contrato e instrucciones disponibles en tu portal.`, now, "Confirmación de reservación");
  state = studioMsg(state, "Nueva reservación", `${client.name} reservó ${service.name} (${pkg.name}). ${shouldCharge ? `Anticipo de $${q.dueNow.toLocaleString("es-MX")} registrado.` : "Pago pendiente."}`, now);

  return ok(state, `Reservación ${booking.code} confirmada.`, { booking, project });
}

export function signContract(s: DemoState, bookingId: ID, now: Date): Out {
  const b = s.bookings.find((x) => x.id === bookingId);
  if (!b) return fail(s, "Reservación no encontrada.");
  if (b.contractSignedAt) return ok(s, "El contrato ya estaba aceptado.", undefined);
  const state = {
    ...s,
    bookings: s.bookings.map((x) => (x.id === bookingId ? { ...x, contractSignedAt: nowStr(now), history: [...x.history, { at: nowStr(now), label: "Contrato aceptado" }] } : x)),
  };
  return ok(studioMsg(state, "Contrato aceptado", `Reservación ${b.code}: contrato aceptado en el portal.`, now), "Contrato aceptado. Puedes descargarlo cuando quieras.", undefined);
}

export function payBalance(s: DemoState, bookingId: ID, card: TestCardId | "manual", now: Date): Out<Payment> {
  const b = s.bookings.find((x) => x.id === bookingId);
  if (!b || b.status === "cancelled") return fail(s, "Reservación no disponible.");
  const due = bookingBalance(s, b);
  if (due <= 0) return fail(s, "Esta reservación no tiene saldo pendiente.");
  const res = charge(s, { clientId: b.clientId, bookingId, kind: "balance", amount: due, note: `Liquidación ${b.code}` }, card, now);
  if (res.payment.status === "declined") return fail(res.state, "El pago fue rechazado por el banco de prueba. Intenta con otra tarjeta.", "declined");
  let state = { ...res.state, bookings: res.state.bookings.map((x) => (x.id === bookingId ? { ...x, history: [...x.history, { at: nowStr(now), label: "Saldo liquidado" }] } : x)) };
  state = msg(state, b.clientId, "email", "Pago recibido", `Liquidaste la reservación ${b.code}. ¡Gracias!`, now, "Comprobante de pago");
  return ok(state, "Saldo liquidado.", res.payment);
}

export function refundPolicy(s: DemoState, b: Booking, now: Date) {
  const days = daysBetween(now, parseLocal(b.start));
  const tiers = [...s.catalog.settings.cancellation].sort((a, c) => c.minDays - a.minDays);
  const tier = tiers.find((t) => days >= t.minDays) ?? tiers[tiers.length - 1]!;
  const paid = bookingPaid(s, b.id);
  const refund = Math.round((paid * tier.refundPct) / 100);
  return { days, tier, paid, refund, retained: paid - refund };
}

export function cancelBooking(s: DemoState, bookingId: ID, opts: { by: "cliente" | "estudio"; reason?: string; fullRefund?: boolean }, now: Date): Out<{ refund: number }> {
  const b = s.bookings.find((x) => x.id === bookingId);
  if (!b) return fail(s, "Reservación no encontrada.");
  if (b.status === "cancelled") return fail(s, "La reservación ya estaba cancelada.");
  if (b.status === "completed") return fail(s, "La sesión ya se realizó; no puede cancelarse.");
  const pol = refundPolicy(s, b, now);
  const refund = opts.fullRefund ? pol.paid : pol.refund;
  let state = s;
  if (refund > 0) {
    const pay: Payment = { id: makeId("pay"), clientId: b.clientId, bookingId, kind: "refund", amount: -refund, status: "paid", method: "Reembolso simulado", at: nowStr(now), note: `Reembolso ${b.code} (${opts.fullRefund ? "100% por excepción" : `${pol.tier.refundPct}%`})` };
    state = { ...state, payments: [pay, ...state.payments] };
  }
  state = {
    ...state,
    bookings: state.bookings.map((x) =>
      x.id === bookingId
        ? { ...x, status: "cancelled", cancelReason: opts.reason, history: [...x.history, { at: nowStr(now), label: `Cancelada por ${opts.by}${refund ? ` · reembolso $${refund.toLocaleString("es-MX")}` : " · sin reembolso"}` }] }
        : x,
    ),
    projects: state.projects.map((p) => (p.bookingId === bookingId ? { ...p, cancelled: true, updatedAt: nowStr(now) } : p)),
  };
  const client = getClient(state, b.clientId);
  state = msg(state, b.clientId, "email", "Reservación cancelada", `Tu reservación ${b.code} fue cancelada. ${refund ? `Reembolso de $${refund.toLocaleString("es-MX")} en proceso.` : "De acuerdo con la política, no aplica reembolso."}`, now, "Cancelación");
  state = studioMsg(state, "Horario liberado", `${client?.name ?? "Cliente"} canceló ${b.code}. El horario vuelve a estar disponible.`, now);
  return ok(state, refund ? `Reservación cancelada. Reembolso simulado de $${refund.toLocaleString("es-MX")}.` : "Reservación cancelada. No aplica reembolso.", { refund });
}

export function rescheduleBooking(s: DemoState, bookingId: ID, newStart: string, opts: { by: "cliente" | "estudio"; spaceId?: ID; photographerId?: ID }, now: Date): Out {
  const b = s.bookings.find((x) => x.id === bookingId);
  if (!b || b.status !== "confirmed") return fail(s, "Solo se pueden reprogramar reservaciones confirmadas.");
  if (opts.by === "cliente") {
    const hrs = (parseLocal(b.start).getTime() - now.getTime()) / 36e5;
    if (hrs < s.catalog.settings.rescheduleMinHours)
      return fail(s, `Los cambios desde el portal requieren ${s.catalog.settings.rescheduleMinHours} horas de anticipación. Escríbenos para revisarlo.`, "too_late");
    if (parseLocal(newStart).getTime() < now.getTime() + 24 * 36e5) return fail(s, "Elige un horario con al menos 24 horas de anticipación.");
  }
  if (!isOpen(datePart(newStart), timePart(newStart), b.durationMin)) return fail(s, "El nuevo horario está fuera del horario del estudio.");
  const assign = findAssignment(s, newStart, b.durationMin, b.serviceId, { ignoreBookingId: b.id, spaceId: opts.spaceId, photographerId: opts.photographerId });
  if (!assign) return fail(s, "El nuevo horario no está disponible.", "busy");
  let state: DemoState = {
    ...s,
    bookings: s.bookings.map((x) =>
      x.id === bookingId
        ? { ...x, start: newStart, spaceId: assign.spaceId, photographerId: assign.photographerId, reschedules: x.reschedules + 1, history: [...x.history, { at: nowStr(now), label: `Reprogramada por ${opts.by}: ${b.start.replace("T", " ")} → ${newStart.replace("T", " ")}` }] }
        : x,
    ),
    projects: s.projects.map((p) => (p.bookingId === bookingId ? { ...p, sessionAt: newStart, owner: assign.photographerId, updatedAt: nowStr(now) } : p)),
  };
  state = msg(state, b.clientId, "email", "Sesión reprogramada", `Tu sesión ${b.code} cambió al ${newStart.replace("T", " a las ")}.`, now, "Reprogramación");
  state = studioMsg(state, "Sesión reprogramada", `${b.code} se movió al ${newStart.replace("T", " ")}.`, now);
  return ok(state, "Sesión reprogramada.", undefined);
}

/* ───────────────────────── Proyectos y galerías ───────────────────────── */

const SCENE_BY_SERVICE: Record<string, Scene> = {
  "sv-retrato": "portrait",
  "sv-pareja": "couple",
  "sv-familia": "family",
  "sv-maternidad": "maternity",
  "sv-marca": "brand",
  "sv-boda": "couple",
};

export function buildGallery(s: DemoState, project: Project, now: Date, opts: { count?: number; seed?: number; status?: Gallery["status"] } = {}): Gallery {
  const b = s.bookings.find((x) => x.id === project.bookingId);
  const scene = SCENE_BY_SERVICE[b?.serviceId ?? ""] ?? "portrait";
  const count = opts.count ?? Math.max(24, Math.round(project.contractedPhotos * 1.8));
  const ids = galleryMediaIds(scene, count, opts.seed ?? project.id.length);
  const expires = new Date(now);
  expires.setDate(expires.getDate() + s.catalog.settings.galleryDays);
  return {
    id: makeId("gl"),
    projectId: project.id,
    clientId: project.clientId,
    title: project.title,
    coverMediaId: ids[0]!,
    status: opts.status ?? "published",
    photos: ids.map((m, i) => ({ id: `${m}`, mediaId: m, name: `STN_${String(1001 + i)}.jpg` })),
    favorites: [],
    selected: [],
    extrasPaid: 0,
    publishedAt: nowStr(now),
    expiresAt: toLocalDateTime(expires),
    updatedAt: nowStr(now),
  };
}

export function setProjectStage(s: DemoState, projectId: ID, stage: ProjectStage, now: Date): Out {
  const p = s.projects.find((x) => x.id === projectId);
  if (!p) return fail(s, "Proyecto no encontrado.");
  if (p.cancelled) return fail(s, "El proyecto pertenece a una reservación cancelada.");
  let state: DemoState = { ...s, projects: s.projects.map((x) => (x.id === projectId ? { ...x, stage, updatedAt: nowStr(now) } : x)) };
  const order: ProjectStage[] = ["booked", "shot", "culling", "editing", "published", "selection", "delivered"];
  const idx = order.indexOf(stage);
  // Sesión realizada → la reservación se marca como completada.
  if (idx >= 1) state = { ...state, bookings: state.bookings.map((b) => (b.id === p.bookingId && b.status === "confirmed" ? { ...b, status: "completed" } : b)) };
  // Galería publicada → se crea/publica la galería y se avisa al cliente.
  if (idx >= 4) {
    let gal = state.galleries.find((g) => g.projectId === projectId);
    if (!gal) {
      gal = buildGallery(state, p, now);
      state = { ...state, galleries: [...state.galleries, gal], projects: state.projects.map((x) => (x.id === projectId ? { ...x, galleryId: gal!.id } : x)) };
      state = msg(state, p.clientId, "email", "Tu galería está lista", `La galería “${p.title}” ya está disponible en tu portal para elegir tus favoritas.`, now, "Aviso de galería");
    } else if (gal.status === "draft") {
      state = { ...state, galleries: state.galleries.map((g) => (g.id === gal!.id ? { ...g, status: "published", publishedAt: nowStr(now) } : g)) };
    }
  }
  if (stage === "delivered") {
    state = {
      ...state,
      galleries: state.galleries.map((g) => (g.projectId === projectId ? { ...g, status: "delivered", deliveredAt: nowStr(now), confirmedAt: g.confirmedAt ?? nowStr(now) } : g)),
    };
    state = msg(state, p.clientId, "email", "Entrega final", `Tus fotografías finales de “${p.title}” están listas para descargar.`, now, "Entrega final");
  }
  return ok(state, "Proyecto actualizado.", undefined);
}

export function updateProject(s: DemoState, projectId: ID, patch: Partial<Pick<Project, "owner" | "dueAt" | "contractedPhotos" | "title">>, now: Date): Out {
  return ok({ ...s, projects: s.projects.map((p) => (p.id === projectId ? { ...p, ...patch, updatedAt: nowStr(now) } : p)) }, "Proyecto actualizado.", undefined);
}

export function galleryMath(s: DemoState, g: Gallery) {
  const project = s.projects.find((p) => p.id === g.projectId);
  const included = project?.contractedPhotos ?? 0;
  const selected = g.selected.length;
  const extras = Math.max(0, selected - included);
  const unpaidExtras = Math.max(0, extras - g.extrasPaid);
  const price = s.catalog.settings.extraPhotoPrice;
  return { included, selected, extras, unpaidExtras, price, due: unpaidExtras * price, remaining: Math.max(0, included - selected) };
}

function touchGallery(s: DemoState, galleryId: ID, fn: (g: Gallery) => Gallery): DemoState {
  return { ...s, galleries: s.galleries.map((g) => (g.id === galleryId ? fn(g) : g)) };
}

function syncProjectSelection(s: DemoState, galleryId: ID, now: Date): DemoState {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g) return s;
  const m = galleryMath(s, g);
  return {
    ...s,
    projects: s.projects.map((p) => {
      if (p.id !== g.projectId) return p;
      // La selección del cliente se refleja de inmediato en el pipeline.
      const stage: ProjectStage = p.stage === "published" && m.selected > 0 ? "selection" : p.stage;
      return { ...p, extraPhotos: m.extras, stage, updatedAt: nowStr(now) };
    }),
  };
}

export function toggleFavorite(s: DemoState, galleryId: ID, photoId: ID, now: Date): Out<boolean> {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g) return fail(s, "Galería no encontrada.");
  const on = !g.favorites.includes(photoId);
  const state = touchGallery(s, galleryId, (x) => ({ ...x, favorites: on ? [...x.favorites, photoId] : x.favorites.filter((f) => f !== photoId), updatedAt: nowStr(now) }));
  return ok(state, on ? "Agregada a favoritas." : "Quitada de favoritas.", on);
}

export function toggleSelected(s: DemoState, galleryId: ID, photoId: ID, now: Date): Out<boolean> {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g) return fail(s, "Galería no encontrada.");
  if (g.status !== "published") return fail(s, "La selección ya fue confirmada.");
  // Al quitar una foto, las extras ya pagadas se conservan como crédito.
  const on = !g.selected.includes(photoId);
  let state = touchGallery(s, galleryId, (x) => ({ ...x, selected: on ? [...x.selected, photoId] : x.selected.filter((f) => f !== photoId), updatedAt: nowStr(now) }));
  state = syncProjectSelection(state, galleryId, now);
  return ok(state, on ? "Seleccionada." : "Quitada de la selección.", on);
}

export function selectFavorites(s: DemoState, galleryId: ID, now: Date): Out {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g || g.status !== "published") return fail(s, "La galería no admite cambios.");
  const merged = Array.from(new Set([...g.selected, ...g.favorites]));
  let state = touchGallery(s, galleryId, (x) => ({ ...x, selected: merged, updatedAt: nowStr(now) }));
  state = syncProjectSelection(state, galleryId, now);
  return ok(state, "Favoritas agregadas a la selección.", undefined);
}

export function payExtras(s: DemoState, galleryId: ID, card: TestCardId, now: Date): Out<Payment> {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g) return fail(s, "Galería no encontrada.");
  const m = galleryMath(s, g);
  if (m.unpaidExtras <= 0) return fail(s, "No hay fotografías adicionales por pagar.");
  const res = charge(s, { clientId: g.clientId, galleryId, projectId: g.projectId, kind: "extras", amount: m.due, note: `${m.unpaidExtras} fotografías adicionales · ${g.title}` }, card, now);
  if (res.payment.status === "declined") return fail(res.state, "El pago fue rechazado por el banco de prueba. No se hizo ningún cargo.", "declined");
  let state = touchGallery(res.state, galleryId, (x) => ({ ...x, extrasPaid: x.extrasPaid + m.unpaidExtras, updatedAt: nowStr(now) }));
  state = syncProjectSelection(state, galleryId, now);
  state = studioMsg(state, "Venta adicional", `${getClient(state, g.clientId)?.name ?? "Cliente"} compró ${m.unpaidExtras} fotografías adicionales ($${m.due.toLocaleString("es-MX")}).`, now);
  return ok(state, `Pago de ${m.unpaidExtras} fotografías adicionales aprobado.`, res.payment);
}

export function confirmSelection(s: DemoState, galleryId: ID, now: Date): Out {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g) return fail(s, "Galería no encontrada.");
  if (g.status !== "published") return fail(s, "La selección ya estaba confirmada.");
  const m = galleryMath(s, g);
  if (m.selected === 0) return fail(s, "Selecciona al menos una fotografía.");
  if (m.unpaidExtras > 0) return fail(s, `Tienes ${m.unpaidExtras} fotografías adicionales por pagar antes de confirmar.`, "extras_due");
  let state = touchGallery(s, galleryId, (x) => ({ ...x, status: "confirmed", confirmedAt: nowStr(now), updatedAt: nowStr(now) }));
  state = {
    ...state,
    projects: state.projects.map((p) => (p.id === g.projectId ? { ...p, stage: p.stage === "delivered" ? p.stage : "selection", extraPhotos: m.extras, updatedAt: nowStr(now) } : p)),
  };
  state = studioMsg(state, "Selección confirmada", `${getClient(state, g.clientId)?.name ?? "Cliente"} confirmó ${m.selected} fotografías en “${g.title}”. Lista para edición final.`, now);
  state = msg(state, g.clientId, "email", "Selección recibida", `Recibimos tu selección de ${m.selected} fotografías. Te avisaremos al entregar los archivos finales.`, now, "Aviso de galería");
  return ok(state, "Selección confirmada. El estudio ya la recibió.", undefined);
}

export function placeOrder(s: DemoState, galleryId: ID, lines: OrderLine[], card: TestCardId, now: Date): Out {
  const g = s.galleries.find((x) => x.id === galleryId);
  if (!g) return fail(s, "Galería no encontrada.");
  const valid = lines.filter((l) => l.qty > 0);
  if (!valid.length) return fail(s, "Tu carrito está vacío.");
  const total = valid.reduce((a, l) => a + l.qty * l.unitPrice, 0);
  const res = charge(s, { clientId: g.clientId, galleryId, projectId: g.projectId, kind: "products", amount: total, note: `Álbumes e impresiones · ${g.title}` }, card, now);
  if (res.payment.status === "declined") return fail(res.state, "El pago fue rechazado por el banco de prueba.", "declined");
  let state: DemoState = { ...res.state, orders: [{ id: makeId("or"), galleryId, clientId: g.clientId, lines: valid, total, at: nowStr(now), status: "paid" }, ...res.state.orders] };
  state = studioMsg(state, "Nuevo pedido", `Pedido de álbumes/impresiones por $${total.toLocaleString("es-MX")}.`, now);
  return ok(state, "Pedido confirmado (simulado).", undefined);
}

/* ───────────────────────── CRM y clientes ───────────────────────── */

export function moveLead(s: DemoState, leadId: ID, stage: LeadStage, now: Date): Out {
  return ok({ ...s, leads: s.leads.map((l) => (l.id === leadId ? { ...l, stage, updatedAt: nowStr(now) } : l)) }, "Prospecto actualizado.", undefined);
}

export function upsertLead(s: DemoState, lead: Omit<Lead, "id" | "createdAt" | "updatedAt"> & { id?: ID }, now: Date): Out<Lead> {
  if (lead.id) {
    const updated = s.leads.find((l) => l.id === lead.id);
    if (!updated) return fail(s, "Prospecto no encontrado.");
    const next = { ...updated, ...lead, id: updated.id, updatedAt: nowStr(now) } as Lead;
    return ok({ ...s, leads: s.leads.map((l) => (l.id === lead.id ? next : l)) }, "Prospecto guardado.", next);
  }
  const created: Lead = { ...lead, id: makeId("ld"), createdAt: nowStr(now), updatedAt: nowStr(now) } as Lead;
  let state = { ...s, leads: [created, ...s.leads] };
  state = notify(state, { channel: "sistema", audience: "estudio", title: "Nuevo prospecto", body: `${created.name} · ${getService(s, created.serviceId)?.name ?? ""}`, flow: "Seguimiento comercial" }, now);
  return ok(state, "Prospecto creado.", created);
}

export function deleteLead(s: DemoState, leadId: ID): Out {
  return ok({ ...s, leads: s.leads.filter((l) => l.id !== leadId) }, "Prospecto eliminado.", undefined);
}

export function createClient(s: DemoState, data: Pick<Client, "name" | "email" | "phone" | "source"> & Partial<Client>, now: Date): Out<Client> {
  const client: Client = { preferences: "", notes: "", tags: ["Nuevo"], ...data, id: makeId("cl"), createdAt: nowStr(now) };
  let state: DemoState = { ...s, clients: [...s.clients, client] };
  state = { ...state, leads: [{ id: makeId("ld"), name: client.name, clientId: client.id, serviceId: s.catalog.services[0]!.id, stage: "new", value: 0, source: client.source, createdAt: nowStr(now), updatedAt: nowStr(now), note: "Se registró en el portal." }, ...state.leads] };
  return ok(state, "Cuenta creada.", client);
}

export function updateClient(s: DemoState, clientId: ID, patch: Partial<Client>): Out {
  return ok({ ...s, clients: s.clients.map((c) => (c.id === clientId ? { ...c, ...patch, id: c.id } : c)) }, "Expediente actualizado.", undefined);
}

/* ───────────────────────── Finanzas, catálogo y automatizaciones ───────────────────────── */

export function addExpense(s: DemoState, e: Omit<DemoState["expenses"][number], "id">): Out {
  return ok({ ...s, expenses: [{ ...e, id: makeId("ex") }, ...s.expenses] }, "Gasto registrado.", undefined);
}

export function updateCatalog(s: DemoState, patch: Partial<DemoState["catalog"]>): Out {
  return ok({ ...s, catalog: { ...s.catalog, ...patch } }, "Catálogo actualizado.", undefined);
}

export function toggleAutomation(s: DemoState, id: ID): Out<boolean> {
  const a = s.automations.find((x) => x.id === id);
  if (!a) return fail(s, "Automatización no encontrada.");
  return ok({ ...s, automations: s.automations.map((x) => (x.id === id ? { ...x, active: !x.active } : x)) }, a.active ? "Automatización pausada." : "Automatización activada.", !a.active);
}

export function testAutomation(s: DemoState, id: ID, now: Date): Out {
  const a = s.automations.find((x) => x.id === id);
  if (!a) return fail(s, "Automatización no encontrada.");
  let state = s;
  for (const step of a.steps) {
    state = notify(state, { channel: step.channel, audience: "cliente", title: `[Prueba] ${a.name}`, body: step.message, flow: a.name }, now);
  }
  return ok(state, `Se simularon ${a.steps.length} mensajes. No se envió nada real.`, undefined);
}

export function setPortalClient(s: DemoState, clientId: ID | null): Out {
  return ok({ ...s, portalClientId: clientId }, clientId ? "Sesión iniciada." : "Sesión cerrada.", undefined);
}

export function adminUpdateBooking(s: DemoState, bookingId: ID, patch: { start?: string; spaceId?: ID; photographerId?: ID; durationMin?: number }, now: Date): Out {
  const b = s.bookings.find((x) => x.id === bookingId);
  if (!b || b.status === "cancelled") return fail(s, "Reservación no editable.");
  const start = patch.start ?? b.start;
  const duration = patch.durationMin ?? b.durationMin;
  const assign = findAssignment({ ...s, bookings: s.bookings.map((x) => (x.id === bookingId ? { ...x, durationMin: duration } : x)) }, start, duration, b.serviceId, {
    ignoreBookingId: b.id,
    spaceId: patch.spaceId ?? b.spaceId,
    photographerId: patch.photographerId ?? b.photographerId,
  });
  if (!assign) return fail(s, "Conflicto: el espacio o la fotógrafa ya tienen una sesión en ese horario (incluye el intervalo entre sesiones).", "busy");
  if (!isOpen(datePart(start), timePart(start), duration)) return fail(s, "Fuera del horario del estudio.");
  const moved = start !== b.start;
  const state: DemoState = {
    ...s,
    bookings: s.bookings.map((x) =>
      x.id === bookingId
        ? { ...x, start, durationMin: duration, spaceId: assign.spaceId, photographerId: assign.photographerId, reschedules: x.reschedules + (moved ? 1 : 0), history: [...x.history, { at: nowStr(now), label: moved ? `Reprogramada en Back Office → ${start.replace("T", " ")}` : "Editada en Back Office" }] }
        : x,
    ),
    projects: s.projects.map((p) => (p.bookingId === bookingId ? { ...p, sessionAt: start, owner: assign.photographerId } : p)),
  };
  return ok(state, moved ? "Sesión reprogramada." : "Sesión actualizada.", undefined);
}
