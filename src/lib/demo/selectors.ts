import { policies } from "@/config/demo";
import { addDays, ageInMonths, sessionStart, startOfDay, startOfWeek, toISODate } from "@/lib/dates";
import type { Booking, ClassSession, DemoState, FamilyPackage, Program } from "./types";

export const SEAT_STATUSES: Booking["status"][] = ["confirmed", "attended", "no_show"];

export function byId<T extends { id: string }>(list: T[], id: string | undefined): T | undefined {
  if (!id) return undefined;
  return list.find((x) => x.id === id);
}

export function sessionBookings(state: DemoState, sessionId: string): Booking[] {
  return state.bookings.filter((b) => b.sessionId === sessionId && SEAT_STATUSES.includes(b.status));
}

export function seatsTaken(state: DemoState, sessionId: string): number {
  return sessionBookings(state, sessionId).length;
}

export function seatsLeft(state: DemoState, session: ClassSession): number {
  return Math.max(0, session.capacity - seatsTaken(state, session.id));
}

export function isPast(session: ClassSession, now = new Date()): boolean {
  return sessionStart(session.date, session.time).getTime() < now.getTime();
}

export type PackageStatus = "active" | "expired" | "depleted" | "revoked";

export function packageStatus(pkg: FamilyPackage, now = new Date()): PackageStatus {
  if (pkg.revoked) return "revoked";
  if (new Date(pkg.expiresAt).getTime() < now.getTime()) return "expired";
  if (pkg.used >= pkg.credits) return "depleted";
  return "active";
}

export function creditsLeft(pkg: FamilyPackage): number {
  return Math.max(0, pkg.credits - pkg.used);
}

export function familyPackagesSorted(state: DemoState, familyId: string): FamilyPackage[] {
  return state.familyPackages
    .filter((p) => p.familyId === familyId)
    .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
}

export function activePackages(state: DemoState, familyId: string, now = new Date()): FamilyPackage[] {
  return familyPackagesSorted(state, familyId).filter((p) => packageStatus(p, now) === "active");
}

/** Paquete que cubre una fecha de clase: activo y vigente al momento de la clase. */
export function packageCovers(pkg: FamilyPackage, session: ClassSession): boolean {
  return new Date(pkg.expiresAt).getTime() >= sessionStart(session.date, session.time).getTime();
}

export function isExpiringSoon(pkg: FamilyPackage, now = new Date()): boolean {
  const days = (new Date(pkg.expiresAt).getTime() - now.getTime()) / 864e5;
  return packageStatus(pkg, now) === "active" && days <= policies.expiringSoonDays;
}

export function programFits(program: Program, ageMonths: number): boolean {
  return ageMonths >= program.minMonths && ageMonths <= program.maxMonths;
}

export function programsForAge(state: DemoState, ageMonths: number): Program[] {
  return state.programs.filter((p) => programFits(p, ageMonths));
}

export function childAge(state: DemoState, childId: string): number {
  const c = byId(state.children, childId);
  return c ? ageInMonths(c.birthDate) : 0;
}

export function sessionsOn(state: DemoState, date: string): ClassSession[] {
  return state.sessions.filter((s) => s.date === date).sort((a, b) => a.time.localeCompare(b.time));
}

export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------
// Indicadores
// ---------------------------------------------------------------------------

export function revenueByMonth(state: DemoState, months = 6, now = new Date()) {
  const rows: { key: string; label: string; ingresos: number; paquetes: number; clases: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    rows.push({
      key: monthKey(d),
      label: new Intl.DateTimeFormat("es-MX", { month: "short" }).format(d).replace(".", ""),
      ingresos: 0,
      paquetes: 0,
      clases: 0,
    });
  }
  for (const p of state.payments) {
    if (p.status !== "paid") continue;
    const row = rows.find((r) => r.key === monthKey(new Date(p.createdAt)));
    if (!row) continue;
    row.ingresos += p.amount;
    if (p.kind === "package") row.paquetes += p.amount;
    else row.clases += p.amount;
  }
  return rows;
}

