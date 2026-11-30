/**
 * Valores comerciales de la propuesta.
 * Todo lo que aparece como precio, plazo o supuesto se edita aquí.
 */

export const commercial = {
  consultancy: "Consultoría tecnológica",
  client: "Kanu Center",
  instagram: "https://www.instagram.com/kanu.center/",
  instagramHandle: "@kanu.center",
  proposalDate: "2026",

  investment: {
    monthlyFee: 18_000,
    months: 6,
    currency: "MXN",
    taxNote: "más IVA",
    get total() {
      return this.monthlyFee * this.months;
    },
    includes: [
      "Diagnóstico operativo y diseño de la experiencia",
      "Desarrollo por prioridades de los módulos acordados",
      "Migración asistida de alumnos, paquetes y horarios",
      "Capacitación al equipo de Kanu",
      "Mantenimiento correctivo durante el proyecto",
      "Sesión mensual de revisión de indicadores",
    ],
    clientCovers: [
      "Infraestructura y hosting",
      "Licencias de terceros",
      "APIs de mensajería (WhatsApp, correo)",
      "Comisiones de la pasarela de pagos",
    ],
    toAgree: [
      "Alcance definitivo por módulo",
      "Propiedad intelectual y resguardo de datos",
      "Soporte y evolución después del mes 6",
    ],
  },

  roiDefaults: {
    activeStudents: 120,
    avgTicket: 2_200,
    newStudents: 6,
    retainedStudents: 4,
    contributionMargin: 0.6,
    currentPlatformCost: 2_800,
    newInfraCost: 1_500,
    adminHoursSaved: 32,
    hourValue: 120,
    investment: 108_000,
    horizonMonths: 12,
  },
} as const;

export type RoadmapMonth = {
  month: number;
  title: string;
  summary: string;
  deliverables: string[];
  outcome: string;
  kanuRole: string;
};

export const roadmap: RoadmapMonth[] = [
  {
    month: 1,
    title: "Diagnóstico, diseño y fundamentos",
    summary: "Entender cómo opera Kanu hoy antes de escribir una línea de código.",
    deliverables: [
      "Entrevistas con dirección y recepción",
      "Mapa de procesos actual y deseado",
      "Identidad digital y sistema de diseño",
      "Arquitectura de datos y plan de migración",
    ],
    outcome: "Alcance validado y prioridades firmadas.",
    kanuRole: "2 a 3 sesiones de trabajo y acceso a la información actual.",
  },
  {
    month: 2,
    title: "Motor de reservaciones y pagos",
    summary: "El corazón del sistema: cupos, paquetes, créditos y cobros.",
    deliverables: [
      "Programas, horarios y cupos configurables",
      "Paquetes, créditos y vigencias",
      "Pasarela de pagos en modo prueba",
      "Reglas de cancelación y reposición",
    ],
    outcome: "Reservaciones internas funcionando con datos reales.",
    kanuRole: "Validar reglas de negocio y precios.",
  },
  {
    month: 3,
    title: "Lanzamiento del portal y página web",
    summary: "Las familias empiezan a reservar y pagar por su cuenta.",
    deliverables: [
      "Nueva página web con reservación de clase muestra",
      "Portal de padres mobile-first",
      "Migración de familias activas",
      "Acompañamiento en la primera semana",
    ],
    outcome: "Familias reservando en línea.",
    kanuRole: "Comunicar el cambio a las familias.",
  },
  {
    month: 4,
    title: "CRM",
    summary: "Ningún prospecto de Instagram o WhatsApp se queda sin seguimiento.",
    deliverables: [
      "Embudo de prospectos por etapas",
      "Registro de clases muestra y conversión",
      "Origen de cada familia",
      "Tareas de seguimiento",
    ],
    outcome: "Visibilidad de cuántas clases muestra se convierten.",
    kanuRole: "Definir el proceso comercial ideal.",
  },
  {
    month: 5,
    title: "Automatizaciones",
    summary: "Mensajes que hoy se envían a mano, ahora a tiempo y sin olvidos.",
    deliverables: [
      "Confirmaciones y recordatorios",
      "Avisos de renovación de paquetes",
      "Listas de espera automáticas",
      "Recuperación de familias inactivas",
    ],
    outcome: "Menos tiempo de recepción en tareas repetitivas.",
    kanuRole: "Aprobar tono y contenido de cada mensaje.",
  },
  {
    month: 6,
    title: "Inteligencia de negocio y optimización",
    summary: "Decidir con datos: ocupación, retención e ingresos por programa.",
    deliverables: [
      "Tablero ejecutivo",
      "Reporte semanal automático",
      "Ajustes según uso real",
      "Plan de evolución para el siguiente semestre",
    ],
    outcome: "Indicadores confiables para planear el crecimiento.",
    kanuRole: "Revisión de resultados y siguientes prioridades.",
  },
];
