/**
 * Motor de reglas de la demo. Funciones puras: reciben el estado y devuelven
 * un nuevo estado junto con el resultado de la operación.
 * Portal de padres, sitio web y Back Office usan exactamente estas reglas.
 */
import { policies } from "@/config/demo";
import { addDays, ageInMonths, fmt, hoursUntil, sessionStart } from "@/lib/dates";
import { money, uid } from "@/lib/utils";
import {
  byId,
  creditsLeft,
  isPast,
  packageCovers,
  packageStatus,
  programFits,
  seatsTaken,
  SEAT_STATUSES,
} from "./selectors";
import type {
  ActionResult,
  AppNotification,
  AutomationId,
  Booking,
  BookingPayment,
  ClassSession,
  DemoState,
  Lead,
  LeadStage,
  OutboxMessage,
  PaymentMethod,
} from "./types";

export type CardOutcome = "approved" | "declined";
export const TEST_CARDS: { id: CardOutcome; label: string; last4: string; hint: string }[] = [
  { id: "approved", label: "Tarjeta de prueba aprobada", last4: "4242", hint: "El pago simulado se aprueba." },
  { id: "declined", label: "Tarjeta de prueba rechazada", last4: "0002", hint: "Simula un rechazo del banco." },
];

type Out<T = undefined> = { state: DemoState; result: ActionResult<T> };

const fail = (state: DemoState, code: Extract<ActionResult, { ok: false }>["code"], message: string): Out<never> => ({
  state,
  result: { ok: false, code, message },
});

function clone(state: DemoState): DemoState {
  return structuredClone(state);
}

function notify(draft: DemoState, n: Omit<AppNotification, "id" | "createdAt" | "read">, now: Date) {
  draft.notifications.unshift({ ...n, id: uid("n"), createdAt: now.toISOString(), read: false });
}

function queue(
  draft: DemoState,
  automationId: AutomationId,
  to: string,
  body: string,
  now: Date,
  channel: OutboxMessage["channel"] = "WhatsApp",
) {
  if (!draft.automations[automationId]) return;
  draft.outbox.unshift({ id: uid("o"), automationId, channel, to, body, createdAt: now.toISOString() });
  draft.outbox = draft.outbox.slice(0, 80);
}

function describeSession(state: DemoState, s: ClassSession) {
  const program = byId(state.programs, s.programId);
  return `${program?.name ?? "Clase"} · ${fmt.short(s.date)} · ${s.time}`;
}

function firstName(name: string) {
  return name.split(" ")[0] ?? name;
}

/** Cuando se libera un lugar, avisa a la primera familia en lista de espera. */
function releaseSeat(draft: DemoState, session: ClassSession, now: Date) {
  const entry = draft.waitlist
    .filter((w) => w.sessionId === session.id && !w.notifiedAt)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  if (!entry) return;
  entry.notifiedAt = now.toISOString();
  const fam = byId(draft.families, entry.familyId);
  const child = byId(draft.children, entry.childId);
  const label = describeSession(draft, session);
  notify(draft, {
    audience: "family",
    familyId: entry.familyId,
    title: "Se liberó un lugar",
    body: `Hay un lugar disponible para ${child?.name ?? "tu hijo(a)"} en ${label}. Resérvalo antes de que se ocupe.`,
    tone: "success",
  }, now);
  notify(draft, {
    audience: "admin",
    title: "Lista de espera activada",
    body: `Se avisó a ${fam?.tutorName ?? "una familia"} por un lugar en ${label}.`,
    tone: "info",
  }, now);
  if (fam) queue(draft, "waitlist", fam.tutorName, `Hola ${firstName(fam.tutorName)}, se liberó un lugar para ${child?.name} en ${label}.`, now);
}

// ---------------------------------------------------------------------------
// Reservaciones
// ---------------------------------------------------------------------------

