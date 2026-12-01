/**
 * Datos ficticios de la demostración, generados en relación con la fecha actual
 * para que la agenda y los indicadores siempre luzcan vigentes.
 */
import { defaultCatalog, SPACES, STAFF, STUDIO_HOURS } from "@/config/studio";
import { addDays, combine, toISODate, toLocalDateTime } from "@/lib/dates";
import { buildGallery, createBooking, findAssignment, getPackage, isOpen, payBalance, quote, setProjectStage } from "./engine";
import type { Automation, Client, DemoState, Expense, Lead, ProjectStage } from "./types";

export const DATA_VERSION = 3;
export const DEMO_CLIENT_ID = "cl-valeria";

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CLIENTS: Omit<Client, "createdAt">[] = [
  { id: DEMO_CLIENT_ID, name: "Valeria Ortiz", email: "valeria@ejemplo.com", phone: "+52 55 0000 0101", source: "Instagram", preferences: "Luz natural, tonos neutros. Prefiere sesiones por la mañana.", notes: "Clienta recurrente. Interesada en álbum de lino.", tags: ["Recurrente", "VIP"] },
  { id: "cl-02", name: "Daniela Ruiz", email: "daniela@ejemplo.com", phone: "+52 55 0000 0102", source: "Recomendación", preferences: "Retrato editorial en blanco y negro.", notes: "", tags: ["Marca personal"] },
  { id: "cl-03", name: "Mariana y Tomás", email: "mariana.tomas@ejemplo.com", phone: "+52 55 0000 0103", source: "Instagram", preferences: "Exterior a la hora dorada.", notes: "Boda civil el próximo año.", tags: ["Pareja"] },
  { id: "cl-04", name: "Familia Herrera", email: "herrera@ejemplo.com", phone: "+52 55 0000 0104", source: "Sitio web", preferences: "Incluir a su perro.", notes: "", tags: ["Familia"] },
  { id: "cl-05", name: "Sofía Medina", email: "sofia@ejemplo.com", phone: "+52 55 0000 0105", source: "Instagram", preferences: "Maternidad, semana 30.", notes: "Talla M para vestido.", tags: ["Maternidad"] },
  { id: "cl-06", name: "Ana Lucía Vega", email: "analucia@ejemplo.com", phone: "+52 55 0000 0106", source: "Google", preferences: "Fotos para sitio web de su despacho.", notes: "", tags: ["Marca personal"] },
  { id: "cl-07", name: "Regina Salas", email: "regina@ejemplo.com", phone: "+52 55 0000 0107", source: "Recomendación", preferences: "", notes: "", tags: [] },
  { id: "cl-08", name: "Familia Campos", email: "campos@ejemplo.com", phone: "+52 55 0000 0108", source: "Evento", preferences: "Sesión anual de familia.", notes: "Recontactar en noviembre.", tags: ["Familia", "Recurrente"] },
  { id: "cl-09", name: "Lorena Paz", email: "lorena@ejemplo.com", phone: "+52 55 0000 0109", source: "Instagram", preferences: "", notes: "", tags: [] },
  { id: "cl-10", name: "Emilia y Bruno", email: "emilia.bruno@ejemplo.com", phone: "+52 55 0000 0110", source: "Sitio web", preferences: "Ceremonia íntima en jardín.", notes: "", tags: ["Boda"] },
  { id: "cl-11", name: "Carolina Núñez", email: "carolina@ejemplo.com", phone: "+52 55 0000 0111", source: "Instagram", preferences: "Contenido trimestral para su marca.", notes: "", tags: ["Marca personal", "Recurrente"] },
  { id: "cl-12", name: "Paula Ibarra", email: "paula@ejemplo.com", phone: "+52 55 0000 0112", source: "Google", preferences: "", notes: "", tags: [] },
  { id: "cl-13", name: "Familia Ríos", email: "rios@ejemplo.com", phone: "+52 55 0000 0113", source: "Recomendación", preferences: "Dos niños pequeños; mañana temprano.", notes: "", tags: ["Familia"] },
  { id: "cl-14", name: "Julia Cortés", email: "julia@ejemplo.com", phone: "+52 55 0000 0114", source: "Instagram", preferences: "", notes: "", tags: [] },
];

