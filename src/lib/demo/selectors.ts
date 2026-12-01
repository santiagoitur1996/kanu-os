/** Lecturas derivadas del estado. Nada se guarda duplicado: estatus, saldos y finanzas se calculan aquí. */
import { balanceUSD, paidUSD, STAGE_INDEX } from "./engine";
import { countryByCode } from "./commerce";
import { STAGES, type Channel, type DemoState, type L10n, type Order, type ProductionJob, type Stage } from "./types";
import { round2 } from "../utils";

export const STAGE_LABEL: Record<Stage, L10n> = {
  received: { en: "Order received", es: "Pedido recibido" },
  design: { en: "Design", es: "Diseño" },
  approval: { en: "Approval", es: "Aprobación" },
  making: { en: "In the studio", es: "En elaboración" },
  framing: { en: "Framing", es: "Enmarcado" },
  packing: { en: "Packing", es: "Empaque" },
  shipped: { en: "Shipped", es: "Enviado" },
  delivered: { en: "Delivered", es: "Entregado" },
};

export const CHANNEL_LABEL: Record<Channel, string> = {
  web: "Tienda en línea",
  instagram: "Instagram",
  etsy: "Etsy",
  trade: "Trade Program",
  manual: "Manual",
  consignment: "Consignación",
};

export { balanceUSD, paidUSD, STAGES, STAGE_INDEX };

export function jobsOf(s: DemoState, orderId: string) {
  return s.jobs.filter((j) => j.orderId === orderId);
}

/** Etapa de un pedido = la etapa menos avanzada de sus piezas. Pedidos solo digitales se consideran entregados. */
export function orderStage(s: DemoState, order: Order): Stage {
  const jobs = jobsOf(s, order.id);
  if (!jobs.length) return "delivered";
  return jobs.reduce<Stage>((min, j) => (STAGE_INDEX[j.stage] < STAGE_INDEX[min] ? j.stage : min), "delivered");
}

export function orderProgress(s: DemoState, order: Order): number {
  const jobs = jobsOf(s, order.id);
  if (!jobs.length) return 1;
  return jobs.reduce((t, j) => t + j.path.indexOf(j.stage) / (j.path.length - 1), 0) / jobs.length;
}

export function isOpen(s: DemoState, o: Order) {
  return orderStage(s, o) !== "delivered";
}

export function pendingPayments(s: DemoState, orderId?: string) {
  return s.payments.filter((p) => p.status === "pending" && (!orderId || p.orderId === orderId));
}

/** Ventas netas del pedido (sin tarjetas de regalo vendidas, que son pasivo; las redenciones sí cuentan). */
export function orderSalesUSD(o: Order) {
  const giftLines = o.lines.filter((l) => l.kind === "giftcard").reduce((t, l) => t + l.unitUSD * l.qty, 0);
  return round2(o.subtotalUSD - giftLines - o.discountUSD + o.shippingUSD);
}

export interface OrderEconomics {
  salesUSD: number;
  materialsUSD: number;
  laborUSD: number;
  feesUSD: number;
  shippingCostUSD: number;
  contributionUSD: number;
}

export function orderEconomics(s: DemoState, o: Order): OrderEconomics {
  const jobs = jobsOf(s, o.id);
  const cost = (id: string) => s.materials.find((m) => m.id === id)?.unitCostUSD ?? 0;
  const materialsUSD = round2(jobs.flatMap((j) => j.materials).reduce((t, m) => t + m.qty * cost(m.materialId), 0));
  const laborUSD = round2(jobs.reduce((t, j) => t + j.estHours, 0) * s.settings.hourlyRateUSD);
  const payments = s.payments.filter((p) => p.orderId === o.id);
  let feesUSD = payments.reduce((t, p) => t + (p.method === "card" ? p.amountUSD * s.settings.cardFeePct : p.method === "paypal" ? p.amountUSD * s.settings.paypalFeePct : 0), 0);
  if (o.channel === "etsy") feesUSD += o.totalUSD * s.settings.etsyFeePct;
  const salesUSD = orderSalesUSD(o);
  const shippingCostUSD = round2(o.shippingUSD * s.settings.shippingCostRatio);
  feesUSD = round2(feesUSD);
  return { salesUSD, materialsUSD, laborUSD, feesUSD, shippingCostUSD, contributionUSD: round2(salesUSD - materialsUSD - laborUSD - feesUSD - shippingCostUSD) };
}

