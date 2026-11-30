/**
 * Pruebas del motor de reglas compartido por Portal y Back Office.
 * Ejecutar: npm run test:engine
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, sessionStart } from "../src/lib/dates";
import { book, cancel, joinWaitlist, purchasePackage, requestTrial, reschedule, upsertSession } from "../src/lib/demo/engine";
import { createSeed } from "../src/lib/demo/seed";
import { activePackages, byId, creditsLeft, dashboardKpis, programFits, seatsTaken } from "../src/lib/demo/selectors";
import type { DemoState } from "../src/lib/demo/types";
import { ageInMonths } from "../src/lib/dates";

const NOW = new Date();

function freshState() {
  return createSeed(NOW);
}

/** Primera sesión futura (> 2 días) con lugar, apta para la edad del niño. */
function openSessionFor(state: DemoState, childId: string, minHours = 48) {
  const child = byId(state.children, childId)!;
  return state.sessions
    .filter((s) => sessionStart(s.date, s.time).getTime() > NOW.getTime() + minHours * 36e5)
    .filter((s) => programFits(byId(state.programs, s.programId)!, ageInMonths(child.birthDate, sessionStart(s.date, s.time))))
    .filter((s) => seatsTaken(state, s.id) < s.capacity)
    .filter((s) => !state.bookings.some((b) => b.sessionId === s.id && b.childId === childId))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]!;
}

test("la semilla es coherente", () => {
  const s = freshState();
  for (const sess of s.sessions) assert.ok(seatsTaken(s, sess.id) <= sess.capacity, `sobrecupo en ${sess.id}`);
  for (const p of s.familyPackages) assert.ok(p.used <= p.credits, `paquete ${p.id} con más usos que créditos`);
  const k = dashboardKpis(s, NOW);
  assert.ok(k.pendingCount < 25, `demasiados pagos pendientes: ${k.pendingCount}`);
  console.log("KPIs semilla:", k);
});

test("reservar con crédito descuenta paquete y ocupa lugar", () => {
  const s0 = freshState();
  const sess = openSessionFor(s0, "c-emma");
  const pkg = activePackages(s0, s0.demoFamilyId)[0]!;
  const before = seatsTaken(s0, sess.id);
  const { state, result } = book(s0, { sessionId: sess.id, childId: "c-emma", method: "package", familyPackageId: pkg.id, source: "portal" }, NOW);
  assert.ok(result.ok, result.message);
  assert.equal(seatsTaken(state, sess.id), before + 1);
  assert.equal(creditsLeft(byId(state.familyPackages, pkg.id)!), creditsLeft(pkg) - 1);
  assert.ok(state.notifications.some((n) => n.audience === "admin" && n.title === "Nueva reservación"));
});

test("no permite duplicados ni sobrecupo", () => {
  const s0 = freshState();
  const sess = openSessionFor(s0, "c-emma");
  const pkg = activePackages(s0, s0.demoFamilyId)[0]!;
  const a = book(s0, { sessionId: sess.id, childId: "c-emma", method: "package", familyPackageId: pkg.id, source: "portal" }, NOW);
  const b = book(a.state, { sessionId: sess.id, childId: "c-emma", method: "card", source: "portal" }, NOW);
  assert.equal(b.result.ok, false);
  assert.equal(!b.result.ok && b.result.code, "duplicate");

  // Llenar la clase y comprobar que el siguiente intento falla por cupo.
  let st = a.state;
  for (const c of st.children) {
    const r = book(st, { sessionId: sess.id, childId: c.id, method: "reception", source: "admin", allowAgeOverride: true }, NOW);
    st = r.state;
  }
  const s1 = byId(st.sessions, sess.id)!;
  assert.equal(seatsTaken(st, sess.id), s1.capacity);
  const extra = st.children.find((c) => !st.bookings.some((x) => x.sessionId === sess.id && x.childId === c.id))!;
  const over = book(st, { sessionId: sess.id, childId: extra.id, method: "reception", source: "admin", allowAgeOverride: true }, NOW);
  assert.equal(!over.result.ok && over.result.code, "full");
});

test("tarjeta rechazada no reserva y registra pago fallido", () => {
  const s0 = freshState();
  const sess = openSessionFor(s0, "c-mateo");
  const { state, result } = book(s0, { sessionId: sess.id, childId: "c-mateo", method: "card", card: "declined", source: "portal" }, NOW);
  assert.equal(!result.ok && result.code, "declined");
  assert.equal(seatsTaken(state, sess.id), seatsTaken(s0, sess.id));
  assert.equal(state.payments[0]!.status, "failed");
});