const NEW_CLIENTS: Omit<Client, "createdAt">[] = [
  { id: "cl-15", name: "Lucía Benítez", email: "lucia@ejemplo.com", phone: "+52 55 0000 0115", source: "Instagram", preferences: "Maternidad editorial en estudio.", notes: "", tags: ["Nuevo"] },
  { id: "cl-16", name: "Mónica Treviño", email: "monica@ejemplo.com", phone: "+52 55 0000 0116", source: "Sitio web", preferences: "Retratos para su consultorio.", notes: "", tags: ["Nuevo", "Marca personal"] },
];

const AUTOMATIONS: Automation[] = [
  {
    id: "au-lead",
    name: "Seguimiento de prospectos",
    trigger: "Nuevo prospecto sin reservación",
    category: "comercial",
    active: true,
    steps: [
      { delay: "Inmediato", channel: "email", message: "Gracias por escribirnos. Aquí tienes nuestros paquetes y la liga para ver disponibilidad." },
      { delay: "+2 días", channel: "whatsapp", message: "¿Pudiste revisar los paquetes? Con gusto te ayudamos a elegir." },
      { delay: "+7 días", channel: "email", message: "Últimos horarios disponibles del mes. Tu fecha aún puede apartarse con anticipo." },
    ],
  },
  {
    id: "au-reminder",
    name: "Recordatorios de sesión",
    trigger: "Reservación confirmada",
    category: "sesiones",
    active: true,
    steps: [
      { delay: "−7 días", channel: "email", message: "Tu sesión se acerca: guía de vestuario e instrucciones de preparación." },
      { delay: "−48 horas", channel: "whatsapp", message: "Te esperamos. Recuerda liquidar tu saldo y compartir referencias en el portal." },
      { delay: "−3 horas", channel: "whatsapp", message: "Ubicación del estudio y estacionamiento." },
    ],
  },
  {
    id: "au-gallery",
    name: "Aviso de galería",
    trigger: "Galería publicada",
    category: "galerias",
    active: true,
    steps: [
      { delay: "Inmediato", channel: "email", message: "Tu galería privada está lista. Elige tus favoritas y confirma tu selección." },
      { delay: "+5 días", channel: "whatsapp", message: "¿Ya elegiste tus fotografías? Tu galería vence en 25 días." },
      { delay: "−3 días al vencer", channel: "email", message: "Tu galería vence pronto. Confirma tu selección o solicita una extensión." },
    ],
  },
  {
    id: "au-delivery",
    name: "Entrega y reseña",
    trigger: "Entrega final",
    category: "galerias",
    active: true,
    steps: [
      { delay: "Inmediato", channel: "email", message: "Tus fotografías finales están listas para descargar." },
      { delay: "+10 días", channel: "email", message: "¿Nos regalas una reseña? Además, 10% en álbumes durante este mes." },
    ],
  },
  {
    id: "au-season",
    name: "Campaña de temporada: retratos de fin de año",
    trigger: "Clientes con sesión en los últimos 18 meses",
    category: "temporada",
    active: false,
    steps: [
      { delay: "1 de noviembre", channel: "email", message: "Abrimos agenda de mini sesiones de fin de año. Cupo limitado." },
      { delay: "+5 días", channel: "whatsapp", message: "Quedan pocos horarios para mini sesiones de diciembre." },
    ],
  },
  {
    id: "au-anniversary",
    name: "Aniversario de sesión",
    trigger: "Un año desde la última sesión",
    category: "temporada",
    active: true,
    steps: [{ delay: "Aniversario", channel: "email", message: "Hace un año creamos estas imágenes. ¿Repetimos? Beneficio exclusivo para clientes." }],
  },
];