const monthKey = (iso: string) => iso.slice(0, 7);

export function monthsBack(n: number, now = new Date()) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

export function monthLabel(key: string, lang: "en" | "es" = "es") {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { month: "short" }).format(new Date(y!, m! - 1, 1));
}

/** Ventas por consignación (liquidaciones) como registros comparables a pedidos. */
export function settlementSales(s: DemoState) {
  return s.settlements.map((st) => {
    const d = s.distributors.find((x) => x.id === st.distributorId);
    return { id: st.id, at: st.createdAt, salesUSD: st.grossUSD, commissionUSD: st.commissionUSD, netUSD: st.netUSD, country: d?.country ?? "MX", distributorId: st.distributorId, items: st.items };
  });
}

export function dashboard(s: DemoState, now = new Date()) {
  // Al inicio de mes la gráfica termina en el último mes completo para no mostrar un mes vacío.
  const months = monthsBack(6, now.getDate() < 10 ? new Date(now.getFullYear(), now.getMonth() - 1, 15) : now);
  const econ = s.orders.map((o) => ({ o, e: orderEconomics(s, o) }));
  const cons = settlementSales(s);

  // Ventanas móviles de 30 días para los KPI (evita un "mes" vacío el día 1).
  const inWindow = (iso: string, fromDays: number, toDays: number) => {
    const age = (now.getTime() - new Date(iso).getTime()) / 864e5;
    return age >= fromDays && age < toDays;
  };
  const salesIn = (from: number, to: number) => econ.filter(({ o }) => inWindow(o.createdAt, from, to)).reduce((t, x) => t + x.e.salesUSD, 0) + cons.filter((c) => inWindow(c.at, from, to)).reduce((t, c) => t + c.netUSD, 0);
  const ordersIn = (from: number, to: number) => s.orders.filter((o) => inWindow(o.createdAt, from, to));

  const totalSales = econ.reduce((t, x) => t + x.e.salesUSD, 0) + cons.reduce((t, c) => t + c.netUSD, 0);
  const totalContribution = econ.reduce((t, x) => t + x.e.contributionUSD, 0) + cons.reduce((t, c) => t + c.netUSD * 0.55, 0);
  const orderCount = s.orders.length;

  const inProduction = s.jobs.filter((j) => STAGE_INDEX[j.stage] < STAGE_INDEX.shipped);
  const pending = s.orders.filter((o) => isOpen(s, o));

  // Por colección (nivel línea).
  const byCollection = new Map<string, number>();
  for (const o of s.orders) {
    const ratio = o.subtotalUSD ? (o.subtotalUSD - o.discountUSD) / o.subtotalUSD : 1;
    for (const l of o.lines) {
      if (l.kind === "giftcard") continue;
      const col = l.kind === "bespoke" ? "bespoke" : (s.products.find((p) => p.id === l.productId)?.collectionId ?? "otros");
      byCollection.set(col, (byCollection.get(col) ?? 0) + l.unitUSD * l.qty * ratio);
    }
  }
  for (const c of cons) for (const it of c.items) {
    const con = s.consignments.find((x) => x.id === it.consignmentId);
    const col = s.products.find((p) => p.id === con?.productId)?.collectionId ?? "otros";
    byCollection.set(col, (byCollection.get(col) ?? 0) + it.qty * it.retailUSD * (c.netUSD / Math.max(1, c.salesUSD)));
  }

  const byCountry = new Map<string, number>();
  for (const { o, e } of econ) byCountry.set(o.shipTo.country, (byCountry.get(o.shipTo.country) ?? 0) + e.salesUSD);
  for (const c of cons) byCountry.set(c.country, (byCountry.get(c.country) ?? 0) + c.netUSD);

  const byChannel = new Map<Channel, number>();
  for (const { o, e } of econ) byChannel.set(o.channel, (byChannel.get(o.channel) ?? 0) + e.salesUSD);
  if (cons.length) byChannel.set("consignment", cons.reduce((t, c) => t + c.netUSD, 0));

  const series = months.map((m) => {
    const row: Record<string, number | string> = { month: m };
    for (const ch of ["web", "instagram", "etsy", "trade", "manual"] as Channel[]) {
      row[ch] = Math.round(econ.filter(({ o }) => o.channel === ch && monthKey(o.createdAt) === m).reduce((t, x) => t + x.e.salesUSD, 0));
    }
    row.consignment = Math.round(cons.filter((c) => monthKey(c.at) === m).reduce((t, c) => t + c.netUSD, 0));
    row.contribution = Math.round(econ.filter(({ o }) => monthKey(o.createdAt) === m).reduce((t, x) => t + x.e.contributionUSD, 0));
    return row;
  });

  return {
    months,
    salesThisMonth: salesIn(-1, 30),
    salesLastMonth: salesIn(30, 60),
    ordersThisMonth: ordersIn(-1, 30).length,
    totalSales,
    orderCount,
    avgTicket: orderCount ? econ.reduce((t, x) => t + x.e.salesUSD, 0) / orderCount : 0,
    contributionMargin: totalSales ? totalContribution / totalSales : 0,
    totalContribution,
    piecesInProduction: inProduction.reduce((t, j) => t + j.qty, 0),
    jobsInProduction: inProduction,
    pending,
    awaitingApproval: s.orders.filter((o) => o.approval === "awaiting_customer").length,
    receivablesUSD: pendingPayments(s).reduce((t, p) => t + p.amountUSD, 0),
    byCollection: [...byCollection].map(([id, v]) => ({ id, name: s.collections.find((c) => c.id === id)?.name.es ?? id, value: Math.round(v) })).sort((a, b) => b.value - a.value),
    byCountry: [...byCountry].map(([code, v]) => ({ code, name: countryByCode(code).name.es, value: Math.round(v) })).sort((a, b) => b.value - a.value),
    byChannel: [...byChannel].map(([ch, v]) => ({ id: ch, name: CHANNEL_LABEL[ch], value: Math.round(v) })).sort((a, b) => b.value - a.value),
    series,
  };
}

