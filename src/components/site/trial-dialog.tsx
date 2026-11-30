"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { policies } from "@/config/demo";
import { addDays, ageInMonths, fmt, formatAge, sessionStart, toISODate } from "@/lib/dates";
import { requestTrial } from "@/lib/demo/engine";
import { byId, programFits, seatsLeft } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import { cn, money } from "@/lib/utils";

type Form = { parentName: string; phone: string; childName: string; birthDate: string };
const empty: Form = { parentName: "", phone: "", childName: "", birthDate: "" };

export function TrialDialog({ open, onOpenChange, programId }: { open: boolean; onOpenChange: (o: boolean) => void; programId?: string }) {
  const state = useDemo();
  const run = useDemoAction();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<Form>(empty);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [preferred, setPreferred] = useState<string | undefined>(programId);

  const age = state && form.birthDate ? ageInMonths(form.birthDate) : null;
  const today = state ? toISODate(new Date()) : undefined;

  const options = useMemo(() => {
    if (!state || age === null) return [];
    const now = new Date();
    const limit = addDays(now, 14).getTime();
    return state.sessions
      .filter((s) => {
        const t = sessionStart(s.date, s.time).getTime();
        if (t < now.getTime() + 2 * 36e5 || t > limit) return false;
        const p = byId(state.programs, s.programId)!;
        return programFits(p, age) && (!preferred || s.programId === preferred);
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [state, age, preferred]);

  const fitting = state && age !== null ? state.programs.filter((p) => programFits(p, age)) : [];

  const reset = () => {
    setStep(1);
    setForm(empty);
    setSessionId(null);
    setError(null);
    setPreferred(programId);
  };

  const next1 = () => {
    if (form.parentName.trim().length < 3) return setError("Escribe tu nombre.");
    if (!/^[\d\s+()-]{8,}$/.test(form.phone.trim())) return setError("Escribe un teléfono de 10 dígitos (puede ser ficticio).");
    if (form.childName.trim().length < 2) return setError("Escribe el nombre de tu hijo(a).");
    if (!form.birthDate) return setError("Indica la fecha de nacimiento.");
    if (age !== null && (age < 3 || age > 60)) return setError("Las clases muestra son para niños de 3 meses a 5 años.");
    setError(null);
    if (preferred && !fitting.some((p) => p.id === preferred)) setPreferred(undefined);
    setStep(2);
  };

  const submit = async () => {
    if (!sessionId) return setError("Elige un horario.");
    setLoading(true);
    setError(null);
    await new Promise((r) => setTimeout(r, 700));
    const res = run((s) => requestTrial(s, { ...form, sessionId }));
    setLoading(false);
    if (res.ok) setStep(3);
    else setError(res.message);
  };

  const chosen = state && sessionId ? byId(state.sessions, sessionId) : undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setTimeout(reset, 250);
      }}
    >
      <DialogContent
        title={step === 3 ? "¡Te esperamos!" : "Reserva una clase muestra"}
        description={step === 3 ? undefined : `Paso ${step} de 2 · Demostración: usa datos ficticios.`}
        className="max-w-xl"
      >
        {step === 1 ? (
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <Field label="Tu nombre" htmlFor="t-parent">
              <Input id="t-parent" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} placeholder="Nombre ficticio" autoComplete="off" />
            </Field>
            <Field label="Teléfono" htmlFor="t-phone">
              <Input id="t-phone" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="55 0000 0000" autoComplete="off" />
            </Field>
            <Field label="Nombre de tu hijo(a)" htmlFor="t-child">
              <Input id="t-child" value={form.childName} onChange={(e) => setForm({ ...form, childName: e.target.value })} autoComplete="off" />
            </Field>
            <Field label="Fecha de nacimiento" htmlFor="t-birth" hint={age !== null ? `Edad: ${formatAge(age)}` : undefined}>
              <Input id="t-birth" type="date" max={today} value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
            </Field>
            {error ? <p role="alert" className="text-sm font-medium text-danger sm:col-span-2">{error}</p> : null}
            <div className="flex justify-end sm:col-span-2">
              <Button onClick={next1}>
                Ver horarios <ArrowRight />
              </Button>
            </div>
          </div>
        ) : null}

        {step === 2 && state ? (
          <div className="mt-2">
            <p className="text-sm text-ink-soft">
              Programas para {form.childName} ({formatAge(age ?? 0)}):
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ChipButton on={!preferred} onClick={() => setPreferred(undefined)}>Todos</ChipButton>
              {fitting.map((p) => (
                <ChipButton key={p.id} on={preferred === p.id} onClick={() => setPreferred(p.id)}>
                  {p.name}
                </ChipButton>
              ))}
            </div>
            <ul className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1" aria-label="Horarios disponibles">
              {options.length === 0 ? <li className="rounded-xl bg-sand-soft p-4 text-sm">No hay horarios en los próximos 14 días para este programa.</li> : null}
              {options.map((s) => {
                const left = seatsLeft(state, s);
                const p = byId(state.programs, s.programId)!;
                const full = left === 0;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      disabled={full}
                      onClick={() => setSessionId(s.id)}
                      aria-pressed={sessionId === s.id}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
                        sessionId === s.id ? "border-forest bg-sage-soft" : "border-line hover:border-forest/40",
                      )}
                    >
                      <span>
                        <span className="block text-sm font-semibold">{fmt.short(s.date)} · {s.time}</span>
                        <span className="block text-xs text-ink-soft">{p.name} · {s.room}</span>
                      </span>
                      <span className={cn("text-xs font-semibold", full ? "text-danger" : left <= 2 ? "text-[color-mix(in_oklab,var(--kanu-clay)_50%,var(--kanu-ink))]" : "text-forest")}>
                        {full ? "Llena" : `${left} ${left === 1 ? "lugar" : "lugares"}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-sm text-ink-soft">
              Clase muestra: <strong className="text-ink">{money(policies.trialClassPrice)}</strong>, se paga en recepción el día de la clase (precio ilustrativo).
            </p>
            {error ? <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p> : null}
            <div className="mt-5 flex justify-between">
              <Button variant="ghost" onClick={() => { setError(null); setStep(1); }}>
                <ArrowLeft /> Atrás
              </Button>
              <Button onClick={submit} disabled={!sessionId || loading}>
                {loading ? <Loader2 className="animate-spin" /> : null}
                {loading ? "Reservando…" : "Confirmar clase muestra"}
              </Button>
            </div>
          </div>
        ) : null}

        {step === 3 && chosen && state ? (
          <div className="mt-2">
            <div className="flex items-start gap-3 rounded-2xl bg-sage-soft p-5">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-forest" />
              <div>
                <p className="font-semibold">{form.childName} tiene su lugar.</p>
                <p className="mt-1 text-sm text-ink-soft">
                  {byId(state.programs, chosen.programId)?.name} · {fmt.day(chosen.date)} · {chosen.time} · {chosen.room}
                </p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-dashed border-forest/30 p-5 text-sm">
              <p className="font-semibold">Qué pasó en el sistema</p>
              <ul className="mt-2 space-y-1 text-ink-soft">
                <li>· Se apartó un lugar en el calendario administrativo.</li>
                <li>· Se creó un prospecto en el CRM en “Clase muestra agendada”.</li>
                <li>· Se registró un cobro pendiente de {money(policies.trialClassPrice)} en finanzas.</li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/admin/crm" className="font-semibold text-forest underline-offset-4 hover:underline">Ver en el CRM</Link>
                <Link href="/admin/calendario" className="font-semibold text-forest underline-offset-4 hover:underline">Ver en el calendario</Link>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <Button onClick={() => onOpenChange(false)}>Listo</Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ChipButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn("h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold transition", on ? "border-forest bg-forest text-cream" : "border-line bg-paper hover:border-forest/40")}
    >
      {children}
    </button>
  );
}