/** Busca un horario abierto y libre cerca de la fecha deseada. */
function placeAt(state: DemoState, day: Date, packageId: string, rand: () => number, prefer?: string[]) {
  const pkg = getPackage(state, packageId)!;
  const q = quote(state, packageId, []);
  for (let shift = 0; shift < 10; shift++) {
    const d = addDays(day, shift);
    const date = toISODate(d);
    const hours = STUDIO_HOURS[d.getDay()];
    if (!hours) continue;
    const times = prefer ?? ["09:00", "10:00", "11:30", "13:00", "16:00", "17:00", "12:00", "15:00"].sort(() => rand() - 0.5);
    for (const t of times) {
      if (!isOpen(date, t, q.durationMin)) continue;
      if (findAssignment(state, combine(date, t), q.durationMin, pkg.serviceId)) return combine(date, t);
    }
  }
  return null;
}

const at = (d: Date, h = 10) => {
  const x = new Date(d);
  x.setHours(h, 0, 0, 0);
  return x;
};

export function createSeed(now = new Date()): DemoState {
  const rand = rng(20260);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let s: DemoState = {
    version: DATA_VERSION,
    seededAt: now.toISOString(),
    catalog: defaultCatalog(),
    staff: STAFF,
    spaces: SPACES,
    clients: CLIENTS.map((c, i) => ({ ...c, createdAt: toLocalDateTime(addDays(today, -200 + i * 11)) })),
    leads: [],
    bookings: [],
    payments: [],
    expenses: [],
    projects: [],
    galleries: [],
    orders: [],
    notifications: [],
    automations: AUTOMATIONS,
    portalClientId: null,
  };

  const pkgIds = s.catalog.packages.map((p) => p.id);
  const weighted = ["pk-ret-2", "pk-ret-2", "pk-ret-1", "pk-par-1", "pk-par-1", "pk-fam-1", "pk-fam-2", "pk-mat-2", "pk-mat-1", "pk-mar-1", "pk-ret-3", "pk-par-2", "pk-mar-2"].filter((p) => pkgIds.includes(p));
  const otherClients = s.clients.filter((c) => c.id !== DEMO_CLIENT_ID).map((c) => c.id);

  const book = (start: string, clientId: string, packageId: string, plan: "deposit" | "full" = "deposit", addOnIds: string[] = []) => {
    const created = addDays(new Date(start.slice(0, 10) + "T10:00:00"), -Math.round(12 + rand() * 25));
    const r = createBooking(s, { clientId, packageId, addOnIds, start, plan, card: "manual", source: "seed", registerPayment: true }, at(created));
    if (!r.result.ok) return null;
    s = r.state;
    return r.result.data;
  };

  /* Historial: seis meses de sesiones realizadas. */
  for (let daysAgo = 182; daysAgo >= 3; daysAgo -= 2 + Math.floor(rand() * 2)) {
    const day = addDays(today, -daysAgo);
    const pk = weighted[Math.floor(rand() * weighted.length)]!;
    const client = otherClients[Math.floor(rand() * otherClients.length)]!;
    const start = placeAt(s, day, pk, rand);
    if (!start || new Date(start) >= today) continue;
    const res = book(start, client, pk, rand() < 0.25 ? "full" : "deposit", rand() < 0.2 ? ["ad-mua"] : []);
    if (!res) continue;
    const sessionDay = at(addDays(new Date(start.slice(0, 10) + "T00:00:00"), 0), 9);
    s = payBalance(s, res.booking.id, "manual", sessionDay).state;
    const age = daysAgo;
    const stage: ProjectStage = age > 30 ? "delivered" : age > 22 ? "selection" : age > 14 ? "published" : age > 8 ? "editing" : age > 5 ? "culling" : "shot";
    // Las galerías se generan solo para proyectos recientes (para no inflar el almacenamiento).
    if (stage === "delivered") {
      s = { ...s, projects: s.projects.map((p) => (p.id === res.project.id ? { ...p, stage: "delivered" } : p)), bookings: s.bookings.map((b) => (b.id === res.booking.id ? { ...b, status: "completed" } : b)) };
    } else {
      s = setProjectStage(s, res.project.id, stage, addDays(sessionDay, Math.min(age - 1, 12))).state;
      if (stage === "selection") {
        s = {
          ...s,
          galleries: s.galleries.map((g) =>
            g.projectId === res.project.id ? { ...g, selected: g.photos.slice(0, res.project.contractedPhotos).map((p) => p.id), status: "confirmed", confirmedAt: toLocalDateTime(addDays(sessionDay, 18)) } : g,
          ),
        };
      }
    }
    // Ventas adicionales en algunos proyectos.
    if (rand() < 0.38) {
      const extraQty = 3 + Math.floor(rand() * 8);
      const amount = extraQty * s.catalog.settings.extraPhotoPrice;
      const when = toLocalDateTime(at(addDays(sessionDay, Math.min(age - 1, 16)), 18));
      s.payments.unshift({ id: `pay-x-${res.booking.id}`, clientId: client, projectId: res.project.id, kind: "extras", amount, status: "paid", method: "Tarjeta de prueba •••• 4242", at: when, note: `${extraQty} fotografías adicionales · ${res.project.title}` });
      s = { ...s, projects: s.projects.map((p) => (p.id === res.project.id ? { ...p, extraPhotos: extraQty } : p)) };
    }
    if (rand() < 0.14) {
      const when = toLocalDateTime(at(addDays(sessionDay, Math.min(age - 1, 20)), 19));
      s.payments.unshift({ id: `pay-p-${res.booking.id}`, clientId: client, projectId: res.project.id, kind: "products", amount: 4800, status: "paid", method: "Tarjeta de prueba •••• 4242", at: when, note: `Álbum de lino · ${res.project.title}` });
    }
  }

  /* Clienta demo del portal. */
  const v1 = placeAt(s, addDays(today, -118), "pk-fam-1", rand, ["10:00", "11:30"]);
  if (v1) {
    const r = book(v1, DEMO_CLIENT_ID, "pk-fam-1");
    if (r) {
      const d = at(new Date(v1.slice(0, 10) + "T00:00:00"), 9);
      s = payBalance(s, r.booking.id, "manual", d).state;
      s = setProjectStage(s, r.project.id, "published", addDays(d, 10)).state;
      const g = s.galleries.find((x) => x.projectId === r.project.id)!;
      const sel = g.photos.slice(0, r.project.contractedPhotos).map((p) => p.id);
      s = { ...s, galleries: s.galleries.map((x) => (x.id === g.id ? { ...x, selected: sel, favorites: sel.slice(0, 6), status: "confirmed", confirmedAt: toLocalDateTime(addDays(d, 14)) } : x)) };
      s = setProjectStage(s, r.project.id, "delivered", addDays(d, 24)).state;
      s.orders.unshift({ id: "or-seed-1", galleryId: g.id, clientId: DEMO_CLIENT_ID, lines: [{ productId: "pr-box", qty: 1, unitPrice: 2400 }], total: 2400, at: toLocalDateTime(addDays(d, 26)), status: "shipped" });
      s.payments.unshift({ id: "pay-or-seed-1", clientId: DEMO_CLIENT_ID, galleryId: g.id, kind: "products", amount: 2400, status: "paid", method: "Tarjeta de prueba •••• 4242", at: toLocalDateTime(addDays(d, 26)), note: "Caja de 15 impresiones" });
    }
  }
  const v2 = placeAt(s, addDays(today, -9), "pk-ret-2", rand, ["10:00", "11:30", "13:00"]);
  if (v2) {
    const r = book(v2, DEMO_CLIENT_ID, "pk-ret-2", "deposit", ["ad-mua"]);
    if (r) {
      const d = at(new Date(v2.slice(0, 10) + "T00:00:00"), 9);
      s = payBalance(s, r.booking.id, "manual", d).state;
      s = setProjectStage(s, r.project.id, "published", addDays(d, 6)).state;
      const g = s.galleries.find((x) => x.projectId === r.project.id)!;
      const gallery = buildGallery(s, r.project, addDays(d, 6), { count: 40, seed: 4 });
      s = {
        ...s,
        galleries: s.galleries.map((x) =>
          x.id === g.id ? { ...gallery, id: g.id, favorites: [gallery.photos[2]!.id, gallery.photos[5]!.id, gallery.photos[9]!.id, gallery.photos[14]!.id, gallery.photos[21]!.id, gallery.photos[30]!.id], selected: [] } : x,
        ),
      };
    }
  }
  const v3 = placeAt(s, addDays(today, 19), "pk-par-1", rand, ["17:00", "16:00", "11:30"]);
  if (v3) {
    const r = book(v3, DEMO_CLIENT_ID, "pk-par-1");
    if (r) s = { ...s, bookings: s.bookings.map((b) => (b.id === r.booking.id ? { ...b, contractSignedAt: b.createdAt } : b)) };
  }

  /* Próximas sesiones. */
  for (let i = 0; i < 14; i++) {
    const day = addDays(today, 1 + Math.floor(rand() * 26));
    const pk = weighted[Math.floor(rand() * weighted.length)]!;
    const start = placeAt(s, day, pk, rand);
    if (!start) continue;
    const res = book(start, otherClients[(i * 5) % otherClients.length]!, pk, rand() < 0.2 ? "full" : "deposit", rand() < 0.3 ? ["ad-mua"] : []);
    if (res && rand() < 0.6) s = { ...s, bookings: s.bookings.map((b) => (b.id === res.booking.id ? { ...b, contractSignedAt: b.createdAt } : b)) };
  }
  // Una boda íntima confirmada.
  const wedding = placeAt(s, addDays(today, 24), "pk-bod-1", rand, ["13:00", "12:00"]);
  if (wedding) book(wedding, "cl-10", "pk-bod-1");
  // Clientes nuevos de este mes.
  s = { ...s, clients: [...s.clients, ...NEW_CLIENTS.map((c, i) => ({ ...c, createdAt: toLocalDateTime(at(addDays(today, -(3 + i * 5)), 12)) }))] };
  NEW_CLIENTS.forEach((c, i) => {
    const pk = i === 0 ? "pk-mat-2" : "pk-mar-1";
    const start = placeAt(s, addDays(today, 6 + i * 5), pk, rand);
    if (!start) return;
    const r = createBooking(s, { clientId: c.id, packageId: pk, addOnIds: [], start, plan: "deposit", card: "manual", source: "seed", registerPayment: true }, at(addDays(today, -(2 + i * 4)), 13));
    if (r.result.ok) s = r.state;
  });

  /* Contratos de sesiones pasadas: firmados. */
  s = { ...s, bookings: s.bookings.map((b) => (new Date(b.start) < today ? { ...b, contractSignedAt: b.contractSignedAt ?? b.createdAt } : b)) };

  /* Gastos. */
  const expenses: Expense[] = [];
  for (let m = 5; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 3);
    const ds = (day: number) => toLocalDateTime(at(new Date(d.getFullYear(), d.getMonth(), day), 12));
    expenses.push(
      { id: `ex-r-${m}`, at: ds(2), category: "Renta", description: "Renta del estudio", amount: 18000 },
      { id: `ex-s-${m}`, at: ds(4), category: "Software", description: "Suscripciones de edición y almacenamiento", amount: 2400 },
      { id: `ex-a-${m}`, at: ds(15), category: "Asistentes", description: "Asistencia y maquillaje externo", amount: 6500 + Math.round(rand() * 3000) },
      { id: `ex-p-${m}`, at: ds(20), category: "Producción", description: "Utilería y escenografía", amount: 1800 + Math.round(rand() * 2200) },
      { id: `ex-i-${m}`, at: ds(22), category: "Impresión", description: "Laboratorio fine art", amount: 1500 + Math.round(rand() * 2500) },
      { id: `ex-m-${m}`, at: ds(10), category: "Marketing", description: "Pauta en redes", amount: 3000 },
    );
  }
  s = { ...s, expenses: expenses.filter((e) => new Date(e.at) <= now) };

  /* Prospectos adicionales. */
  const L = (id: string, name: string, serviceId: string, stage: Lead["stage"], value: number, source: Lead["source"], daysAgo: number, note: string): Lead => ({
    id,
    name,
    serviceId,
    stage,
    value,
    source,
    createdAt: toLocalDateTime(at(addDays(today, -daysAgo), 11)),
    updatedAt: toLocalDateTime(at(addDays(today, -Math.max(0, daysAgo - 2)), 16)),
    note,
  });
  const extraLeads: Lead[] = [
    L("ld-a", "Fernanda López", "sv-retrato", "new", 6500, "Instagram", 1, "Preguntó por disponibilidad en diciembre."),
    L("ld-b", "Camila y Diego", "sv-pareja", "new", 5200, "Instagram", 2, "Sesión de compromiso."),
    L("ld-c", "Isabel Torres", "sv-marca", "new", 8500, "Google", 0, "Necesita fotos para lanzamiento de su estudio de diseño."),
    L("ld-d", "Familia Navarro", "sv-familia", "contacted", 7200, "Recomendación", 5, "Enviado catálogo por correo."),
    L("ld-e", "Renata Gil", "sv-maternidad", "contacted", 6900, "Instagram", 4, "Semana 26; quiere agendar en 4 semanas."),
    L("ld-f", "Despacho Arteaga", "sv-marca", "quoted", 14500, "Sitio web", 9, "Cotización de contenido trimestral para 3 socias."),
    L("ld-g", "Andrea y Luis", "sv-boda", "quoted", 18000, "Recomendación", 12, "Boda civil en marzo; esperando confirmación de fecha."),
    L("ld-h", "Natalia Mora", "sv-retrato", "quoted", 9800, "Instagram", 7, "Portafolio para agencia de modelos."),
    L("ld-i", "Marcela Ponce", "sv-familia", "lost", 4800, "Google", 30, "Eligió otra fecha fuera de agenda."),
    L("ld-j", "Ximena Duarte", "sv-retrato", "lost", 3900, "Instagram", 22, "Sin respuesta después de 3 seguimientos."),
  ];
  s = { ...s, leads: [...extraLeads, ...s.leads] };

  /* Bitácora curada: se descartan los mensajes internos del armado de la semilla. */
  const n = (h: number, channel: "email" | "whatsapp" | "sistema", audience: "cliente" | "estudio", title: string, body: string, flow?: string) => ({
    id: `nt-seed-${h}-${title.length}`,
    at: toLocalDateTime(new Date(now.getTime() - h * 36e5)),
    channel,
    audience,
    title,
    body,
    flow,
  });
  s = {
    ...s,
    notifications: [
      n(1, "sistema", "estudio", "Nuevo prospecto", "Isabel Torres · Marca personal (desde Google).", "Seguimiento comercial"),
      n(3, "email", "cliente", "Recordatorio de sesión", "Guía de vestuario enviada a 3 clientes con sesión la próxima semana.", "Recordatorios de sesión"),
      n(20, "whatsapp", "cliente", "¿Ya elegiste tus fotografías?", "Recordatorio de selección a Valeria Ortiz.", "Aviso de galería"),
      n(26, "email", "cliente", "Seguimiento de cotización", "Segundo seguimiento a Despacho Arteaga.", "Seguimiento comercial"),
      n(50, "email", "cliente", "Entrega final", "Archivos finales entregados a 2 clientes.", "Entrega y reseña"),
    ],
  };

  return s;
}

/** Comprueba si los datos guardados deben regenerarse. */
export function isStale(state: DemoState, now = new Date()): boolean {
  const age = (now.getTime() - new Date(state.seededAt).getTime()) / 864e5;
  return state.version !== DATA_VERSION || age > 21;
}