export function finance(s: DemoState) {
  const econ = s.orders.map((o) => orderEconomics(s, o));
  const cons = settlementSales(s);
  const sum = (k: keyof OrderEconomics) => econ.reduce((t, e) => t + e[k], 0);
  const sales = sum("salesUSD") + cons.reduce((t, c) => t + c.salesUSD, 0);
  const commissions = cons.reduce((t, c) => t + c.commissionUSD, 0);
  const discounts = s.orders.reduce((t, o) => t + o.discountUSD, 0);
  const materials = sum("materialsUSD");
  const labor = sum("laborUSD");
  const fees = sum("feesUSD");
  const shipping = sum("shippingCostUSD");
  // Costo de las piezas en consignación vendidas (aprox. costo promedio por pieza del catálogo).
  const consCost = cons.reduce((t, c) => t + c.items.reduce((u, it) => {
    const con = s.consignments.find((x) => x.id === it.consignmentId);
    const p = s.products.find((x) => x.id === con?.productId);
    const mat = p ? p.bom.reduce((m, b) => m + b.qty * (s.materials.find((x) => x.id === b.materialId)?.unitCostUSD ?? 0), 0) + 14 : 30;
    return u + it.qty * (mat + (p?.laborHours ?? 4) * s.settings.hourlyRateUSD);
  }, 0), 0);
  const variable = materials + labor + fees + shipping + commissions + consCost;
  const contribution = sales - variable;
  const months = Math.max(1, monthsBack(6).length);
  const fixedMonthly = s.expenses.reduce((t, e) => t + e.monthlyUSD, 0);
  const fixed = fixedMonthly * months;
  const byCurrency = { USD: 0, MXN: 0 };
  const byCurrencyUSD = { USD: 0, MXN: 0 };
  for (const p of s.payments) {
    if (p.status !== "paid" || p.method === "giftcard") continue;
    byCurrency[p.currency] += p.amountLocal;
    byCurrencyUSD[p.currency] += p.amountUSD;
  }
  const collected = s.payments.filter((p) => p.status === "paid" && p.method !== "giftcard").reduce((t, p) => t + p.amountUSD, 0);
  const receivables = pendingPayments(s).reduce((t, p) => t + p.amountUSD, 0);
  return {
    sales: round2(sales),
    discounts: round2(discounts),
    materials: round2(materials + consCost * 0.35),
    labor: round2(labor + consCost * 0.65),
    fees: round2(fees),
    shipping: round2(shipping),
    commissions: round2(commissions),
    variable: round2(variable),
    contribution: round2(contribution),
    contributionPct: sales ? contribution / sales : 0,
    fixed: round2(fixed),
    fixedMonthly: round2(fixedMonthly),
    months,
    net: round2(contribution - fixed),
    netPct: sales ? (contribution - fixed) / sales : 0,
    byCurrency,
    byCurrencyUSD,
    collected: round2(collected),
    receivables: round2(receivables),
    hours: round2(s.jobs.reduce((t, j) => t + j.estHours, 0)),
  };
}

