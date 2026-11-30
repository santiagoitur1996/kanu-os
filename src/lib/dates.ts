/** Utilidades de fecha en hora local. Las fechas de sesión usan "YYYY-MM-DD". */

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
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

export function sessionStart(date: string, time: string): Date {
  const [h, min] = time.split(":").map(Number);
  const d = fromISODate(date);
  d.setHours(h ?? 0, min ?? 0, 0, 0);
  return d;
}

export function hoursUntil(target: Date, now = new Date()): number {
  return (target.getTime() - now.getTime()) / 36e5;
}

export function ageInMonths(birthISO: string, at = new Date()): number {
  const b = fromISODate(birthISO);
  let months = (at.getFullYear() - b.getFullYear()) * 12 + (at.getMonth() - b.getMonth());
  if (at.getDate() < b.getDate()) months -= 1;
  return Math.max(0, months);
}

export function formatAge(months: number): string {
  if (months < 24) return `${months} ${months === 1 ? "mes" : "meses"}`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m === 0 ? `${y} años` : `${y} a ${m} m`;
}

const dayFmt = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" });
const shortFmt = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short" });
const dateTimeFmt = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const monthFmt = new Intl.DateTimeFormat("es-MX", { month: "short" });
const fullDateFmt = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" });

export const fmt = {
  day: (iso: string) => capitalize(dayFmt.format(fromISODate(iso))),
  short: (iso: string) => capitalize(shortFmt.format(fromISODate(iso))),
  dateTime: (isoDateTime: string) => dateTimeFmt.format(new Date(isoDateTime)),
  date: (isoDateTime: string) => fullDateFmt.format(new Date(isoDateTime)),
  month: (d: Date) => capitalize(monthFmt.format(d).replace(".", "")),
  weekdayLetter: (iso: string) =>
    capitalize(new Intl.DateTimeFormat("es-MX", { weekday: "short" }).format(fromISODate(iso)).replace(".", "")),
  dayNumber: (iso: string) => String(fromISODate(iso).getDate()),
};

export function relativeTime(isoDateTime: string, now = new Date()): string {
  const diff = (now.getTime() - new Date(isoDateTime).getTime()) / 1000;
  if (diff < 60) return "hace un momento";
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  const days = Math.floor(diff / 86400);
  return days === 1 ? "ayer" : `hace ${days} días`;
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function endTime(time: string, durationMin: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (h ?? 0) * 60 + (m ?? 0) + durationMin;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
