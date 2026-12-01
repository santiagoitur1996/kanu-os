/** Lecturas derivadas del estado (indicadores, saldos, series para gráficas). */
import { CATEGORIES, PROJECT_STAGES } from "@/config/studio";
import { addDays, fmt, monthKey, parseLocal, startOfMonth, toLocalDateTime } from "@/lib/dates";
import { bookingBalance, bookingPaid, galleryMath, getPackage, getService } from "./engine";
import type { Booking, DemoState, ID, Project } from "./types";

export function clientName(s: DemoState, id: ID) {
  return s.clients.find((c) => c.id === id)?.name ?? "Cliente";
}
export function staffName(s: DemoState, id: ID) {
  return s.staff.find((c) => c.id === id)?.name ?? "—";
}
export function spaceName(s: DemoState, id: ID) {
  return s.spaces.find((c) => c.id === id)?.name ?? "—";
}
export function stageLabel(stage: Project["stage"]) {
  return PROJECT_STAGES.find((x) => x.id === stage)?.label ?? stage;
}
export function categoryName(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function bookingLabel(s: DemoState, b: Booking) {
  const sv = getService(s, b.serviceId);
  const pk = getPackage(s, b.packageId);
  return `${sv?.name ?? "Sesión"} · ${pk?.name ?? ""}`;
}

/** Saldo del proyecto: saldo de la reservación + fotografías adicionales sin pagar. */
export function projectBalance(s: DemoState, p: Project) {
  const b = s.bookings.find((x) => x.id === p.bookingId);
  const g = s.galleries.find((x) => x.projectId === p.id);
  const extras = g ? galleryMath(s, g).due : 0;
  return (b ? bookingBalance(s, b) : 0) + extras;
}

const paid = (s: DemoState) => s.payments.filter((p) => p.status === "paid");

export function kpis(s: DemoState, now: Date) {
  const mStart = startOfMonth(now).getTime();
  const prevStart = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 1, 1)).getTime();
  const inMonth = (v: string, from = mStart, to = Infinity) => {
    const t = parseLocal(v).getTime();
    return t >= from && t < to;
  };
  const p = paid(s);
  const revenue = p.filter((x) => inMonth(x.at)).reduce((a, x) => a + x.amount, 0);
  const revenuePrev = p.filter((x) => inMonth(x.at, prevStart, mStart)).reduce((a, x) => a + x.amount, 0);
  const deposits = p.filter((x) => (x.kind === "deposit" || x.kind === "full") && inMonth(x.at)).reduce((a, x) => a + x.amount, 0);
  const active = s.bookings.filter((b) => b.status === "confirmed");
  const upcoming = active.filter((b) => parseLocal(b.start).getTime() >= now.getTime());
  const outstanding = s.bookings.reduce((a, b) => a + bookingBalance(s, b), 0) + s.galleries.reduce((a, g) => a + galleryMath(s, g).due, 0);
  const bookedThisMonth = s.bookings.filter((b) => b.status !== "cancelled" && inMonth(b.createdAt)).length;
  const sessionsThisMonth = s.bookings.filter((b) => b.status !== "cancelled" && inMonth(b.start, mStart, startOfMonth(new Date(now.getFullYear(), now.getMonth() + 1, 1)).getTime())).length;
  const newClients = s.clients.filter((c) => {
    const first = s.bookings.filter((b) => b.clientId === c.id && b.status !== "cancelled").sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    return first ? inMonth(first.createdAt) : inMonth(c.createdAt);
  }).length;
  const toDeliver = s.projects.filter((x) => !x.cancelled && x.stage !== "delivered" && x.stage !== "booked").length;
  const since = addDays(now, -90).getTime();
  const recent = s.bookings.filter((b) => b.status !== "cancelled" && parseLocal(b.start).getTime() >= since && parseLocal(b.start).getTime() <= now.getTime() + 30 * 864e5);
  const extrasRecent = p.filter((x) => (x.kind === "extras" || x.kind === "products") && parseLocal(x.at).getTime() >= since).reduce((a, x) => a + x.amount, 0);
  const avgTicket = recent.length ? (recent.reduce((a, b) => a + b.total, 0) + extrasRecent) / recent.length : 0;
  return { revenue, revenuePrev, deposits, outstanding, bookedThisMonth, sessionsThisMonth, upcoming: upcoming.length, newClients, toDeliver, avgTicket };
}

/** Ingresos mensuales (últimos n meses) separados por origen. */
export function revenueSeries(s: DemoState, now: Date, months = 6) {
  const out: { key: string; label: string; sesiones: number; extras: number; productos: number; reembolsos: number; gastos: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = toLocalDateTime(d).slice(0, 7);
    out.push({ key, label: fmt.month(d), sesiones: 0, extras: 0, productos: 0, reembolsos: 0, gastos: 0 });
  }
  const idx = new Map(out.map((o, i) => [o.key, i]));
  for (const p of paid(s)) {
    const i = idx.get(monthKey(p.at));
    if (i === undefined) continue;
    const row = out[i]!;
    if (p.kind === "extras") row.extras += p.amount;
    else if (p.kind === "products") row.productos += p.amount;
    else if (p.kind === "refund") row.reembolsos += -p.amount;
    else row.sesiones += p.amount;
  }
  for (const e of s.expenses) {
    const i = idx.get(monthKey(e.at));
    if (i !== undefined) out[i]!.gastos += e.amount;
  }
  return out;
}

/** Rentabilidad por tipo de sesión (últimos 6 meses). */
export function profitabilityByService(s: DemoState, now: Date) {
  const since = new Date(now.getFullYear(), now.getMonth() - 5, 1).getTime();
  return s.catalog.services
    .map((sv) => {
      const bookings = s.bookings.filter((b) => b.serviceId === sv.id && b.status !== "cancelled" && parseLocal(b.start).getTime() >= since);
      const sessionRevenue = bookings.reduce((a, b) => a + bookingPaid(s, b.id), 0);
      const projectIds = new Set(bookings.map((b) => b.projectId));
      const extras = paid(s)
        .filter((p) => (p.kind === "extras" || p.kind === "products") && p.projectId && projectIds.has(p.projectId))
        .reduce((a, p) => a + p.amount, 0);
      const cost = bookings.length * sv.directCost;
      const revenue = sessionRevenue + extras;
      return { id: sv.id, name: sv.name, sessions: bookings.length, revenue, extras, cost, margin: revenue - cost, marginPct: revenue ? (revenue - cost) / revenue : 0 };
    })
    .filter((r) => r.sessions > 0)
    .sort((a, b) => b.revenue - a.revenue);
}

export function upcomingBookings(s: DemoState, now: Date, limit = 6) {
  return s.bookings
    .filter((b) => b.status === "confirmed" && parseLocal(b.start).getTime() >= now.getTime() - 3 * 36e5)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, limit);
}

export function clientStats(s: DemoState, clientId: ID) {
  const bookings = s.bookings.filter((b) => b.clientId === clientId);
  const payments = paid(s).filter((p) => p.clientId === clientId);
  const lifetime = payments.reduce((a, p) => a + p.amount, 0);
  const balance = bookings.reduce((a, b) => a + bookingBalance(s, b), 0) + s.galleries.filter((g) => g.clientId === clientId).reduce((a, g) => a + galleryMath(s, g).due, 0);
  return { bookings, payments, lifetime, balance, galleries: s.galleries.filter((g) => g.clientId === clientId) };
}
