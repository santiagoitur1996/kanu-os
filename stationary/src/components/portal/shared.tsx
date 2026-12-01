"use client";

import { CreditCard, FileSignature } from "lucide-react";
import { BRAND } from "@/config/studio";
import { fmt } from "@/lib/dates";
import { getPackage, getService, quote } from "@/lib/demo/engine";
import type { Booking, DemoState, TestCardId } from "@/lib/demo/types";
import { TEST_CARDS } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";

/** Selector de tarjetas de prueba. No existen campos para datos bancarios. */
export function TestCardPicker({ value, onChange }: { value: TestCardId; onChange: (v: TestCardId) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[0.78rem] font-semibold text-ink-soft">Método de pago (simulado)</legend>
      <div className="space-y-2" role="radiogroup">
        {TEST_CARDS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={value === c.id}
            onClick={() => onChange(c.id)}
            className={cn("flex w-full cursor-pointer items-center gap-3 border px-4 py-3 text-left transition", value === c.id ? "border-ink bg-paper" : "border-line hover:border-ink/40")}
          >
            <CreditCard className="size-4 text-ink-soft" />
            <span className="flex-1">
              <span className="block text-sm font-semibold">{c.label}</span>
              <span className="block text-xs text-ink-soft">{c.hint}</span>
            </span>
            <span className={cn("size-3.5 rounded-full border", value === c.id ? "border-[5px] border-ink" : "border-ink/30")} />
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.7rem] text-ink-soft">Demostración: no se solicitan ni guardan datos bancarios.</p>
    </fieldset>
  );
}

/** Contrato simulado generado a partir de la reservación. */
export function ContractText({ s, booking }: { s: DemoState; booking: Booking }) {
  const sv = getService(s, booking.serviceId);
  const pk = getPackage(s, booking.packageId);
  const client = s.clients.find((c) => c.id === booking.clientId);
  const q = quote(s, booking.packageId, booking.addOnIds);
  const set = s.catalog.settings;
  return (
    <div className="space-y-4 text-[0.82rem] leading-relaxed text-ink-soft">
      <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-danger">
        <FileSignature className="size-3.5" /> Contrato de ejemplo · sin validez legal
      </p>
      <p>
        Contrato de prestación de servicios fotográficos entre <strong className="text-ink">{BRAND.fullName}</strong> (“el Estudio”) y <strong className="text-ink">{client?.name}</strong> (“el Cliente”), folio {booking.code}.
      </p>
      <ol className="list-decimal space-y-2 pl-5">
        <li>
          Servicio: {sv?.name}, paquete {pk?.name}, el {fmt.long(booking.start)} a las {fmt.time(booking.start)} h, con duración aproximada de {booking.durationMin} minutos.
        </li>
        <li>Entregables: {pk?.includedPhotos} fotografías editadas en alta resolución, elegidas por el Cliente en una galería privada vigente {set.galleryDays} días.</li>
        <li>
          Honorarios: {money(booking.total)} MXN. El anticipo de {set.depositPct}% ({money(q.deposit)}) aparta la fecha; el saldo se cubre antes o el día de la sesión. Fotografías adicionales: {money(set.extraPhotoPrice)} c/u.
        </li>
        <li>Cancelación: {set.cancellation.map((t) => `${t.label}: ${t.refundPct}% de devolución`).join("; ")}.</li>
        <li>Reprogramación sin costo con al menos {set.rescheduleMinHours} horas de anticipación, sujeta a disponibilidad.</li>
        <li>Uso de imagen: el Estudio solo publicará fotografías en su portafolio con autorización expresa del Cliente.</li>
      </ol>
    </div>
  );
}

export function SessionStatus({ b }: { b: Booking }) {
  const map = {
    confirmed: ["Confirmada", "bg-olive-soft text-ink"],
    completed: ["Realizada", "bg-sand-soft text-ink"],
    cancelled: ["Cancelada", "bg-danger-soft text-danger"],
  } as const;
  const [label, cls] = map[b.status];
  return <span className={cn("rounded-[3px] px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em]", cls)}>{label}</span>;
}