export function dashboardKpis(state: DemoState, now = new Date()) {
  const thisMonth = monthKey(now);
  const lastMonth = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const paid = state.payments.filter((p) => p.status === "paid");
  const revenueMonth = paid.filter((p) => monthKey(new Date(p.createdAt)) === thisMonth).reduce((a, p) => a + p.amount, 0);
  // Comparativo justo: mismo número de días del mes anterior.
  const dayOfMonth = now.getDate();
  const revenuePrevSamePeriod = paid
    .filter((p) => {
      const d = new Date(p.createdAt);
      return monthKey(d) === lastMonth && d.getDate() <= dayOfMonth;
    })
    .reduce((a, p) => a + p.amount, 0);

  const thirtyAgo = addDays(now, -30).getTime();
  const activeChildIds = new Set(
    state.bookings
      .filter((b) => {
        const s = byId(state.sessions, b.sessionId);
        if (!s || !SEAT_STATUSES.includes(b.status)) return false;
        return sessionStart(s.date, s.time).getTime() >= thirtyAgo;
      })
      .map((b) => b.childId),
  );

  const weekStart = startOfWeek(now);
  const weekEnd = addDays(weekStart, 7);
  const weekSessions = state.sessions.filter((s) => {
    const t = sessionStart(s.date, s.time).getTime();
    return t >= weekStart.getTime() && t < weekEnd.getTime();
  });
  const weekCapacity = weekSessions.reduce((a, s) => a + s.capacity, 0);
  const weekTaken = weekSessions.reduce((a, s) => a + seatsTaken(state, s.id), 0);

  const newFamilies = state.families.filter((f) => !f.prospect && new Date(f.createdAt).getTime() >= thirtyAgo).length;
  const pending = state.payments.filter((p) => p.status === "pending");
  const expiring = state.familyPackages.filter((p) => isExpiringSoon(p, now));

  return {
    revenueMonth,
    revenuePrevSamePeriod,
    revenueDelta: revenuePrevSamePeriod ? revenueMonth / revenuePrevSamePeriod - 1 : 0,
    activeStudents: activeChildIds.size,
    occupancy: weekCapacity ? weekTaken / weekCapacity : 0,
    weekBookings: weekTaken,
    weekCapacity,
    newFamilies,
    pendingCount: pending.length,
    pendingAmount: pending.reduce((a, p) => a + p.amount, 0),
    expiringCount: expiring.length,
  };
}

export function occupancyByProgram(state: DemoState, now = new Date()) {
  const from = addDays(startOfDay(now), -14).getTime();
  const to = addDays(startOfDay(now), 14).getTime();
  return state.programs.map((p) => {
    const ss = state.sessions.filter((s) => {
      const t = sessionStart(s.date, s.time).getTime();
      return s.programId === p.id && t >= from && t <= to;
    });
    const cap = ss.reduce((a, s) => a + s.capacity, 0);
    const taken = ss.reduce((a, s) => a + seatsTaken(state, s.id), 0);
    return { id: p.id, name: p.name, ocupacion: cap ? Math.round((taken / cap) * 100) : 0 };
  });
}

export function salesByProgram(state: DemoState) {
  // Ingresos asignados por programa: clases sueltas directas + créditos de paquete consumidos valuados al precio por crédito.
  const totals = new Map<string, number>();
  for (const p of state.programs) totals.set(p.id, 0);
  for (const b of state.bookings) {
    if (!SEAT_STATUSES.includes(b.status) && b.status !== "late_cancel") continue;
    const s = byId(state.sessions, b.sessionId);
    if (!s) continue;
    let value = 0;
    if (b.payment === "package") {
      const pkg = byId(state.familyPackages, b.familyPackageId);
      const plan = pkg ? byId(state.plans, pkg.planId) : undefined;
      value = plan ? plan.price / plan.credits : 0;
    } else {
      const pay = byId(state.payments, b.paymentId);
      value = pay && pay.status === "paid" ? pay.amount : 0;
    }
    totals.set(s.programId, (totals.get(s.programId) ?? 0) + value);
  }
  return state.programs.map((p) => ({ id: p.id, name: p.name, value: Math.round(totals.get(p.id) ?? 0) }));
}

export function salesByPlan(state: DemoState) {
  const rows = state.plans.map((pl) => ({ id: pl.id, name: pl.name, value: 0, count: 0 }));
  const single = { id: "single", name: "Clases sueltas y muestra", value: 0, count: 0 };
  for (const p of state.payments) {
    if (p.status !== "paid") continue;
    const row = p.planId ? rows.find((r) => r.id === p.planId) : single;
    if (!row) continue;
    row.value += p.amount;
    row.count++;
  }
  return [...rows, single];
}

export function weekDates(anchor: Date): string[] {
  const start = startOfWeek(anchor);
  return Array.from({ length: 6 }, (_, i) => toISODate(addDays(start, i)));
}

export function attendanceStats(state: DemoState, childId: string) {
  const past = state.bookings.filter((b) => b.childId === childId && (b.status === "attended" || b.status === "no_show"));
  const attended = past.filter((b) => b.status === "attended").length;
  return { attended, total: past.length, rate: past.length ? attended / past.length : 0 };
}