test("cancelación a tiempo devuelve crédito; tardía no", () => {
  const s0 = freshState();
  const pkg = activePackages(s0, s0.demoFamilyId)[0]!;
  const early = openSessionFor(s0, "c-emma", 48);
  const a = book(s0, { sessionId: early.id, childId: "c-emma", method: "package", familyPackageId: pkg.id, source: "portal" }, NOW);
  const bookingId = (a.result.ok && a.result.data!.bookingId) as string;
  const c = cancel(a.state, bookingId, "family", NOW);
  assert.ok(c.result.ok);
  assert.equal(byId(c.state.familyPackages, pkg.id)!.used, pkg.used);

  // Cancelación tardía: simular que "ahora" es 2 horas antes de la clase.
  const late = new Date(sessionStart(early.date, early.time).getTime() - 2 * 36e5);
  const d = cancel(a.state, bookingId, "family", late);
  assert.ok(d.result.ok);
  assert.equal(byId(d.state.bookings, bookingId)!.status, "late_cancel");
  assert.equal(byId(d.state.familyPackages, pkg.id)!.used, pkg.used + 1);
});

test("paquete vencido no se puede usar", () => {
  const s0 = freshState();
  const sess = openSessionFor(s0, "c-emma");
  const { result } = book(s0, { sessionId: sess.id, childId: "c-emma", method: "package", familyPackageId: "fp-demo-old", source: "portal" }, NOW);
  assert.equal(!result.ok && result.code, "expired");
});

test("lista de espera avisa al liberarse un lugar", () => {
  const s0 = freshState();
  const sess = openSessionFor(s0, "c-emma");
  // Reducir cupo a lo ocupado para que esté llena.
  let st = upsertSession(s0, { ...sess, capacity: Math.max(1, seatsTaken(s0, sess.id)) }).state;
  if (seatsTaken(st, sess.id) === 0) st = book(st, { sessionId: sess.id, childId: "c-mateo", method: "reception", source: "admin", allowAgeOverride: true }, NOW).state;
  const w = joinWaitlist(st, sess.id, "c-emma", NOW);
  assert.ok(w.result.ok, w.result.message);
  const victim = w.state.bookings.find((b) => b.sessionId === sess.id && b.status === "confirmed")!;
  const c = cancel(w.state, victim.id, "admin", NOW, true);
  const entry = c.state.waitlist.find((x) => x.sessionId === sess.id && x.childId === "c-emma")!;
  assert.ok(entry.notifiedAt, "la familia en espera debe ser avisada");
});

test("reprogramar conserva el pago y mueve el lugar", () => {
  const s0 = freshState();
  const pkg = activePackages(s0, s0.demoFamilyId)[0]!;
  const sess = openSessionFor(s0, "c-emma", 48);
  const a = book(s0, { sessionId: sess.id, childId: "c-emma", method: "package", familyPackageId: pkg.id, source: "portal" }, NOW);
  const id = (a.result.ok && a.result.data!.bookingId) as string;
  const target = a.state.sessions.find(
    (x) => (x.programId === sess.programId && x.id !== sess.id && sessionStart(x.date, x.time) > sessionStart(sess.date, sess.time) && seatsTaken(a.state, x.id) < x.capacity && sessionStart(x.date, x.time) < addDays(NOW, 14)),
  )!;
  const r = reschedule(a.state, id, target.id, NOW);
  assert.ok(r.result.ok, r.result.message);
  assert.equal(byId(r.state.bookings, id)!.sessionId, target.id);
  assert.equal(seatsTaken(r.state, sess.id), seatsTaken(s0, sess.id));
  assert.equal(byId(r.state.familyPackages, pkg.id)!.used, pkg.used + 1);
});

test("comprar paquete y clase muestra desde el sitio", () => {
  const s0 = freshState();
  const p = purchasePackage(s0, s0.demoFamilyId, "plan-4", "approved", NOW);
  assert.ok(p.result.ok);
  assert.equal(activePackages(p.state, s0.demoFamilyId).length, activePackages(s0, s0.demoFamilyId).length + 1);
  const birth = addDays(NOW, -300).toISOString().slice(0, 10);
  const sess = p.state.sessions.find((x) => x.programId === "p-sensorial" && sessionStart(x.date, x.time) > addDays(NOW, 1) && seatsTaken(p.state, x.id) < x.capacity)!;
  const t = requestTrial(p.state, { parentName: "Prueba Ficticia", phone: "55 0000 0000", childName: "Bebé", birthDate: birth, sessionId: sess.id }, NOW);
  assert.ok(t.result.ok, t.result.message);
  assert.equal(t.state.leads[0]!.stage, "trial_scheduled");
  assert.equal(seatsTaken(t.state, sess.id), seatsTaken(p.state, sess.id) + 1);
});
