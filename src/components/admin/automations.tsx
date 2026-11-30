"use client";

import { ArrowRight, Bell, CalendarCheck2, CreditCard, FileBarChart2, HeartHandshake, type LucideIcon, Mail, MessageCircle, Package, Send, Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { policies } from "@/config/demo";
import { relativeTime } from "@/lib/dates";
import { sendTest, toggleAutomation } from "@/lib/demo/engine";
import { dashboardKpis } from "@/lib/demo/selectors";
import { useDemoAction } from "@/lib/demo/store";
import type { AutomationId, DemoState } from "@/lib/demo/types";
import { cn, money, percent } from "@/lib/utils";
import { PageHeader, Panel, useAdminState } from "./admin-shell";

type Def = { id: AutomationId; name: string; icon: LucideIcon; trigger: string; action: string; channel: "WhatsApp" | "Correo"; template: (s: DemoState) => string };

const DEFS: Def[] = [
  { id: "booking-confirmation", name: "Confirmación de reservación", icon: CalendarCheck2, trigger: "Una familia reserva o reprograma", action: "Mensaje con día, hora, sala e indicaciones", channel: "WhatsApp", template: () => "Hola Mariana, confirmamos la clase de Emma: Exploración sensorial, martes 09:30, Sala Bosque. Recuerda traer calcetas antiderrapantes." },
  { id: "class-reminder", name: "Recordatorio de clase", icon: Bell, trigger: "24 horas antes de cada clase", action: "Recordatorio con opción de cancelar a tiempo", channel: "WhatsApp", template: () => `Recordatorio: mañana es la clase de Emma a las 09:30. Si no pueden asistir, cancela antes de ${policies.cancelWindowHours} h para conservar tu crédito.` },
  { id: "package-renewal", name: "Renovación de paquetes", icon: Package, trigger: "Quedan ≤ 1 clase o vence en 7 días", action: "Aviso con enlace para renovar en el portal", channel: "Correo", template: () => "Al paquete de Emma le queda 1 clase y vence el viernes. Renueva desde el portal para no perder tu horario." },
  { id: "win-back", name: "Recuperación de clientes", icon: HeartHandshake, trigger: "Familia sin clases en 30 días o prospecto inactivo", action: "Mensaje personalizado con horarios disponibles", channel: "WhatsApp", template: () => "Hola, te extrañamos en Kanu. Abrimos nuevos horarios de Música y desarrollo los sábados. ¿Te apartamos un lugar?" },
  { id: "waitlist", name: "Listas de espera", icon: Users, trigger: "Se libera un lugar en una clase llena", action: "Aviso a la primera familia en la lista", channel: "WhatsApp", template: () => "Se liberó un lugar en Exploración sensorial del jueves 10:30 para Emma. Resérvalo desde el portal." },
  { id: "payment-confirmation", name: "Confirmación de pago", icon: CreditCard, trigger: "Pago aprobado o registrado en recepción", action: "Comprobante con concepto y monto", channel: "Correo", template: () => "Recibimos tu pago de $2,320 por Paquete 8 clases. ¡Gracias!" },
  {
    id: "executive-report",
    name: "Reporte ejecutivo",
    icon: FileBarChart2,
    trigger: "Cada lunes a las 8:00",
    action: "Resumen semanal para dirección",
    channel: "Correo",
    template: (s) => {
      const k = dashboardKpis(s);
      return `Semana en Kanu: ${money(k.revenueMonth)} cobrados en el mes, ocupación ${percent(k.occupancy)}, ${k.weekBookings} reservaciones, ${k.pendingCount} pagos pendientes y ${k.expiringCount} paquetes por vencer.`;
    },
  },
];

export function Automations() {
  const state = useAdminState();
  const run = useDemoAction();
  const [selected, setSelected] = useState<AutomationId>("booking-confirmation");
  const def = DEFS.find((d) => d.id === selected)!;
  const outbox = state.outbox.slice(0, 20);
  const enabled = Object.values(state.automations).filter(Boolean).length;

  return (
    <div>
      <PageHeader title="Automatizaciones" description={`${enabled} de ${DEFS.length} activas en la simulación. Ningún mensaje se envía: se registran en una bandeja de prueba.`} />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
          {DEFS.map((d) => {
            const on = state.automations[d.id];
            const active = d.id === selected;
            const sent = state.outbox.filter((o) => o.automationId === d.id).length;
            return (
              <li key={d.id} className={cn("flex items-center gap-4 p-4 transition md:p-5", active && "bg-sage-soft/60")}>
                <button type="button" onClick={() => setSelected(d.id)} aria-pressed={active} className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left">
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", on ? "bg-forest text-cream" : "bg-ink/[0.06] text-ink-soft")}>
                    <d.icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{d.name}</span>
                    <span className="block truncate text-xs text-ink-soft">{d.trigger}</span>
                  </span>
                </button>
                {sent ? <Badge tone="neutral" className="hidden sm:inline-flex">{sent} en bandeja</Badge> : null}
                <Switch checked={on} onCheckedChange={() => run((s) => toggleAutomation(s, d.id), { notify: true })} aria-label={`${on ? "Pausar" : "Activar"} ${d.name}`} />
              </li>
            );
          })}
        </ul>

        <Panel>
          <p className="eyebrow">Vista previa</p>
          <h2 className="mt-2 font-display text-2xl">{def.name}</h2>
          <ol className="mt-5 grid gap-3 text-sm sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <li className="rounded-xl bg-sand-soft p-3.5"><span className="block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-soft">Cuando</span>{def.trigger}</li>
            <ArrowRight className="mx-auto hidden size-4 text-ink-soft sm:block" aria-hidden />
            <li className="rounded-xl bg-sage-soft p-3.5"><span className="block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-soft">Entonces</span>{def.action}</li>
          </ol>
          <div className="mt-6 rounded-2xl bg-cream p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              {def.channel === "WhatsApp" ? <MessageCircle className="size-3.5" /> : <Mail className="size-3.5" />} {def.channel} · mensaje de ejemplo
            </p>
            <p className="rounded-2xl rounded-tl-sm bg-paper p-3.5 text-sm leading-relaxed shadow-sm">{def.template(state)}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => run((s) => sendTest(s, def.id, def.template(s)), { notify: true })}>
              <Send /> Generar prueba
            </Button>
            <p className="text-xs text-ink-soft">Se agrega a la bandeja simulada; no sale de la demo.</p>
          </div>
        </Panel>
      </div>

      <Panel className="mt-6" title="Bandeja simulada" action={<span className="text-xs text-ink-soft">Mensajes que se habrían enviado</span>}>
        <p className="mb-4 text-sm text-ink-soft">Reserva, cancela o paga en el portal y verás aquí los mensajes que dispararían las automatizaciones activas.</p>
        <ul className="divide-y divide-line">
          {outbox.length === 0 ? <li className="py-6 text-center text-sm text-ink-soft">La bandeja está vacía.</li> : null}
          {outbox.map((o) => {
            const d = DEFS.find((x) => x.id === o.automationId);
            return (
              <li key={o.id} className="grid gap-1 py-3 text-sm md:grid-cols-[12rem_1fr_auto] md:gap-4">
                <span className="font-semibold">{d?.name}<span className="block text-xs font-normal text-ink-soft">Para: {o.to} · {o.channel}</span></span>
                <span className="text-ink-soft">{o.body}</span>
                <span className="flex items-center gap-2 text-xs text-ink-soft md:justify-end">
                  <Badge tone="clay">No enviado · simulación</Badge>
                  {relativeTime(o.createdAt)}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