export function materialStatus(s: DemoState) {
  const consigned = s.consignments.reduce((t, c) => t + (c.qty - c.sold), 0);
  return s.materials.map((m) => {
    const shortfall = round2(s.jobs.flatMap((j) => j.materials).filter((x) => x.materialId === m.id && !x.consumed).reduce((t, x) => t + (x.qty - x.reserved), 0));
    const available = round2(m.onHand - m.reserved);
    return { ...m, available, shortfall, low: available - shortfall <= m.reorderPoint, consigned };
  });
}

export function distributorReport(s: DemoState, distributorId: string) {
  const d = s.distributors.find((x) => x.id === distributorId)!;
  const orders = s.orders.filter((o) => o.distributorId === distributorId);
  const units = orders.reduce((t, o) => t + o.lines.reduce((u, l) => u + l.qty, 0), 0);
  const purchases = orders.reduce((t, o) => t + o.totalUSD, 0);
  const retailValue = orders.reduce((t, o) => t + o.lines.reduce((u, l) => u + (l.retailUSD ?? l.unitUSD) * l.qty, 0), 0);
  const cons = s.consignments.filter((c) => c.distributorId === distributorId);
  const onConsignment = cons.reduce((t, c) => t + c.qty - c.sold, 0);
  const consignedValue = cons.reduce((t, c) => t + (c.qty - c.sold) * c.retailUSD, 0);
  const soldConsigned = cons.reduce((t, c) => t + c.sold, 0);
  const unsettled = cons.reduce((t, c) => t + (c.sold - c.settled) * c.retailUSD, 0);
  const settlements = s.settlements.filter((x) => x.distributorId === distributorId);
  const commissionsEarned = settlements.reduce((t, x) => t + x.commissionUSD, 0) + (unsettled * d.consignmentCommissionPct) / 100;
  const openInvoices = s.payments.filter((p) => p.status === "pending" && orders.some((o) => o.id === p.orderId)).reduce((t, p) => t + p.amountUSD, 0);
  return { d, orders, units, purchases, retailValue, marginForPartner: retailValue - purchases, onConsignment, consignedValue, soldConsigned, unsettled, settlements, commissionsEarned, openInvoices, quotes: s.quotes.filter((q) => q.distributorId === distributorId) };
}

export function jobLate(job: ProductionJob, now = new Date()) {
  return STAGE_INDEX[job.stage] < STAGE_INDEX.shipped && new Date(job.dueDate).getTime() < now.getTime();
}
