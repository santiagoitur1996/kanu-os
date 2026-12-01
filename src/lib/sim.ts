/** Simulador de crecimiento y calculadora de rentabilidad. Escenarios HIPOTÉTICOS. Montos en MXN. */

export const PLANS = [
  {
    id: "essentials",
    name: "Digital Essentials",
    monthlyMXN: 7500,
    pitch: "Presencia propia y venta directa ordenada.",
    includes: ["Tienda bilingüe con catálogo y checkout", "Portal de clientes básico (pedidos y seguimiento)", "Back Office: pedidos, catálogo y CRM", "Soporte y mejoras menores mensuales"],
  },
  {
    id: "commerce",
    name: "Commerce & Studio",
    monthlyMXN: 12500,
    pitch: "Todo lo anterior más el taller conectado.",
    includes: ["Todo Digital Essentials", "Bespoke Designer con fichas de producción", "Producción Kanban, inventario y materiales", "Finanzas: contribución, márgenes y calculadora por obra", "Logística y estatus de envío"],
    recommended: true,
  },
  {
    id: "international",
    name: "International Growth",
    monthlyMXN: 15000,
    pitch: "Escala internacional y canal mayorista.",
    includes: ["Todo Commerce & Studio", "IH Studio Trade Program y portal B2B", "Consignación, liquidaciones y comisiones", "Multimoneda, envíos internacionales y reportes por país", "Acompañamiento estratégico trimestral"],
  },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export interface SimInput {
  directPieces: number;
  ticketMXN: number;
  distributors: number;
  piecesPerDistributor: number;
  wholesalePct: number;
  materialMXN: number;
  hoursPerPiece: number;
  hourlyMXN: number;
  feesPct: number;
  marginMode: "calculated" | "manual";
  manualMarginPct: number;
  plan: PlanId;
  infraMXN: number;
  fixedMXN: number;
  rampMonths: number;
}

export const SIM_DEFAULTS: SimInput = {
  directPieces: 20,
  ticketMXN: 1900,
  distributors: 4,
  piecesPerDistributor: 6,
  wholesalePct: 56,
  materialMXN: 280,
  hoursPerPiece: 3,
  hourlyMXN: 165,
  feesPct: 7,
  marginMode: "calculated",
  manualMarginPct: 45,
  plan: "commerce",
  infraMXN: 1500,
  fixedMXN: 14000,
  rampMonths: 6,
};

/** Punto de partida aproximado (hipotético) para comparar contra el escenario objetivo. */
export const SIM_BASELINE = { directPieces: 12, distributors: 1, piecesPerDistributor: 3 };

export function simulate(i: SimInput) {
  const plan = PLANS.find((p) => p.id === i.plan)!;
  const techMXN = plan.monthlyMXN + i.infraMXN;
  const calc = (direct: number, dists: number, ppd: number) => {
    const directRev = direct * i.ticketMXN;
    const tradePieces = dists * ppd;
    const tradeRev = tradePieces * i.ticketMXN * (i.wholesalePct / 100);
    const revenue = directRev + tradeRev;
    const pieces = direct + tradePieces;
    const variable = pieces * (i.materialMXN + i.hoursPerPiece * i.hourlyMXN) + directRev * (i.feesPct / 100);
    const contribution = i.marginMode === "manual" ? revenue * (i.manualMarginPct / 100) : revenue - variable;
    return { revenue, directRev, tradeRev, pieces, tradePieces, contribution, hours: pieces * i.hoursPerPiece };
  };
  const target = calc(i.directPieces, i.distributors, i.piecesPerDistributor);
  const base = calc(SIM_BASELINE.directPieces, SIM_BASELINE.distributors, SIM_BASELINE.piecesPerDistributor);
  const marginPct = target.revenue ? target.contribution / target.revenue : 0;
  const contribPerPiece = target.pieces ? target.contribution / target.pieces : 0;
  const net = target.contribution - i.fixedMXN - techMXN;
  const breakEvenPieces = contribPerPiece > 0 ? Math.ceil((i.fixedMXN + techMXN) / contribPerPiece) : Infinity;
  const breakEvenRevenue = marginPct > 0 ? (i.fixedMXN + techMXN) / marginPct : Infinity;
  const months = Array.from({ length: 12 }, (_, m) => {
    const t = Math.min(1, (m + 1) / Math.max(1, i.rampMonths));
    const direct = base.revenue + (target.revenue - base.revenue) * t;
    const contribution = base.contribution + (target.contribution - base.contribution) * t;
    return {
      month: `M${m + 1}`,
      revenue: Math.round(direct),
      contribution: Math.round(contribution),
      net: Math.round(contribution - i.fixedMXN - techMXN),
    };
  });
  const annualRevenue = months.reduce((t, m) => t + m.revenue, 0);
  const annualContribution = months.reduce((t, m) => t + m.contribution, 0);
  const annualNet = months.reduce((t, m) => t + m.net, 0);
  const incremental = target.contribution - base.contribution;
  return {
    plan,
    techMXN,
    target,
    base,
    marginPct,
    contribPerPiece,
    net,
    breakEvenPieces,
    breakEvenRevenue,
    months,
    annualRevenue,
    annualContribution,
    annualNet,
    incremental,
    techCoverage: techMXN ? incremental / techMXN : 0,
    artisansNeeded: target.hours / 140,
  };
}

export interface PieceInput {
  priceUSD: number;
  discountPct: number;
  channelFeePct: number;
  materialsUSD: number;
  packagingUSD: number;
  hours: number;
  hourlyUSD: number;
  shippingSubsidyUSD: number;
  fixedMonthlyUSD: number;
  piecesPerMonth: number;
}

export function pieceEconomics(i: PieceInput) {
  const netPrice = i.priceUSD * (1 - i.discountPct / 100);
  const fees = netPrice * (i.channelFeePct / 100);
  const labor = i.hours * i.hourlyUSD;
  const variable = i.materialsUSD + i.packagingUSD + labor + fees + i.shippingSubsidyUSD;
  const contribution = netPrice - variable;
  const fixedPerPiece = i.piecesPerMonth > 0 ? i.fixedMonthlyUSD / i.piecesPerMonth : 0;
  const net = contribution - fixedPerPiece;
  return {
    netPrice,
    fees,
    labor,
    variable,
    contribution,
    contributionPct: netPrice ? contribution / netPrice : 0,
    fixedPerPiece,
    net,
    netPct: netPrice ? net / netPrice : 0,
    minPriceForZero: (i.materialsUSD + i.packagingUSD + labor + i.shippingSubsidyUSD + fixedPerPiece) / Math.max(0.01, (1 - i.channelFeePct / 100) * (1 - i.discountPct / 100)),
  };
}
