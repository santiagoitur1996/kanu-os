import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, combine, toISODate } from "../src/lib/dates";
import {
  bookingBalance,
  cancelBooking,
  confirmSelection,
  createBooking,
  galleryMath,
  payExtras,
  refundPolicy,
  rescheduleBooking,
  setProjectStage,
  slotsForDay,
  toggleSelected,
} from "../src/lib/demo/engine";
import { createSeed, DEMO_CLIENT_ID } from "../src/lib/demo/seed";
import { kpis } from "../src/lib/demo/selectors";

const now = new Date();

function freeSlot(s: ReturnType<typeof createSeed>, packageId: string, fromDays = 20) {
  const pkg = s.catalog.packages.find((p) => p.id === packageId)!;
  for (let d = fromDays; d < fromDays + 30; d++) {
    const date = toISODate(addDays(now, d));
    const slot = slotsForDay(s, date, pkg.durationMin, pkg.serviceId, now).find((x) => x.available);
    if (slot) return combine(date, slot.time);
  }
  throw new Error("sin horario libre");
}

test("la semilla es consistente", () => {
  const s = createSeed(now);
  assert.ok(s.bookings.length > 40);
  assert.ok(s.galleries.some((g) => g.clientId === DEMO_CLIENT_ID && g.status === "published"));
  for (const b of s.bookings) assert.ok(s.projects.some((p) => p.id === b.projectId));
});

test("reservar bloquea horario, crea proyecto, registra anticipo y actualiza indicadores", () => {
  const s = createSeed(now);
  const start = freeSlot(s, "pk-ret-2");
  const before = kpis(s, now);
  const r = createBooking(s, { clientId: DEMO_CLIENT_ID, packageId: "pk-ret-2", addOnIds: [], start, plan: "deposit", card: "approved", source: "portal" }, now);
  assert.ok(r.result.ok, r.result.message);
  const { booking, project } = r.result.ok ? r.result.data : ({} as never);
  assert.equal(project.stage, "booked");
  assert.equal(bookingBalance(r.state, booking), 6500 - 1950);
  assert.ok(r.state.payments.some((p) => p.bookingId === booking.id && p.kind === "deposit" && p.amount === 1950));
  const after = kpis(r.state, now);
  assert.equal(after.deposits, before.deposits + 1950);
  // El mismo horario ya no permite otra sesión con los mismos recursos dos veces más.
  const r2 = createBooking(r.state, { clientId: "cl-02", packageId: "pk-ret-2", addOnIds: [], start, plan: "deposit", card: "approved", source: "portal" }, now);
  const r3 = r2.result.ok ? createBooking(r2.state, { clientId: "cl-03", packageId: "pk-ret-2", addOnIds: [], start, plan: "deposit", card: "approved", source: "portal" }, now) : r2;
  assert.equal(r3.result.ok, false);
});

test("pago rechazado no bloquea el horario", () => {
  const s = createSeed(now);
  const start = freeSlot(s, "pk-mat-1");
  const r = createBooking(s, { clientId: DEMO_CLIENT_ID, packageId: "pk-mat-1", addOnIds: [], start, plan: "full", card: "declined", source: "portal" }, now);
  assert.equal(r.result.ok, false);
  assert.equal(r.state.bookings.length, s.bookings.length);
  assert.ok(r.state.payments.some((p) => p.status === "declined"));
});

test("cancelación aplica política y libera el horario", () => {
  const s = createSeed(now);
  const start = freeSlot(s, "pk-ret-1", 20);
  const r = createBooking(s, { clientId: DEMO_CLIENT_ID, packageId: "pk-ret-1", addOnIds: [], start, plan: "deposit", card: "approved", source: "portal" }, now);
  assert.ok(r.result.ok);
  const b = r.result.ok ? r.result.data.booking : (null as never);
  const pol = refundPolicy(r.state, b, now);
  assert.equal(pol.tier.refundPct, 100);
  const c = cancelBooking(r.state, b.id, { by: "cliente" }, now);
  assert.ok(c.result.ok);
  assert.ok(c.state.payments.some((p) => p.kind === "refund" && p.amount === -pol.paid));
  const slots = slotsForDay(c.state, start.slice(0, 10), 60, "sv-retrato", now);
  assert.ok(slots.find((x) => x.time === start.slice(11))?.available);
});

test("reprogramación respeta disponibilidad", () => {
  const s = createSeed(now);
  const start = freeSlot(s, "pk-ret-1", 20);
  const r = createBooking(s, { clientId: DEMO_CLIENT_ID, packageId: "pk-ret-1", addOnIds: [], start, plan: "deposit", card: "approved", source: "portal" }, now);
  assert.ok(r.result.ok);
  const b = r.result.ok ? r.result.data.booking : (null as never);
  const target = freeSlot(r.state, "pk-ret-1", 30);
  const m = rescheduleBooking(r.state, b.id, target, { by: "cliente" }, now);
  assert.ok(m.result.ok, m.result.message);
  assert.equal(m.state.bookings.find((x) => x.id === b.id)!.start, target);
});

test("fotografías adicionales: cargo, pago y reflejo en el proyecto", () => {
  const s = createSeed(now);
  const g = s.galleries.find((x) => x.clientId === DEMO_CLIENT_ID && x.status === "published")!;
  const included = galleryMath(s, g).included;
  let state = s;
  for (const p of g.photos.slice(0, included + 3)) state = toggleSelected(state, g.id, p.id, now).state;
  const m = galleryMath(state, state.galleries.find((x) => x.id === g.id)!);
  assert.equal(m.unpaidExtras, 3);
  assert.equal(confirmSelection(state, g.id, now).result.ok, false);
  const paid = payExtras(state, g.id, "approved", now);
  assert.ok(paid.result.ok);
  const project = paid.state.projects.find((p) => p.id === g.projectId)!;
  assert.equal(project.extraPhotos, 3);
  assert.equal(project.stage, "selection");
  assert.ok(confirmSelection(paid.state, g.id, now).result.ok);
});

test("publicar galería desde el pipeline crea la galería", () => {
  const s = createSeed(now);
  const p = s.projects.find((x) => x.stage === "editing" && !x.galleryId)!;
  const r = setProjectStage(s, p.id, "published", now);
  assert.ok(r.state.galleries.some((g) => g.projectId === p.id));
});
