import { instructors, plans, programs, weeklyTemplate } from "@/config/demo";
import { addDays, ageInMonths, sessionStart, startOfDay, toISODate } from "@/lib/dates";
import type {
  AppNotification,
  Booking,
  Child,
  ClassSession,
  DemoState,
  Family,
  FamilyPackage,
  Lead,
  LeadChannel,
  LeadStage,
  OutboxMessage,
  Payment,
  WaitlistEntry,
} from "./types";

export const DATA_VERSION = 4;

/** Generador pseudoaleatorio determinista para que la demo sea reproducible. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PARENTS = [
  "Daniela Fuentes", "Sofía Treviño", "Andrés Medina", "Valeria Cortés", "Ximena Robles",
  "Carlos Navarro", "Fernanda Lozano", "Regina Salazar", "Paola Villarreal", "Jimena Aguirre",
  "Rodrigo Esquivel", "Natalia Garza", "Camila Rentería", "Alejandra Pineda", "Diego Montoya",
  "Mónica Bárcenas", "Lorena Castaño", "Ana Sofía Prieto", "Gabriela Ochoa", "Luis Ferrer",
  "Renata Olvera", "Isabel Zamudio", "Mariel Quintana", "Tomás Arriaga", "Carolina Vela",
  "Elena Sandoval", "Pamela Iturbe", "Verónica Lara", "Andrea Tapia", "Héctor Cisneros",
  "Lucía Benavides", "Claudia Rangel", "Julia Mendoza", "Patricio Valdés", "Bárbara Ugalde",
  "Montserrat Rivas", "Adriana Nava", "Mauricio Peña", "Karla Domínguez", "Tamara Félix",
  "Brenda Arce", "Ivonne Galindo", "Santiago Rueda", "Marisol Ponce", "Silvia Orozco",
  "Jorge Saldaña", "Lourdes Becerra", "Mariela Téllez", "Alicia Varela", "Gerardo Mena",
  "Sandra Quiroz", "Cecilia Bautista", "Ernesto Lugo", "Rebeca Solano", "Itziar Bernal",
  "Laura Cobos", "Ofelia Rosales", "Raúl Cantú", "Diana Escobedo", "Viviana Luján",
];

const KIDS = [
  "Leo", "Valentina", "Santiago", "Regina", "Matías", "Camila", "Emiliano", "Renata", "Sebastián",
  "Victoria", "Diego", "Ximena", "Julián", "Isabella", "Nicolás", "Lucía", "Gael", "Romina",
  "Tomás", "Paula", "Iker", "Natalia", "Bruno", "Elena", "Andrés", "Sofía", "Lorenzo", "Mía",
  "Joaquín", "Inés", "Rafael", "Olivia", "Martín", "Amelia", "Íñigo", "Aitana", "Pablo", "Jimena",
  "Hugo", "Luciana", "Daniel", "Abril", "Fernando", "Alma", "Ángel", "Frida", "Adrián", "Carmen",
  "Rodrigo", "Julieta", "Patricio", "Maite", "Esteban", "Ana", "Mateo", "Clara", "Simón", "Lía",
];

export function slotSessions(from: Date, to: Date): ClassSession[] {
  const out: ClassSession[] = [];
  for (let d = startOfDay(from); d <= to; d = addDays(d, 1)) {
    const weekday = d.getDay();
    const iso = toISODate(d);
    for (const t of weeklyTemplate) {
      if (!t.weekdays.includes(weekday)) continue;
      const program = programs.find((p) => p.id === t.programId)!;
      out.push({
        id: `s-${iso}-${t.slot}`,
        programId: t.programId,
        instructorId: t.instructorId,
        date: iso,
        time: t.time,
        durationMin: program.durationMin,
        capacity: program.capacity,
        room: t.room,
      });
    }
  }
  return out;
}

export const SCHEDULE_PAST_DAYS = 28;
export const SCHEDULE_FUTURE_DAYS = 28;

export function createSeed(now = new Date()): DemoState {
  const rnd = mulberry32(20261130);
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rnd() * arr.length)]!;
  const between = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const daysAgo = (n: number, hour = 10) => {
    const d = addDays(startOfDay(now), -n);
    d.setHours(hour, between(0, 59));
    return d.toISOString();
  };

  const sessions = slotSessions(addDays(now, -SCHEDULE_PAST_DAYS), addDays(now, SCHEDULE_FUTURE_DAYS));
  const families: Family[] = [];
  const children: Child[] = [];
  const familyPackages: FamilyPackage[] = [];
  const payments: Payment[] = [];
  const bookings: Booking[] = [];

  // --- Familia demo (portal de padres) -------------------------------------
  const demoFamilyId = "f-demo";
  families.push({
    id: demoFamilyId,
    tutorName: "Mariana Ortega",
    relationship: "Mamá",
    email: "mariana@familia.demo",
    phone: "55 0000 0101",
    createdAt: daysAgo(150),
  });
  children.push(
    {
      id: "c-emma",
      familyId: demoFamilyId,
      name: "Emma",
      birthDate: toISODate(addDays(now, -9 * 30 - 12)),
      notes: "Le encantan las texturas suaves.",
      createdAt: daysAgo(150),
    },
    {
      id: "c-mateo",
      familyId: demoFamilyId,
      name: "Mateo",
      birthDate: toISODate(addDays(now, -26 * 30 - 4)),
      createdAt: daysAgo(150),
    },
  );

  // --- Familias ficticias --------------------------------------------------
  let kidIndex = 0;
  PARENTS.forEach((name, i) => {
    const id = `f-${String(i + 1).padStart(2, "0")}`;
    const createdDays = i < 6 ? between(3, 28) : between(90, 400);
    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/\s+/g, ".");
    families.push({
      id,
      tutorName: name,
      relationship: ["Andrés", "Carlos", "Rodrigo", "Diego", "Luis", "Tomás", "Héctor", "Patricio", "Mauricio", "Santiago", "Jorge", "Gerardo", "Ernesto", "Raúl"].some(
        (n) => name.startsWith(n),
      )
        ? "Papá"
        : "Mamá",
      email: `${slug}@correo.demo`,
      phone: `55 0000 ${String(1100 + i * 7).padStart(4, "0")}`,
      createdAt: daysAgo(createdDays),
    });
    const kids = rnd() < 0.22 ? 2 : 1;
    for (let k = 0; k < kids; k++) {
      const ageMonths = between(4, 54);
      children.push({
        id: `c-${String(kidIndex + 1).padStart(2, "0")}`,
        familyId: id,
        name: KIDS[kidIndex % KIDS.length]!,
        birthDate: toISODate(addDays(now, -ageMonths * 30.4 - between(0, 25))),
        createdAt: daysAgo(createdDays),
      });
      kidIndex++;
    }
  });

  // --- Historial de paquetes y pagos ---------------------------------------
  const planWeights = ["plan-8", "plan-8", "plan-8", "plan-4", "plan-12", "plan-12"];
  for (const fam of families) {
    const inactive = fam.id !== demoFamilyId && rnd() < 0.12;
    const created = new Date(fam.createdAt);
    let cursor = new Date(created);
    let n = 0;
    const stopAt = inactive ? addDays(now, -between(40, 70)) : now;
    while (cursor <= stopAt) {
      const planId = pick(planWeights);
      const plan = plans.find((p) => p.id === planId)!;
      const pkgId = `fp-${fam.id}-${n}`;
      const payId = `pay-${fam.id}-${n}`;
      const expires = addDays(cursor, plan.validityDays);
      const method = rnd() < 0.72 ? "card" : rnd() < 0.7 ? "transfer" : "cash";
      payments.push({
        id: payId,
        familyId: fam.id,
        amount: plan.price,
        concept: plan.name,
        kind: "package",
        method,
        status: "paid",
        createdAt: cursor.toISOString(),
        last4: method === "card" ? String(between(1000, 9999)) : undefined,
        reconciled: (now.getTime() - cursor.getTime()) / 864e5 > 6 || rnd() < 0.4,
        familyPackageId: pkgId,
        planId: plan.id,
      });
      familyPackages.push({
        id: pkgId,
        familyId: fam.id,
        planId: plan.id,
        credits: plan.credits,
        used: 0,
        purchasedAt: cursor.toISOString(),
        expiresAt: expires.toISOString(),
        paymentId: payId,
      });
      n++;
      cursor = addDays(cursor, Math.round(plan.validityDays * (0.55 + rnd() * 0.3)));
    }
  }

  // Ajustes de la familia demo: un paquete vencido con créditos y uno activo.
  const demoPkgs = familyPackages.filter((p) => p.familyId === demoFamilyId);
  for (const p of demoPkgs) familyPackages.splice(familyPackages.indexOf(p), 1);
  for (const p of payments.filter((x) => x.familyId === demoFamilyId)) payments.splice(payments.indexOf(p), 1);
  const demoExpiredBuy = addDays(now, -38);
  const demoActiveBuy = addDays(now, -9);
  payments.push(
    {
      id: "pay-demo-old",
      familyId: demoFamilyId,
      amount: 1_280,
      concept: "Paquete 4 clases",
      kind: "package",
      method: "card",
      status: "paid",
      createdAt: demoExpiredBuy.toISOString(),
      last4: "4242",
      reconciled: true,
      familyPackageId: "fp-demo-old",
      planId: "plan-4",
    },
    {
      id: "pay-demo-active",
      familyId: demoFamilyId,
      amount: 2_320,
      concept: "Paquete 8 clases",
      kind: "package",
      method: "card",
      status: "paid",
      createdAt: demoActiveBuy.toISOString(),
      last4: "4242",
      reconciled: true,
      familyPackageId: "fp-demo-active",
      planId: "plan-8",
    },
  );
  familyPackages.push(
    {
      id: "fp-demo-old",
      familyId: demoFamilyId,
      planId: "plan-4",
      credits: 4,
      used: 0,
      purchasedAt: demoExpiredBuy.toISOString(),
      expiresAt: addDays(demoExpiredBuy, 30).toISOString(),
      paymentId: "pay-demo-old",
    },
    {
      id: "fp-demo-active",
      familyId: demoFamilyId,
      planId: "plan-8",
      credits: 8,
      used: 0,
      purchasedAt: demoActiveBuy.toISOString(),
      expiresAt: addDays(demoActiveBuy, 45).toISOString(),
      paymentId: "pay-demo-active",
    },
  );

  // --- Reservaciones -------------------------------------------------------
  const nowMs = now.getTime();
  const coveringPackage = (familyId: string, at: Date) =>
    familyPackages.find(
      (p) =>
        p.familyId === familyId &&
        new Date(p.purchasedAt) <= at &&
        new Date(p.expiresAt) >= at &&
        p.used < p.credits,
    );

  const childFamily = new Map(children.map((c) => [c.id, c.familyId]));

  const reserve = (s: ClassSession, child: Child, opts: { status?: Booking["status"]; createdAt?: string } = {}) => {
    const start = sessionStart(s.date, s.time);
    const past = start.getTime() < nowMs;
    const familyId = childFamily.get(child.id)!;
    const pkg = coveringPackage(familyId, start);
    const id = `b-${s.id}-${child.id}`;
    const createdMs = Math.min(addDays(start, -between(1, 6)).getTime(), nowMs - between(1, 72) * 36e5);
    const createdAt = opts.createdAt ?? new Date(createdMs).toISOString();
    let status: Booking["status"] = "confirmed";
    if (past) {
      const r = rnd();
      status = r < 0.86 ? "attended" : r < 0.95 ? "no_show" : "late_cancel";
    }
    if (opts.status) status = opts.status;
    let booking: Booking;
    if (pkg) {
      pkg.used++;
      booking = { id, sessionId: s.id, childId: child.id, familyId, status, payment: "package", familyPackageId: pkg.id, createdAt, updatedAt: createdAt, source: "seed" };
    } else {
      const paid = past;
      const payId = `pay-${id}`;
      payments.push({
        id: payId,
        familyId,
        amount: 350,
        concept: `Clase suelta · ${programs.find((p) => p.id === s.programId)!.name}`,
        kind: "class",
        method: paid ? "card" : "cash",
        status: paid ? "paid" : "pending",
        createdAt,
        last4: paid ? String(between(1000, 9999)) : undefined,
        reconciled: paid && rnd() < 0.8,
        bookingId: id,
        programId: s.programId,
      });
      booking = { id, sessionId: s.id, childId: child.id, familyId, status, payment: paid ? "card" : "reception", paymentId: payId, createdAt, updatedAt: createdAt, source: "seed" };
    }
    bookings.push(booking);
  };

  const demoChildIds = new Set(["c-emma", "c-mateo"]);
  const booked = new Map<string, Set<string>>(); // childId -> "date time"

  // Reservaciones fijas para la familia demo.
  const futureSessions = sessions.filter((s) => sessionStart(s.date, s.time).getTime() > nowMs + 18 * 36e5);
  const pastSessions = sessions.filter((s) => sessionStart(s.date, s.time).getTime() < nowMs);
  const emma = children.find((c) => c.id === "c-emma")!;
  const mateo = children.find((c) => c.id === "c-mateo")!;
  const demoPlan: { child: Child; programId: string; when: "past" | "future"; nth: number }[] = [
    { child: emma, programId: "p-sensorial", when: "past", nth: 1 },
    { child: emma, programId: "p-musica", when: "past", nth: 0 },
    { child: mateo, programId: "p-exploradores", when: "past", nth: 0 },
    { child: emma, programId: "p-sensorial", when: "future", nth: 1 },
    { child: mateo, programId: "p-exploradores", when: "future", nth: 1 },
  ];
  for (const item of demoPlan) {
    const pool = (item.when === "past" ? [...pastSessions].reverse() : futureSessions).filter(
      (s) => s.programId === item.programId,
    );
    const s = pool[item.nth];
    if (!s) continue;
    reserve(s, item.child, item.when === "past" ? { status: "attended" } : {});
    booked.set(item.child.id, new Set([...(booked.get(item.child.id) ?? []), `${s.date} ${s.time}`]));
  }

  // Una sesión futura de "Exploración sensorial" llena, para demostrar la lista de espera.
  const fullSensorial = futureSessions.filter((s) => s.programId === "p-sensorial")[0];
  const fullMusic = futureSessions.filter((s) => s.programId === "p-musica")[2];
  const forcedFull = new Set([fullSensorial?.id, fullMusic?.id].filter(Boolean) as string[]);

  for (const s of sessions) {
    const program = programs.find((p) => p.id === s.programId)!;
    const start = sessionStart(s.date, s.time);
    const past = start.getTime() < nowMs;
    const eligible = children.filter((c) => {
      if (demoChildIds.has(c.id)) return false;
      const fam = childFamily.get(c.id)!;
      if (new Date(families.find((f) => f.id === fam)!.createdAt) > start) return false;
      // Reservan familias con paquete vigente en la fecha; ocasionalmente, una clase suelta.
      if (!coveringPackage(fam, start) && rnd() > (past ? 0.012 : 0.003)) return false;
      const age = ageInMonths(c.birthDate, start);
      return age >= program.minMonths && age <= program.maxMonths;
    });
    const already = bookings.filter((b) => b.sessionId === s.id && b.status !== "cancelled" && b.status !== "late_cancel").length;
    const daysAhead = (start.getTime() - nowMs) / 864e5;
    const ratio = forcedFull.has(s.id) ? 1 : past ? 0.45 + rnd() * 0.5 : Math.max(0.15, 0.85 - daysAhead * 0.035 + rnd() * 0.2);
    const target = Math.min(s.capacity, Math.round(s.capacity * ratio));
    const shuffled = [...eligible].sort(() => rnd() - 0.5);
    let count = already;
    for (const c of shuffled) {
      if (count >= target) break;
      const key = `${s.date} ${s.time}`;
      const set = booked.get(c.id) ?? new Set<string>();
      if (set.has(key)) continue;
      set.add(key);
      booked.set(c.id, set);
      reserve(s, c);
      count++;
    }
  }

  // Paquetes antiguos: marcar como mayormente consumidos.
  for (const p of familyPackages) {
    if (p.familyId === demoFamilyId) continue;
    if (new Date(p.expiresAt).getTime() < nowMs - SCHEDULE_PAST_DAYS * 864e5) {
      p.used = Math.max(p.used, p.credits - (rnd() < 0.7 ? 0 : between(1, 2)));
    }
  }
  const demoOld = familyPackages.find((p) => p.id === "fp-demo-old")!;
  demoOld.used = Math.min(demoOld.used, 3);
  if (demoOld.used < 3) demoOld.used = 3;

  // Pagos pendientes por transferencia, un pago rechazado y un reembolso.
  const recentPkgPayments = payments
    .filter((p) => p.kind === "package" && p.familyId !== demoFamilyId && (nowMs - new Date(p.createdAt).getTime()) / 864e5 < 12)
    .slice(0, 3);
  for (const p of recentPkgPayments) {
    p.status = "pending";
    p.method = "transfer";
    p.last4 = undefined;
    p.reconciled = false;
  }
  const failedFamily = families[7]!;
  payments.push({
    id: "pay-failed-1",
    familyId: failedFamily.id,
    amount: 2_320,
    concept: "Paquete 8 clases",
    kind: "package",
    method: "card",
    status: "failed",
    createdAt: daysAgo(2, 19),
    last4: "0002",
    reconciled: false,
    planId: "plan-8",
    failureReason: "Fondos insuficientes (simulado)",
  });
  const refundTarget = payments.find((p) => p.kind === "class" && p.status === "paid");
  if (refundTarget) refundTarget.status = "refunded";

  // --- Lista de espera -----------------------------------------------------
  const waitlist: WaitlistEntry[] = [];
  if (fullSensorial) {
    const candidates = children.filter((c) => {
      const age = ageInMonths(c.birthDate);
      return !demoChildIds.has(c.id) && age >= 3 && age <= 12 && !bookings.some((b) => b.sessionId === fullSensorial.id && b.childId === c.id);
    });
    candidates.slice(0, 2).forEach((c, i) =>
      waitlist.push({ id: `w-seed-${i}`, sessionId: fullSensorial.id, childId: c.id, familyId: c.familyId, createdAt: daysAgo(1, 9 + i) }),
    );
  }

  // --- CRM -----------------------------------------------------------------
  const leadSeed: [string, string, number, LeadChannel, LeadStage, number, string?][] = [
    ["Itzel Morales", "Bruno", 7, "Instagram", "new", 0, "Preguntó por horarios matutinos por DM."],
    ["Ricardo Luna", "Aurora", 14, "Instagram", "new", 1],
    ["Fabiola Serrano", "Dante", 30, "Google", "new", 2],
    ["Teresa Juárez", "Lía", 5, "WhatsApp", "contacted", 3, "Le interesa Exploración sensorial."],
    ["Marcela Ibáñez", "Gael", 20, "Recomendación", "contacted", 4],
    ["Sergio Paredes", "Maia", 40, "Instagram", "contacted", 6],
    ["Ana Lucía Ríos", "Emilio", 11, "Sitio web", "trial_scheduled", 2],
    ["Corina Vidal", "Salvador", 26, "Instagram", "trial_scheduled", 3],
    ["Leticia Ramos", "Ámbar", 16, "WhatsApp", "trial_attended", 5, "Asistió con papá. Pidió precios del paquete 8."],
    ["Raquel Montes", "Ian", 8, "Instagram", "trial_attended", 7],
    ["Florencia Gil", "Luna", 33, "Recomendación", "converted", 9],
    ["Hugo Salinas", "Mila", 19, "Instagram", "converted", 12],
    ["Pilar Acosta", "Thiago", 45, "Google", "converted", 15],
    ["Nadia Cervantes", "Elisa", 28, "Instagram", "inactive", 40, "Sin respuesta tras 3 intentos."],
    ["Óscar Bravo", "León", 13, "WhatsApp", "inactive", 55],
  ];
  const leads: Lead[] = leadSeed.map(([parentName, childName, age, channel, stage, ago, note], i) => ({
    id: `l-${i + 1}`,
    parentName,
    childName,
    childAgeMonths: age,
    channel,
    stage,
    createdAt: daysAgo(ago + between(1, 6)),
    updatedAt: daysAgo(ago),
    note,
    programId: programs.find((p) => age >= p.minMonths && age <= p.maxMonths)?.id,
  }));

  // --- Notificaciones ------------------------------------------------------
  const notifications: AppNotification[] = [
    {
      id: "n-1",
      audience: "family",
      familyId: demoFamilyId,
      title: "Tu paquete de 4 clases venció",
      body: "Quedó 1 clase sin usar. En la nueva plataforma recibirías un aviso 7 días antes.",
      createdAt: daysAgo(8, 9),
      read: false,
      tone: "warning",
    },
    {
      id: "n-2",
      audience: "family",
      familyId: demoFamilyId,
      title: "Pago confirmado",
      body: "Recibimos el pago de tu Paquete 8 clases. ¡Gracias!",
      createdAt: daysAgo(9, 12),
      read: true,
      tone: "success",
    },
    {
      id: "n-3",
      audience: "admin",
      title: "3 transferencias por validar",
      body: "Hay pagos por transferencia pendientes de conciliación.",
      createdAt: daysAgo(0, 8),
      read: false,
      tone: "warning",
    },
    {
      id: "n-4",
      audience: "admin",
      title: "Pago rechazado",
      body: `${failedFamily.tutorName} intentó comprar un Paquete 8 clases.`,
      createdAt: daysAgo(2, 19),
      read: false,
      tone: "warning",
    },
  ];

  const outbox: OutboxMessage[] = [
    {
      id: "o-1",
      automationId: "class-reminder",
      channel: "WhatsApp",
      to: "Daniela Fuentes",
      body: "Hola Daniela, te recordamos la clase de Leo mañana a las 09:30 en Sala Bosque.",
      createdAt: daysAgo(0, 7),
    },
    {
      id: "o-2",
      automationId: "package-renewal",
      channel: "Correo",
      to: "Sofía Treviño",
      body: "Hola Sofía, al paquete de Valentina le quedan 2 clases y vence en 5 días.",
      createdAt: daysAgo(1, 9),
    },
  ];

  return {
    version: DATA_VERSION,
    seededAt: now.toISOString(),
    programs,
    instructors,
    plans,
    sessions,
    families,
    children,
    familyPackages,
    bookings,
    payments,
    waitlist,
    leads,
    notifications,
    automations: {
      "booking-confirmation": true,
      "class-reminder": true,
      "package-renewal": true,
      "win-back": false,
      waitlist: true,
      "payment-confirmation": true,
      "executive-report": false,
    },
    outbox,
    demoFamilyId,
  };
}

/** Agrega sesiones futuras de la plantilla que aún no existan (la demo no "envejece"). */
export function extendSchedule(state: DemoState, now = new Date()): DemoState {
  const ids = new Set(state.sessions.map((s) => s.id));
  const fresh = slotSessions(now, addDays(now, SCHEDULE_FUTURE_DAYS)).filter((s) => !ids.has(s.id));
  if (fresh.length === 0) return state;
  return { ...state, sessions: [...state.sessions, ...fresh] };
}
