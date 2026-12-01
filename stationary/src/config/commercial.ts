/**
 * Importes y supuestos de la propuesta comercial.
 * Todos los valores económicos de la propuesta se leen de este archivo.
 */

export const INVESTMENT = {
  currency: "MXN",
  monthlyFee: 15000,
  months: 6,
  vatRate: 0.16,
  /** Texto que acompaña al importe. */
  note: "Mensualidad provisional, más IVA, durante seis meses.",
  includes: [
    "Diseño y desarrollo de la nueva página web y portafolio",
    "Portal de clientes con reservaciones, anticipos y contratos",
    "Galerías privadas con favoritas, selección y venta de extras",
    "Back Office: agenda, CRM, proyectos, clientes, finanzas y catálogo",
    "Automatizaciones de seguimiento y recordatorios",
    "Capacitación del equipo y acompañamiento mensual",
    "Mejoras continuas durante los seis meses",
  ],
  clientCosts: [
    { item: "Hosting e infraestructura", detail: "Por ejemplo, Vercel y base de datos administrada." },
    { item: "Almacenamiento de fotografías", detail: "Almacenamiento en la nube para originales y entregas." },
    { item: "Dominio y correo", detail: "Dominio propio y cuentas de correo del estudio." },
    { item: "Pasarela de pagos", detail: "Comisiones por transacción del proveedor elegido." },
    { item: "Mensajería y APIs", detail: "WhatsApp Business, correo transaccional y otros servicios." },
    { item: "Licencias de software", detail: "Herramientas de edición o terceros que se integren." },
  ],
} as const;

export function investmentTotals() {
  const { monthlyFee, months, vatRate } = INVESTMENT;
  const vat = monthlyFee * vatRate;
  return {
    monthly: monthlyFee,
    monthlyVat: vat,
    monthlyWithVat: monthlyFee + vat,
    total: monthlyFee * months,
    totalWithVat: (monthlyFee + vat) * months,
  };
}

/** Oportunidades planteadas como hipótesis: deben validarse en una sesión de diagnóstico. */
export const OPPORTUNITIES = [
  { area: "Descubrimiento", hypothesis: "Instagram concentra la vitrina del estudio, pero no permite filtrar por tipo de sesión, ver paquetes ni reservar.", effect: "Parte del interés se queda en mensajes directos sin seguimiento." },
  { area: "Cotización", hypothesis: "Precios, disponibilidad y condiciones probablemente se explican caso por caso por mensaje.", effect: "Tiempo administrativo repetitivo y respuestas tardías en temporada alta." },
  { area: "Reservación", hypothesis: "El apartado de fecha y el anticipo podrían depender de transferencias y confirmaciones manuales.", effect: "Riesgo de dobles reservas y de anticipos sin conciliar." },
  { area: "Entrega", hypothesis: "La selección de fotografías suele resolverse por enlaces externos y listas de números.", effect: "Errores en la selección y poca oportunidad de vender extras." },
  { area: "Administración", hypothesis: "Agenda, cobros y producción pueden vivir en herramientas separadas.", effect: "Sin una vista única de saldos, entregas pendientes y rentabilidad." },
  { area: "Relación", hypothesis: "No hay un flujo sistemático para pedir reseñas, recontactar o lanzar campañas de temporada.", effect: "Clientes satisfechos que no vuelven a reservar." },
] as const;

export const BEFORE_AFTER = [
  { topic: "Consulta de precios", before: "Mensajes uno a uno en Instagram", after: "Servicios y paquetes publicados, con cotización inmediata" },
  { topic: "Apartar fecha", before: "Disponibilidad revisada a mano", after: "Calendario en línea con bloqueo automático del horario" },
  { topic: "Anticipo", before: "Transferencia y comprobante por chat", after: "Anticipo configurable en línea, conciliado al instante" },
  { topic: "Contrato", before: "PDF enviado y firmado por separado", after: "Contrato generado y aceptado dentro del portal" },
  { topic: "Selección de fotos", before: "Lista de números por mensaje", after: "Galería privada con favoritas y selección guiada" },
  { topic: "Venta de extras", before: "Se negocia caso por caso", after: "Cargo calculado automáticamente y pago en línea" },
  { topic: "Seguimiento", before: "Depende de la memoria del equipo", after: "Recordatorios y campañas automatizadas" },
  { topic: "Visión del negocio", before: "Hojas de cálculo dispersas", after: "Dashboard con ingresos, saldos y rentabilidad" },
] as const;