export interface BookInput {
  sessionId: string;
  childId: string;
  method: BookingPayment;
  familyPackageId?: string;
  card?: CardOutcome;
  source: Booking["source"];
  /** Solo administración: permite reservar fuera del rango de edad. */
  allowAgeOverride?: boolean;
}

export function validateBooking(state: DemoState, sessionId: string, childId: string, now: Date, opts: { allowAgeOverride?: boolean; ignoreBookingId?: string } = {}): ActionResult {
  const session = byId(state.sessions, sessionId);
  const child = byId(state.children, childId);
  if (!session || !child) return { ok: false, code: "not_found", message: "La clase o el alumno ya no existen." };
  if (isPast(session, now)) return { ok: false, code: "past", message: "Esta clase ya comenzó o terminó." };
  const program = byId(state.programs, session.programId)!;
  const age = ageInMonths(child.birthDate, sessionStart(session.date, session.time));
  if (!opts.allowAgeOverride && !programFits(program, age)) {
    return { ok: false, code: "age", message: `${program.name} es para niños de ${program.minMonths} a ${program.maxMonths} meses.` };
  }
  const dup = state.bookings.find(
    (b) => b.id !== opts.ignoreBookingId && b.sessionId === sessionId && b.childId === childId && SEAT_STATUSES.includes(b.status),
  );
  if (dup) return { ok: false, code: "duplicate", message: `${child.name} ya tiene lugar en esta clase.` };
  const conflict = state.bookings.find((b) => {
    if (b.id === opts.ignoreBookingId || b.childId !== childId || !SEAT_STATUSES.includes(b.status)) return false;
    const other = byId(state.sessions, b.sessionId);
    return other && other.id !== sessionId && other.date === session.date && other.time === session.time;
  });
  if (conflict) return { ok: false, code: "conflict", message: `${child.name} ya tiene otra clase en ese horario.` };
  if (seatsTaken(state, sessionId) >= session.capacity) {
    return { ok: false, code: "full", message: "La clase está llena. Puedes unirte a la lista de espera." };
  }
  return { ok: true, message: "ok" };
}

