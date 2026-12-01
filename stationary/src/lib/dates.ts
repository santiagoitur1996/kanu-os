/**
 * Utilidades de fecha en hora local.
 * - Fechas: "YYYY-MM-DD".
 * - Fecha y hora de sesión: "YYYY-MM-DDTHH:mm" (hora local del estudio, sin zona).
 */

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function toLocalDateTime(d: Date): string {
  return `${toISODate(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Convierte "YYYY-MM-DDTHH:mm" (o ISO completo) en Date local. */
export function parseLocal(value: string): Date {
  if (value.length <= 16) {
    const d = fromISODate(value);
    const [h, min] = (value.slice(11, 16) || "00:00").split(":").map(Number);
    d.setHours(h ?? 0, min ?? 0, 0, 0);
    return d;
  }
  return new Date(value);
}

export function combine(date: string, time: string): string {
  return `${date}T${time}`;
}

export function datePart(value: string): string {
  return value.slice(0, 10);
}

export function timePart(value: string): string {
  return value.slice(11, 16);
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export function timeOf(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function addMinutes(value: string, minutes: number): string {
  const d = parseLocal(value);
  d.setMinutes(d.getMinutes() + minutes);
  return toLocalDateTime(d);
}

export function addDays(d: Date, n: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Lunes de la semana de la fecha dada. */
export function startOfWeek(d: Date): Date {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return startOfDay(addDays(d, diff));
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 864e5);
}

export function hoursUntil(value: string, now = new Date()): number {
  return (parseLocal(value).getTime() - now.getTime()) / 36e5;
}

export function monthKey(value: string): string {
  return value.slice(0, 7);
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const F = {
  long: new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }),
  short: new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short" }),
  date: new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" }),
  dayMonth: new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long" }),
  month: new Intl.DateTimeFormat("es-MX", { month: "short" }),
  monthLong: new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" }),
  weekday: new Intl.DateTimeFormat("es-MX", { weekday: "short" }),
};

const clean = (s: string) => capitalize(s.replace(/\./g, ""));

export const fmt = {
  long: (v: string) => capitalize(F.long.format(parseLocal(v))),
  short: (v: string) => clean(F.short.format(parseLocal(v))),
  date: (v: string) => F.date.format(parseLocal(v)).replace(/\./g, ""),
  dayMonth: (v: string) => F.dayMonth.format(parseLocal(v)),
  month: (d: Date) => clean(F.month.format(d)),
  monthLong: (d: Date) => capitalize(F.monthLong.format(d)),
  weekday: (v: string) => clean(F.weekday.format(parseLocal(v))),
  time: (v: string) => timePart(v),
  dateTime: (v: string) => `${clean(F.short.format(parseLocal(v)))} · ${timePart(v)}`,
  range: (start: string, minutes: number) => `${timePart(start)}–${timePart(addMinutes(start, minutes))}`,
};

export function relativeTime(value: string, now = new Date()): string {
  const diff = (now.getTime() - parseLocal(value).getTime()) / 1000;
  if (diff > -180 && diff < 60) return "hace un momento";
  if (diff < 0) {
    const ahead = -diff;
    if (ahead < 3600) return `en ${Math.max(1, Math.round(ahead / 60))} min`;
    if (ahead < 86400) return `en ${Math.round(ahead / 3600)} h`;
    const d = Math.round(ahead / 86400);
    return d === 1 ? "mañana" : `en ${d} días`;
  }
  if (diff < 60) return "hace un momento";
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  const days = Math.floor(diff / 86400);
  return days === 1 ? "ayer" : `hace ${days} días`;
}