export const ROADMAP = [
  { month: 1, title: "Diagnóstico e identidad", items: ["Sesión de diagnóstico y validación de procesos", "Validación de identidad visual y catálogo", "Arquitectura de información del sitio"], deliverable: "Mapa de procesos y sistema visual" },
  { month: 2, title: "Sitio y portafolio", items: ["Nueva página web y portafolio por categorías", "Servicios, paquetes y preguntas frecuentes", "SEO local y analítica"], deliverable: "Sitio publicado" },
  { month: 3, title: "Reservaciones y pagos", items: ["Portal de clientes", "Calendario con disponibilidad real", "Anticipos, contratos y pasarela de pago"], deliverable: "Reservaciones en línea" },
  { month: 4, title: "Galerías privadas", items: ["Galerías con favoritas y selección", "Venta de fotografías adicionales", "Álbumes e impresiones"], deliverable: "Primera entrega por galería" },
  { month: 5, title: "Back Office", items: ["Dashboard, agenda y proyectos", "CRM y expedientes de clientes", "Finanzas y rentabilidad"], deliverable: "Operación centralizada" },
  { month: 6, title: "Automatización y crecimiento", items: ["Recordatorios y seguimiento comercial", "Campañas de temporada", "Capacitación y plan de continuidad"], deliverable: "Sistema operando de punta a punta" },
] as const;

/** Supuestos iniciales del simulador. Son hipotéticos. */
export const SIMULATOR_DEFAULTS = {
  monthlySessions: 16,
  avgTicket: 6500,
  newSessions: 3,
  extrasRate: 0.35,
  extrasTicket: 2200,
  contributionMargin: 0.62,
  techCosts: 2500,
  consultingFee: INVESTMENT.monthlyFee,
} as const;

export const SIMULATOR_RANGES = {
  monthlySessions: { min: 0, max: 60, step: 1 },
  avgTicket: { min: 1500, max: 30000, step: 100 },
  newSessions: { min: 0, max: 20, step: 1 },
  extrasRate: { min: 0, max: 1, step: 0.01 },
  extrasTicket: { min: 0, max: 10000, step: 100 },
  contributionMargin: { min: 0.1, max: 0.95, step: 0.01 },
  techCosts: { min: 0, max: 15000, step: 100 },
  consultingFee: { min: 0, max: 40000, step: 500 },
} as const;

export type SimulatorInputs = { -readonly [K in keyof typeof SIMULATOR_DEFAULTS]: number };

/**
 * Modelo simple: ingresos incrementales = nuevas sesiones × ticket +
 * (sesiones totales × % con extras × ticket de extras).
 */
export function simulate(i: SimulatorInputs) {
  const totalSessions = i.monthlySessions + i.newSessions;
  const sessionRevenue = i.newSessions * i.avgTicket;
  const extrasRevenue = totalSessions * i.extrasRate * i.extrasTicket;
  const incrementalRevenue = sessionRevenue + extrasRevenue;
  const contribution = incrementalRevenue * i.contributionMargin;
  const investment = i.consultingFee + i.techCosts;
  const monthlyProfit = contribution - investment;
  const roi = investment > 0 ? monthlyProfit / investment : 0;
  const breakEvenSessions = i.avgTicket * i.contributionMargin > 0 ? Math.max(0, (investment - extrasRevenue * i.contributionMargin) / (i.avgTicket * i.contributionMargin)) : 0;
  const months = Array.from({ length: 12 }, (_, m) => {
    // Adopción gradual durante los primeros meses.
    const ramp = Math.min(1, (m + 1) / 4);
    const rev = incrementalRevenue * ramp;
    const fee = m < INVESTMENT.months ? i.consultingFee : 0;
    return { month: m + 1, revenue: rev, profit: rev * i.contributionMargin - i.techCosts - fee };
  });
  let acc = 0;
  const cumulative = months.map((m) => ({ ...m, cumulative: (acc += m.profit) }));
  return { totalSessions, sessionRevenue, extrasRevenue, incrementalRevenue, contribution, investment, monthlyProfit, roi, breakEvenSessions, cumulative };
}