export function book(state: DemoState, input: BookInput, now = new Date()): Out<{ bookingId: string }> {
  const check = validateBooking(state, input.sessionId, input.childId, now, { allowAgeOverride: input.allowAgeOverride });
  if (!check.ok) return { state, result: check };

  const draft = clone(state);
  const session = byId(draft.sessions, input.sessionId)!;
  const child = byId(draft.children, input.childId)!;
  const family = byId(draft.families, child.familyId)!;
  const program = byId(draft.programs, session.programId)!;
  const label = describeSession(draft, session);
  const bookingId = uid("b");
  const stamp = now.toISOString();

  const booking: Booking = {
    id: bookingId,
    sessionId: session.id,
    childId: child.id,
    familyId: family.id,
    status: "confirmed",
    payment: input.method,
    createdAt: stamp,
    updatedAt: stamp,
    source: input.source,
  };

  if (input.method === "package") {
    const pkg = byId(draft.familyPackages, input.familyPackageId);
    if (!pkg || pkg.familyId !== family.id) return fail(state, "no_package", "Selecciona un paquete válido.");
    const status = packageStatus(pkg, now);
    if (status === "expired") return fail(state, "expired", "Este paquete está vencido. Elige otro paquete o paga la clase.");
    if (status === "revoked") return fail(state, "no_package", "Este paquete fue cancelado.");
    if (creditsLeft(pkg) <= 0) return fail(state, "no_credits", "Ya no quedan clases en este paquete.");
    if (!packageCovers(pkg, session)) {
      return fail(state, "expired", `El paquete vence antes de esta clase (${fmt.date(pkg.expiresAt)}).`);
    }
    pkg.used += 1;
    booking.familyPackageId = pkg.id;
  } else if (input.method === "card") {
    const card = TEST_CARDS.find((c) => c.id === (input.card ?? "approved"))!;
    const paymentId = uid("pay");
    if (card.id === "declined") {
      draft.payments.unshift({
        id: paymentId,
        familyId: family.id,
        amount: policies.singleClassPrice,
        concept: `Clase suelta · ${program.name}`,
        kind: "class",
        method: "card",
        status: "failed",
        createdAt: stamp,
        last4: card.last4,
        reconciled: false,
        programId: program.id,
        failureReason: "Tarjeta rechazada por el banco (simulado)",
      });
      notify(draft, { audience: "admin", title: "Pago rechazado", body: `${family.tutorName} · ${label}`, tone: "warning" }, now);
      return {
        state: draft,
        result: { ok: false, code: "declined", message: "El banco rechazó la tarjeta de prueba. No se hizo ningún cargo y tu lugar no se apartó." },
      };
    }
    draft.payments.unshift({
      id: paymentId,
      familyId: family.id,
      amount: policies.singleClassPrice,
      concept: `Clase suelta · ${program.name}`,
      kind: "class",
      method: "card",
      status: "paid",
      createdAt: stamp,
      last4: card.last4,
      reconciled: false,
      bookingId,
      programId: program.id,
    });
    booking.paymentId = paymentId;
    queue(draft, "payment-confirmation", family.tutorName, `Recibimos tu pago de ${money(policies.singleClassPrice)} por ${program.name}.`, now, "Correo");
  } else if (input.method === "reception" || input.method === "trial") {
    const paymentId = uid("pay");
    const trial = input.method === "trial";
    draft.payments.unshift({
      id: paymentId,
      familyId: family.id,
      amount: trial ? policies.trialClassPrice : policies.singleClassPrice,
      concept: `${trial ? "Clase muestra" : "Clase suelta"} · ${program.name}`,
      kind: trial ? "trial" : "class",
      method: "cash",
      status: "pending",
      createdAt: stamp,
      reconciled: false,
      bookingId,
      programId: program.id,
    });
    booking.paymentId = paymentId;
  }

  draft.bookings.push(booking);
  draft.waitlist = draft.waitlist.filter((w) => !(w.sessionId === session.id && w.childId === child.id));

  notify(draft, {
    audience: "family",
    familyId: family.id,
    title: "Reservación confirmada",
    body: `${child.name} · ${label}.`,
    tone: "success",
  }, now);
  notify(draft, {
    audience: "admin",
    title: input.method === "trial" ? "Nueva clase muestra" : "Nueva reservación",
    body: `${child.name} (${family.tutorName}) · ${label} · vía ${input.source === "admin" ? "recepción" : input.source === "web" ? "sitio web" : "portal"}`,
    tone: "info",
  }, now);
  queue(draft, "booking-confirmation", family.tutorName, `Hola ${firstName(family.tutorName)}, confirmamos la clase de ${child.name}: ${label}, ${session.room}.`, now);
  if (hoursUntil(sessionStart(session.date, session.time), now) < 30) {
    queue(draft, "class-reminder", family.tutorName, `Recordatorio: ${child.name} tiene ${label}. ¡Los esperamos!`, now);
  }

  const pkg = byId(draft.familyPackages, booking.familyPackageId);
  if (pkg && creditsLeft(pkg) <= 1) {
    queue(draft, "package-renewal", family.tutorName, `Al paquete de ${firstName(family.tutorName)} le ${creditsLeft(pkg) === 1 ? "queda 1 clase" : "quedan 0 clases"}. Renueva desde el portal.`, now, "Correo");
  }

  return { state: draft, result: { ok: true, message: `Reservación confirmada para ${child.name}.`, data: { bookingId } } };
}

export function cancellationPolicy(state: DemoState, bookingId: string, now = new Date()) {
  const b = byId(state.bookings, bookingId);
  const s = b ? byId(state.sessions, b.sessionId) : undefined;
  if (!b || !s) return { onTime: false, hours: 0 };
  const hours = hoursUntil(sessionStart(s.date, s.time), now);
  return { onTime: hours >= policies.cancelWindowHours, hours };
}

