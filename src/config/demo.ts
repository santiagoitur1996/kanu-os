/**
 * Catálogo ilustrativo de la demostración.
 * Programas, precios y reglas son ficticios y deben validarse con Kanu.
 */
import type { Instructor, PackagePlan, Program } from "@/lib/demo/types";

export const policies = {
  /** Horas mínimas de anticipación para cancelar con devolución. */
  cancelWindowHours: 12,
  singleClassPrice: 350,
  trialClassPrice: 200,
  /** Días antes del vencimiento en que se considera "por vencer". */
  expiringSoonDays: 7,
} as const;

export const programs: Program[] = [
  {
    id: "p-sensorial",
    name: "Exploración sensorial",
    minMonths: 3,
    maxMonths: 12,
    durationMin: 45,
    capacity: 6,
    tone: "sage",
    summary: "Texturas, sonidos y luz para despertar la curiosidad de los más pequeños.",
    focus: ["Integración sensorial", "Vínculo afectivo", "Control postural"],
  },
  {
    id: "p-movimiento",
    name: "Movimiento y juego",
    minMonths: 10,
    maxMonths: 24,
    durationMin: 50,
    capacity: 8,
    tone: "clay",
    summary: "Circuitos de gateo, equilibrio y primeros pasos con acompañamiento.",
    focus: ["Motricidad gruesa", "Equilibrio", "Confianza"],
  },
  {
    id: "p-musica",
    name: "Música y desarrollo",
    minMonths: 6,
    maxMonths: 36,
    durationMin: 45,
    capacity: 8,
    tone: "sand",
    summary: "Ritmo, canto e instrumentos para el lenguaje y la atención.",
    focus: ["Lenguaje", "Ritmo", "Atención compartida"],
  },
  {
    id: "p-exploradores",
    name: "Pequeños exploradores",
    minMonths: 24,
    maxMonths: 42,
    durationMin: 60,
    capacity: 8,
    tone: "forest",
    summary: "Juego simbólico, arte y retos de autonomía en grupo.",
    focus: ["Autonomía", "Socialización", "Motricidad fina"],
  },
  {
    id: "p-preescolar",
    name: "Camino al preescolar",
    minMonths: 36,
    maxMonths: 60,
    durationMin: 60,
    capacity: 10,
    tone: "sage",
    summary: "Rutinas, lenguaje y habilidades sociales para la transición escolar.",
    focus: ["Rutinas", "Pre-escritura", "Habilidades sociales"],
  },
];

export const instructors: Instructor[] = [
  { id: "i-andrea", name: "Andrea Solís", specialty: "Estimulación temprana" },
  { id: "i-lucia", name: "Lucía Herrera", specialty: "Psicomotricidad" },
  { id: "i-paula", name: "Paula Ibarra", specialty: "Educación musical" },
  { id: "i-renata", name: "Renata Campos", specialty: "Desarrollo infantil" },
];

export const rooms = ["Sala Bosque", "Sala Arena", "Sala Sol"] as const;

export const plans: PackagePlan[] = [
  {
    id: "plan-4",
    name: "Paquete 4 clases",
    credits: 4,
    price: 1_280,
    validityDays: 30,
    description: "Una clase por semana durante un mes.",
  },
  {
    id: "plan-8",
    name: "Paquete 8 clases",
    credits: 8,
    price: 2_320,
    validityDays: 45,
    description: "Dos clases por semana. El más elegido.",
    featured: true,
  },
  {
    id: "plan-12",
    name: "Paquete 12 clases",
    credits: 12,
    price: 3_240,
    validityDays: 60,
    description: "Para familias que combinan programas.",
  },
];

/**
 * Plantilla semanal. weekday: 1 = lunes … 6 = sábado.
 * Se usa para generar el calendario de forma continua.
 */
export const weeklyTemplate: {
  slot: string;
  weekdays: number[];
  time: string;
  programId: string;
  instructorId: string;
  room: (typeof rooms)[number];
}[] = [
  { slot: "a", weekdays: [1, 3, 5], time: "09:30", programId: "p-sensorial", instructorId: "i-andrea", room: "Sala Bosque" },
  { slot: "b", weekdays: [1, 3, 5], time: "10:30", programId: "p-movimiento", instructorId: "i-lucia", room: "Sala Arena" },
  { slot: "c", weekdays: [1, 3, 5], time: "11:30", programId: "p-musica", instructorId: "i-paula", room: "Sala Sol" },
  { slot: "d", weekdays: [1, 3], time: "16:30", programId: "p-exploradores", instructorId: "i-renata", room: "Sala Arena" },
  { slot: "e", weekdays: [2, 4], time: "09:30", programId: "p-movimiento", instructorId: "i-lucia", room: "Sala Arena" },
  { slot: "f", weekdays: [2, 4], time: "10:30", programId: "p-sensorial", instructorId: "i-andrea", room: "Sala Bosque" },
  { slot: "g", weekdays: [2, 4], time: "11:30", programId: "p-exploradores", instructorId: "i-renata", room: "Sala Sol" },
  { slot: "h", weekdays: [2, 4], time: "17:00", programId: "p-preescolar", instructorId: "i-renata", room: "Sala Sol" },
  { slot: "i", weekdays: [5], time: "17:00", programId: "p-musica", instructorId: "i-paula", room: "Sala Sol" },
  { slot: "j", weekdays: [6], time: "09:30", programId: "p-movimiento", instructorId: "i-lucia", room: "Sala Arena" },
  { slot: "k", weekdays: [6], time: "10:30", programId: "p-musica", instructorId: "i-paula", room: "Sala Sol" },
  { slot: "l", weekdays: [6], time: "11:30", programId: "p-sensorial", instructorId: "i-andrea", room: "Sala Bosque" },
];

export const demoAccount = {
  email: "mariana@familia.demo",
  label: "Familia demo",
};

export const DEMO_DISCLAIMER =
  "Prototipo conceptual. Datos, precios, programas y métricas ficticios. No procesa pagos reales ni envía comunicaciones.";
