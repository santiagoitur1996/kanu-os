"use client";

import { AlertCircle, CalendarCheck2, CheckCircle2, Loader2, Package, Wallet } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { policies } from "@/config/demo";
import { endTime, fmt } from "@/lib/dates";
import { book, type CardOutcome, joinWaitlist } from "@/lib/demo/engine";
import { byId, creditsLeft, familyPackagesSorted, packageCovers, packageStatus } from "@/lib/demo/selectors";
import { useDemoAction } from "@/lib/demo/store";
import type { DemoState, ErrorCode } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { CardPicker } from "./card-picker";

type Phase = { kind: "choose" } | { kind: "processing" } | { kind: "success"; message: string } | { kind: "error"; message: string; code: ErrorCode };

export function BookingFlow({ state, sessionId, childId, onClose, onViewClasses }: { state: DemoState; sessionId: string; childId: string; onClose: () => void; onViewClasses: () => void }) {
  const run = useDemoAction();
  const session = byId(state.sessions, sessionId);
  const child = byId(state.children, childId);
  const now = new Date();
  const pkgs = child ? familyPackagesSorted(state, child.familyId).filter((p) => packageStatus(p, now) !== "revoked") : [];
  const usable = session ? pkgs.filter((p) => packageStatus(p, now) === "active" && packageCovers(p, session)) : [];
  const recentExpired = pkgs.filter((p) => packageStatus(p, now) === "expired" && creditsLeft(p) > 0).slice(0, 1);

  const [method, setMethod] = useState<"package" | "card">(usable.length ? "package" : "card");
  const [pkgId, setPkgId] = useState<string | undefined>(usable[0]?.id);
  const [card, setCard] = useState<CardOutcome>("approved");
  const [phase, setPhase] = useState<Phase>({ kind: "choose" });

  if (!session || !child) return null;
  const program = byId(state.programs, session.programId)!;
  const instructor = byId(state.instructors, session.instructorId);

  const confirm = async () => {
    setPhase({ kind: "processing" });
    await new Promise((r) => setTimeout(r, 900));
    const res = run((s) => book(s, { sessionId, childId, method, familyPackageId: method === "package" ? pkgId : undefined, card, source: "portal" }));
    setPhase(res.ok ? { kind: "success", message: res.message } : { kind: "error", message: res.message, code: res.code });
  };

  const waitlist = () => {
    const res = run((s) => joinWaitlist(s, sessionId, childId));
    setPhase(res.ok ? { kind: "success", message: res.message } : { kind: "error", message: res.message, code: res.code });
  };

  const summary = (
    <div className="rounded-2xl bg-sand-soft p-4">
      <p className="text-xs font-semibold text-ink-soft">{child.name}</p>
      <p className="mt-0.5 font-display text-lg leading-tight">{program.name}</p>
      <p className="mt-1 text-sm text-ink-soft">
        {fmt.day(session.date)} · {session.time}–{endTime(session.time, session.durationMin)}
      </p>
      <p className="text-sm text-ink-soft">
        {session.room}
        {instructor ? ` · ${instructor.name}` : ""}
      </p>
    </div>
  );

  if (phase.kind === "processing") {
    return (
      <div className="flex flex-col items-center py-10 text-center" role="status">
        <Loader2 className="size-8 animate-spin text-forest" aria-hidden />
        <p className="mt-4 font-semibold">{method === "card" ? "Procesando pago simulado…" : "Apartando tu lugar…"}</p>
        <p className="mt-1 text-sm text-ink-soft">Verificando cupo disponible</p>
      </div>
    );
  }

  if (phase.kind === "success") {
    return (
      <div className="text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-forest text-cream">
          <CheckCircle2 className="size-7" aria-hidden />
        </div>
        <p className="mt-4 font-display text-xl" role="status">{phase.message}</p>
        <div className="mt-4 text-left">{summary}</div>
        <p className="mt-3 text-xs text-ink-soft">Esta reservación ya aparece en el calendario del Back Office.</p>
        <div className="mt-5 grid gap-2">
          <Button onClick={onViewClasses}>
            <CalendarCheck2 /> Ver mis clases
          </Button>
          <Button variant="ghost" onClick={onClose}>Seguir explorando</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {summary}

      {phase.kind === "error" ? (
        <div role="alert" className="flex gap-2.5 rounded-xl bg-danger-soft p-3.5 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">{phase.code === "declined" ? "Pago rechazado" : phase.code === "full" ? "Clase llena" : "No se pudo reservar"}</p>
            <p className="mt-0.5">{phase.message}</p>
            {phase.code === "full" ? (
              <Button size="sm" variant="outline" className="mt-2" onClick={waitlist}>Unirme a la lista de espera</Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-ink-soft">Forma de pago</legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={method === "package"}
            disabled={!usable.length}
            onClick={() => setMethod("package")}
            className={cn("cursor-pointer rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-45", method === "package" ? "border-forest bg-sage-soft" : "border-line")}
          >
            <Package className="size-4 text-forest" aria-hidden />
            <span className="mt-2 block text-sm font-semibold">Usar crédito</span>
            <span className="block text-xs text-ink-soft">{usable.length ? `${creditsLeft(usable[0]!)} disponibles` : "Sin paquete vigente"}</span>
          </button>
          <button
            type="button"
            aria-pressed={method === "card"}
            onClick={() => setMethod("card")}
            className={cn("cursor-pointer rounded-xl border p-3 text-left transition", method === "card" ? "border-forest bg-sage-soft" : "border-line")}
          >
            <Wallet className="size-4 text-forest" aria-hidden />
            <span className="mt-2 block text-sm font-semibold">Pagar clase</span>
            <span className="block text-xs text-ink-soft">{money(policies.singleClassPrice)} con tarjeta</span>
          </button>
        </div>
      </fieldset>

      {method === "package" ? (
        <div className="space-y-2">
          {usable.map((p) => {
            const plan = byId(state.plans, p.planId);
            return (
              <label key={p.id} className={cn("flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-forest", pkgId === p.id ? "border-forest" : "border-line")}>
                <input type="radio" name="pkg" className="sr-only" checked={pkgId === p.id} onChange={() => setPkgId(p.id)} />
                <span>
                  <span className="block font-semibold">{plan?.name}</span>
                  <span className="block text-xs text-ink-soft">Vence {fmt.date(p.expiresAt)}</span>
                </span>
                <span className="text-xs font-semibold text-forest">{creditsLeft(p)} de {p.credits}</span>
              </label>
            );
          })}
          {recentExpired.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-dashed border-danger/40 px-3.5 py-3 text-sm opacity-80">
              <span>
                <span className="block font-semibold">{byId(state.plans, p.planId)?.name}</span>
                <span className="block text-xs text-danger">Vencido el {fmt.date(p.expiresAt)}</span>
              </span>
              <span className="text-xs text-ink-soft">{creditsLeft(p)} sin usar</span>
            </div>
          ))}
          <p className="text-xs text-ink-soft">Si cancelas con {policies.cancelWindowHours} h de anticipación, la clase regresa a tu paquete.</p>
        </div>
      ) : (
        <CardPicker value={card} onChange={setCard} />
      )}

      <Button className="w-full" size="lg" onClick={confirm} disabled={method === "package" && !pkgId}>
        {method === "card" ? `Pagar ${money(policies.singleClassPrice)} y reservar` : "Confirmar con 1 crédito"}
      </Button>
    </div>
  );
}