export function cancel(state: DemoState, bookingId: string, actor: "family" | "admin", now = new Date(), waive = false): Out {
  const b0 = byId(state.bookings, bookingId);
  if (!b0 || b0.status !== "confirmed") return fail(state, "not_found", "Esta reservación ya no está activa.");
  const s0 = byId(state.sessions, b0.sessionId)!;
  if (isPast(s0, now)) return fail(state, "past", "No es posible cancelar una clase que ya comenzó.");

  const draft = clone(state);
  const b = byId(draft.bookings, bookingId)!;
  const s = byId(draft.sessions, b.sessionId)!;
  const child = byId(draft.children, b.childId);
  const { onTime } = cancellationPolicy(draft, bookingId, now);
  const refund = onTime || waive;
  b.status = refund ? "cancelled" : "late_cancel";
  b.updatedAt = now.toISOString();

  let detail = "";
  if (b.payment === "package") {
    const pkg = byId(draft.familyPackages, b.familyPackageId);
    if (pkg && refund) {
      pkg.used = Math.max(0, pkg.used - 1);
      detail = "Se devolvió 1 clase a tu paquete.";
    } else detail = `Cancelación con menos de ${policies.cancelWindowHours} h: la clase se descuenta del paquete.`;
  } else if (b.payment === "card") {
    const pay = byId(draft.payments, b.paymentId);
    if (pay && refund) {
      pay.status = "refunded";
      detail = `Se reembolsaron ${money(pay.amount)} a la tarjeta de prueba.`;
    } else detail = `Cancelación con menos de ${policies.cancelWindowHours} h: el pago no es reembolsable.`;
  } else {
    const pay = byId(draft.payments, b.paymentId);
    if (pay && pay.status === "pending") {
      pay.status = "refunded";
      pay.concept += " (cancelada)";
    }
    detail = "Se canceló el cobro pendiente.";
  }

  notify(draft, {
    audience: actor === "admin" ? "family" : "admin",
    familyId: actor === "admin" ? b.familyId : undefined,
    title: "Reservación cancelada",
    body: `${child?.name ?? "Alumno"} · ${describeSession(draft, s)}. ${detail}`,
    tone: "info",
  }, now);
  releaseSeat(draft, s, now);
  return { state: draft, result: { ok: true, message: `Reservación cancelada. ${detail}` } };
}

export function reschedule(state: DemoState, bookingId: string, newSessionId: string, now = new Date()): Out {
  const b0 = byId(state.bookings, bookingId);
  if (!b0 || b0.status !== "confirmed") return fail(state, "not_found", "Esta reservación ya no está activa.");
  const { onTime } = cancellationPolicy(state, bookingId, now);
  if (!onTime) {
    return fail(state, "invalid", `Solo puedes reprogramar con al menos ${policies.cancelWindowHours} h de anticipación.`);
  }
  if (b0.sessionId === newSessionId) return fail(state, "duplicate", "Elige un horario distinto.");
  const check = validateBooking(state, newSessionId, b0.childId, now, { ignoreBookingId: bookingId });
  if (!check.ok) return { state, result: check };
  const target = byId(state.sessions, newSessionId)!;
  if (b0.familyPackageId) {
    const pkg = byId(state.familyPackages, b0.familyPackageId);
    if (pkg && !packageCovers(pkg, target)) return fail(state, "expired", "Tu paquete vence antes de esa fecha.");
  }

  const draft = clone(state);
  const b = byId(draft.bookings, bookingId)!;
  const oldSession = byId(draft.sessions, b.sessionId)!;
  b.sessionId = newSessionId;
  b.updatedAt = now.toISOString();
  const newSession = byId(draft.sessions, newSessionId)!;
  const child = byId(draft.children, b.childId);
  const fam = byId(draft.families, b.familyId);
  notify(draft, {
    audience: "admin",
    title: "Clase reprogramada",
    body: `${child?.name} pasó de ${describeSession(draft, oldSession)} a ${describeSession(draft, newSession)}.`,
    tone: "info",
  }, now);
  notify(draft, { audience: "family", familyId: b.familyId, title: "Clase reprogramada", body: `${child?.name} · ${describeSession(draft, newSession)}.`, tone: "success" }, now);
  if (fam) queue(draft, "booking-confirmation", fam.tutorName, `Reprogramamos la clase de ${child?.name}: ${describeSession(draft, newSession)}.`, now);
  releaseSeat(draft, oldSession, now);
  return { state: draft, result: { ok: true, message: "Clase reprogramada sin costo." } };
}

export function joinWaitlist(state: DemoState, sessionId: string, childId: string, now = new Date()): Out {
  const s = byId(state.sessions, sessionId);
  const child = byId(state.children, childId);
  if (!s || !child) return fail(state, "not_found", "Clase no encontrada.");
  if (isPast(s, now)) return fail(state, "past", "Esta clase ya pasó.");
  if (seatsTaken(state, sessionId) < s.capacity) return fail(state, "invalid", "Todavía hay lugares: puedes reservar directamente.");
  if (state.waitlist.some((w) => w.sessionId === sessionId && w.childId === childId)) {
    return fail(state, "duplicate", `${child.name} ya está en la lista de espera.`);
  }
  if (state.bookings.some((b) => b.sessionId === sessionId && b.childId === childId && SEAT_STATUSES.includes(b.status))) {
    return fail(state, "duplicate", `${child.name} ya tiene lugar en esta clase.`);
  }
  const draft = clone(state);
  draft.waitlist.push({ id: uid("w"), sessionId, childId, familyId: child.familyId, createdAt: now.toISOString() });
  const position = draft.waitlist.filter((w) => w.sessionId === sessionId).length;
  notify(draft, { audience: "admin", title: "Nueva solicitud en lista de espera", body: `${child.name} · ${describeSession(draft, s)} (posición ${position}).`, tone: "info" }, now);
  return { state: draft, result: { ok: true, message: `Listo. ${child.name} está en la posición ${position} de la lista de espera.` } };
}

export function leaveWaitlist(state: DemoState, entryId: string): Out {
  if (!byId(state.waitlist, entryId)) return fail(state, "not_found", "La solicitud ya no existe.");
  const draft = clone(state);
  draft.waitlist = draft.waitlist.filter((w) => w.id !== entryId);
  return { state: draft, result: { ok: true, message: "Saliste de la lista de espera." } };
}

// ---------------------------------------------------------------------------
// Paquetes, familias y pagos
// ---------------------------------------------------------------------------

export function purchasePackage(state: DemoState, familyId: string, planId: string, card: CardOutcome, now = new Date()): Out {
  const plan = byId(state.plans, planId);
  const family = byId(state.families, familyId);
  if (!plan || !family) return fail(state, "not_found", "Paquete no disponible.");
  const draft = clone(state);
  const testCard = TEST_CARDS.find((c) => c.id === card)!;
  const paymentId = uid("pay");
  if (card === "declined") {
    draft.payments.unshift({
      id: paymentId, familyId, amount: plan.price, concept: plan.name, kind: "package", method: "card", status: "failed",
      createdAt: now.toISOString(), last4: testCard.last4, reconciled: false, planId, failureReason: "Tarjeta rechazada por el banco (simulado)",
    });
    notify(draft, { audience: "admin", title: "Pago rechazado", body: `${family.tutorName} · ${plan.name}`, tone: "warning" }, now);
    return { state: draft, result: { ok: false, code: "declined", message: "El banco rechazó la tarjeta de prueba. No se realizó ningún cargo." } };
  }
  const pkgId = uid("fp");
  draft.payments.unshift({
    id: paymentId, familyId, amount: plan.price, concept: plan.name, kind: "package", method: "card", status: "paid",
    createdAt: now.toISOString(), last4: testCard.last4, reconciled: false, familyPackageId: pkgId, planId,
  });
  draft.familyPackages.push({
    id: pkgId, familyId, planId, credits: plan.credits, used: 0, purchasedAt: now.toISOString(),
    expiresAt: addDays(now, plan.validityDays).toISOString(), paymentId,
  });
  if (family.prospect) family.prospect = false;
  notify(draft, { audience: "family", familyId, title: "Paquete activado", body: `${plan.name}: ${plan.credits} clases, vigente ${plan.validityDays} días.`, tone: "success" }, now);
  notify(draft, { audience: "admin", title: "Venta de paquete", body: `${family.tutorName} · ${plan.name} · ${money(plan.price)}`, tone: "success" }, now);
  queue(draft, "payment-confirmation", family.tutorName, `Gracias ${firstName(family.tutorName)}. Tu ${plan.name} está activo.`, now, "Correo");
  // Si la familia viene de una clase muestra, avanza el prospecto.
  const lead = draft.leads.find((l) => l.familyId === familyId && l.stage !== "converted");
  if (lead) {
    lead.stage = "converted";
    lead.updatedAt = now.toISOString();
  }
  return { state: draft, result: { ok: true, message: `${plan.name} activado.` } };
}

export function addChild(state: DemoState, familyId: string, name: string, birthDate: string, now = new Date()): Out<{ childId: string }> {
  const clean = name.trim();
  if (clean.length < 2) return fail(state, "invalid", "Escribe el nombre del niño o niña.");
  if (!birthDate) return fail(state, "invalid", "Indica la fecha de nacimiento.");
  const age = ageInMonths(birthDate, now);
  if (new Date(birthDate) > now) return fail(state, "invalid", "La fecha de nacimiento no puede ser futura.");
  if (age > 72) return fail(state, "invalid", "Los programas de Kanu son para niños de 0 a 5 años.");
  if (state.children.some((c) => c.familyId === familyId && c.name.toLowerCase() === clean.toLowerCase())) {
    return fail(state, "duplicate", `Ya tienes registrado a ${clean}.`);
  }
  const draft = clone(state);
  const childId = uid("c");
  draft.children.push({ id: childId, familyId, name: clean, birthDate, createdAt: now.toISOString() });
  return { state: draft, result: { ok: true, message: `${clean} quedó registrado.`, data: { childId } } };
}

export function setAttendance(state: DemoState, bookingId: string, status: "attended" | "no_show" | "confirmed", now = new Date()): Out {
  const b0 = byId(state.bookings, bookingId);
  if (!b0 || !SEAT_STATUSES.includes(b0.status)) return fail(state, "not_found", "Reservación no activa.");
  const draft = clone(state);
  const b = byId(draft.bookings, bookingId)!;
  b.status = status;
  b.updatedAt = now.toISOString();
  return { state: draft, result: { ok: true, message: status === "attended" ? "Asistencia registrada." : status === "no_show" ? "Falta registrada." : "Asistencia restablecida." } };
}

export function upsertSession(state: DemoState, session: ClassSession): Out {
  if (session.capacity < 1 || session.capacity > 20) return fail(state, "invalid", "El cupo debe estar entre 1 y 20.");
  const taken = seatsTaken(state, session.id);
  if (taken > session.capacity) {
    return fail(state, "capacity_below_bookings", `Ya hay ${taken} reservaciones: el cupo no puede ser menor.`);
  }
  const clash = state.sessions.find(
    (s) => s.id !== session.id && s.date === session.date && s.time === session.time && s.room === session.room,
  );
  if (clash) return fail(state, "conflict", `${session.room} ya está ocupada a las ${session.time}.`);
  const draft = clone(state);
  const idx = draft.sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) draft.sessions[idx] = session;
  else draft.sessions.push(session);
  return { state: draft, result: { ok: true, message: idx >= 0 ? "Clase actualizada." : "Clase creada." } };
}

export function markPaid(state: DemoState, paymentId: string, method: PaymentMethod, now = new Date()): Out {
  const p0 = byId(state.payments, paymentId);
  if (!p0 || p0.status !== "pending") return fail(state, "invalid", "Este pago no está pendiente.");
  const draft = clone(state);
  const p = byId(draft.payments, paymentId)!;
  p.status = "paid";
  p.method = method;
  p.createdAt = now.toISOString();
  const fam = byId(draft.families, p.familyId);
  if (fam) queue(draft, "payment-confirmation", fam.tutorName, `Recibimos tu pago de ${money(p.amount)} (${p.concept}).`, now, "Correo");
  return { state: draft, result: { ok: true, message: "Pago registrado." } };
}

export function refundPayment(state: DemoState, paymentId: string, now = new Date()): Out {
  const p0 = byId(state.payments, paymentId);
  if (!p0 || p0.status !== "paid") return fail(state, "invalid", "Solo se pueden reembolsar pagos cobrados.");
  const draft = clone(state);
  const p = byId(draft.payments, paymentId)!;
  p.status = "refunded";
  let extra = "";
  if (p.familyPackageId) {
    const pkg = byId(draft.familyPackages, p.familyPackageId);
    if (pkg) {
      pkg.revoked = true;
      extra = " El paquete asociado quedó cancelado.";
    }
  }
  if (p.bookingId) {
    const b = byId(draft.bookings, p.bookingId);
    if (b && b.status === "confirmed") {
      b.status = "cancelled";
      b.updatedAt = now.toISOString();
      const s = byId(draft.sessions, b.sessionId);
      if (s) releaseSeat(draft, s, now);
      extra = " La reservación asociada se canceló.";
    }
  }
  notify(draft, { audience: "family", familyId: p.familyId, title: "Reembolso procesado", body: `${money(p.amount)} · ${p.concept} (simulado).`, tone: "info" }, now);
  return { state: draft, result: { ok: true, message: `Reembolso simulado de ${money(p.amount)}.${extra}` } };
}

export function toggleReconciled(state: DemoState, paymentId: string): Out {
  const p0 = byId(state.payments, paymentId);
  if (!p0 || p0.status !== "paid") return fail(state, "invalid", "Solo se concilian pagos cobrados.");
  const draft = clone(state);
  const p = byId(draft.payments, paymentId)!;
  p.reconciled = !p.reconciled;
  return { state: draft, result: { ok: true, message: p.reconciled ? "Pago conciliado." : "Conciliación revertida." } };
}

// ---------------------------------------------------------------------------
// CRM y sitio web
// ---------------------------------------------------------------------------

export function moveLead(state: DemoState, leadId: string, stage: LeadStage, now = new Date()): Out {
  const l0 = byId(state.leads, leadId);
  if (!l0) return fail(state, "not_found", "Prospecto no encontrado.");
  if (l0.stage === stage) return { state, result: { ok: true, message: "Sin cambios." } };
  const draft = clone(state);
  const l = byId(draft.leads, leadId)!;
  l.stage = stage;
  l.updatedAt = now.toISOString();
  if (stage === "inactive") queue(draft, "win-back", l.parentName, `Hola ${firstName(l.parentName)}, te extrañamos en Kanu. Tenemos horarios nuevos para ${l.childName}.`, now);
  return { state: draft, result: { ok: true, message: `${l.parentName} → ${LEAD_STAGES.find((s) => s.id === stage)?.label}.` } };
}

export function addLead(state: DemoState, lead: Omit<Lead, "id" | "createdAt" | "updatedAt">, now = new Date()): Out {
  if (lead.parentName.trim().length < 2 || lead.childName.trim().length < 2) return fail(state, "invalid", "Completa el nombre del tutor y del niño.");
  const draft = clone(state);
  draft.leads.unshift({ ...lead, id: uid("l"), createdAt: now.toISOString(), updatedAt: now.toISOString() });
  return { state: draft, result: { ok: true, message: "Prospecto agregado." } };
}

export interface TrialInput {
  parentName: string;
  phone: string;
  childName: string;
  birthDate: string;
  sessionId: string;
}

/** Reservación de clase muestra desde el sitio web: crea familia prospecto, alumno, reservación y prospecto en CRM. */
export function requestTrial(state: DemoState, input: TrialInput, now = new Date()): Out {
  if (input.parentName.trim().length < 3) return fail(state, "invalid", "Escribe tu nombre.");
  if (input.childName.trim().length < 2) return fail(state, "invalid", "Escribe el nombre de tu hijo(a).");
  if (!input.birthDate) return fail(state, "invalid", "Indica la fecha de nacimiento.");
  if (!/^[\d\s+()-]{8,}$/.test(input.phone.trim())) return fail(state, "invalid", "Escribe un teléfono de contacto (ficticio).");
  const familyId = uid("f");
  const draft = clone(state);
  draft.families.push({
    id: familyId,
    tutorName: input.parentName.trim(),
    relationship: "Tutor(a)",
    email: "—",
    phone: input.phone.trim(),
    createdAt: now.toISOString(),
    prospect: true,
  });
  const childId = uid("c");
  draft.children.push({ id: childId, familyId, name: input.childName.trim(), birthDate: input.birthDate, createdAt: now.toISOString() });
  const out = book(draft, { sessionId: input.sessionId, childId, method: "trial", source: "web" }, now);
  if (!out.result.ok) return { state, result: out.result };
  const next = out.state;
  const session = byId(next.sessions, input.sessionId)!;
  next.leads.unshift({
    id: uid("l"),
    parentName: input.parentName.trim(),
    childName: input.childName.trim(),
    childAgeMonths: ageInMonths(input.birthDate, now),
    channel: "Sitio web",
    stage: "trial_scheduled",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    note: `Clase muestra: ${describeSession(next, session)}`,
    programId: session.programId,
    familyId,
  });
  return { state: next, result: { ok: true, message: "¡Clase muestra reservada!" } };
}

// ---------------------------------------------------------------------------
// Automatizaciones y notificaciones
// ---------------------------------------------------------------------------

export function toggleAutomation(state: DemoState, id: AutomationId): Out {
  const draft = clone(state);
  draft.automations[id] = !draft.automations[id];
  return { state: draft, result: { ok: true, message: draft.automations[id] ? "Automatización activada (simulación)." : "Automatización pausada." } };
}

export function sendTest(state: DemoState, id: AutomationId, body: string, now = new Date()): Out {
  const draft = clone(state);
  draft.outbox.unshift({ id: uid("o"), automationId: id, channel: id === "executive-report" ? "Correo" : "WhatsApp", to: "Prueba interna", body, createdAt: now.toISOString() });
  return { state: draft, result: { ok: true, message: "Mensaje de prueba agregado a la bandeja simulada. No se envió nada." } };
}

export function markNotificationsRead(state: DemoState, audience: "family" | "admin", familyId?: string): Out {
  const draft = clone(state);
  for (const n of draft.notifications) {
    if (n.audience === audience && (audience === "admin" || n.familyId === familyId)) n.read = true;
  }
  return { state: draft, result: { ok: true, message: "ok" } };
}

export const LEAD_STAGES: { id: LeadStage; label: string }[] = [
  { id: "new", label: "Nuevo prospecto" },
  { id: "contacted", label: "Contactado" },
  { id: "trial_scheduled", label: "Clase muestra agendada" },
  { id: "trial_attended", label: "Clase muestra asistida" },
  { id: "converted", label: "Paquete contratado" },
  { id: "inactive", label: "Cliente inactivo" },
];
