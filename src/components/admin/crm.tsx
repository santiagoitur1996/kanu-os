"use client";

import { GripVertical, Plus } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { formatAge, relativeTime } from "@/lib/dates";
import { addLead, LEAD_STAGES, moveLead } from "@/lib/demo/engine";
import { byId } from "@/lib/demo/selectors";
import { useDemoAction } from "@/lib/demo/store";
import type { LeadChannel, LeadStage } from "@/lib/demo/types";
import { cn, percent } from "@/lib/utils";
import { Kpi, PageHeader, useAdminState } from "./admin-shell";

const CHANNELS: LeadChannel[] = ["Instagram", "WhatsApp", "Sitio web", "Recomendación", "Google"];
const stageAccent: Record<LeadStage, string> = {
  new: "bg-sand",
  contacted: "bg-clay",
  trial_scheduled: "bg-sage",
  trial_attended: "bg-forest/60",
  converted: "bg-forest",
  inactive: "bg-ink/25",
};

export function Crm() {
  const state = useAdminState();
  const run = useDemoAction();
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<LeadStage | null>(null);
  const [adding, setAdding] = useState(false);
  const [channel, setChannel] = useState<LeadChannel | "">("");

  const leads = state.leads.filter((l) => !channel || l.channel === channel);
  const by = (s: LeadStage) => leads.filter((l) => l.stage === s).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const trials = leads.filter((l) => ["trial_attended", "converted"].includes(l.stage)).length;
  const converted = by("converted").length;
  const pipeline = leads.filter((l) => !["converted", "inactive"].includes(l.stage)).length;

  const drop = (stage: LeadStage) => {
    if (dragId) run((s) => moveLead(s, dragId, stage), { notify: true });
    setDragId(null);
    setOver(null);
  };

  return (
    <div>
      <PageHeader title="CRM" description="Arrastra las tarjetas entre etapas o usa el menú “Mover a”.">
        <NativeSelect aria-label="Filtrar por canal" value={channel} onChange={(e) => setChannel(e.target.value as LeadChannel | "")} className="h-10 w-44">
          <option value="">Todos los canales</option>
          {CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
        </NativeSelect>
        <Button onClick={() => setAdding(true)}><Plus /> Nuevo prospecto</Button>
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        <Kpi label="Prospectos en proceso" value={String(pipeline)} />
        <Kpi label="Clases muestra agendadas" value={String(by("trial_scheduled").length)} />
        <Kpi label="Conversión de clase muestra" value={trials ? percent(converted / trials) : "—"} hint={`${converted} de ${trials} que asistieron`} />
        <Kpi label="Principal canal" value={topChannel(leads.map((l) => l.channel))} />
      </div>

      <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        <div className="grid min-w-[1320px] grid-cols-6 gap-3">
          {LEAD_STAGES.map((st) => {
            const items = by(st.id);
            return (
              <section
                key={st.id}
                aria-label={st.label}
                onDragOver={(e) => { e.preventDefault(); setOver(st.id); }}
                onDragLeave={() => setOver((o) => (o === st.id ? null : o))}
                onDrop={() => drop(st.id)}
                className={cn("flex min-h-[420px] flex-col rounded-2xl bg-paper/60 p-2.5 transition", over === st.id && "bg-sage-soft ring-2 ring-forest/30")}
              >
                <header className="mb-2.5 flex items-center gap-2 px-1.5">
                  <span className={cn("size-2 rounded-full", stageAccent[st.id])} aria-hidden />
                  <h2 className="text-xs font-bold">{st.label}</h2>
                  <span className="ml-auto text-xs text-ink-soft tabular">{items.length}</span>
                </header>
                <ul className="flex-1 space-y-2">
                  {items.map((l) => (
                    <li
                      key={l.id}
                      draggable
                      onDragStart={(e) => { setDragId(l.id); e.dataTransfer.effectAllowed = "move"; }}
                      onDragEnd={() => { setDragId(null); setOver(null); }}
                      className={cn("group cursor-grab rounded-xl border border-line bg-paper p-3 shadow-[0_1px_0_rgba(36,51,42,0.04)] active:cursor-grabbing", dragId === l.id && "opacity-50")}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{l.parentName}</p>
                          <p className="text-xs text-ink-soft">{l.childName} · {formatAge(l.childAgeMonths)}</p>
                        </div>
                        <GripVertical className="size-4 shrink-0 text-ink-soft/50" aria-hidden />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <Badge tone="outline">{l.channel}</Badge>
                        {l.programId ? <Badge tone="sage">{byId(state.programs, l.programId)?.name}</Badge> : null}
                      </div>
                      {l.note ? <p className="mt-2 line-clamp-2 text-xs text-ink-soft">{l.note}</p> : null}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-[0.65rem] text-ink-soft">{relativeTime(l.updatedAt)}</span>
                        <select
                          aria-label={`Mover a ${l.parentName} a otra etapa`}
                          value={l.stage}
                          onChange={(e) => run((s) => moveLead(s, l.id, e.target.value as LeadStage), { notify: true })}
                          className="h-7 max-w-[7.5rem] cursor-pointer rounded-full border border-line bg-cream px-2 text-[0.65rem] font-semibold"
                        >
                          {LEAD_STAGES.map((o) => <option key={o.id} value={o.id}>{o.id === l.stage ? "Mover a…" : o.label}</option>)}
                        </select>
                      </div>
                    </li>
                  ))}
                  {items.length === 0 ? <li className="rounded-xl border border-dashed border-line p-4 text-center text-xs text-ink-soft">Suelta aquí</li> : null}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <Dialog open={adding} onOpenChange={setAdding}>
        {adding ? <NewLead onDone={() => setAdding(false)} /> : null}
      </Dialog>
    </div>
  );
}

function topChannel(list: LeadChannel[]) {
  const counts = new Map<string, number>();
  for (const c of list) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
}

function NewLead({ onDone }: { onDone: () => void }) {
  const state = useAdminState();
  const run = useDemoAction();
  const [f, setF] = useState({ parentName: "", childName: "", childAgeMonths: 12, channel: "Instagram" as LeadChannel, note: "" });
  const [err, setErr] = useState<string | null>(null);
  return (
    <DialogContent title="Nuevo prospecto" description="Datos ficticios para la demostración.">
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const program = state.programs.find((p) => f.childAgeMonths >= p.minMonths && f.childAgeMonths <= p.maxMonths);
          const r = run((s) => addLead(s, { ...f, note: f.note || undefined, stage: "new", programId: program?.id }), { notify: true });
          if (r.ok) onDone();
          else setErr(r.message);
        }}
      >
        <Field label="Tutor" htmlFor="nl-p"><Input id="nl-p" value={f.parentName} onChange={(e) => setF({ ...f, parentName: e.target.value })} /></Field>
        <Field label="Niño(a)" htmlFor="nl-c"><Input id="nl-c" value={f.childName} onChange={(e) => setF({ ...f, childName: e.target.value })} /></Field>
        <Field label="Edad en meses" htmlFor="nl-a"><Input id="nl-a" type="number" min={0} max={72} value={f.childAgeMonths} onChange={(e) => setF({ ...f, childAgeMonths: Number(e.target.value) })} /></Field>
        <Field label="Canal" htmlFor="nl-ch">
          <NativeSelect id="nl-ch" value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value as LeadChannel })}>
            {CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </Field>
        <Field label="Nota" htmlFor="nl-n" className="sm:col-span-2"><Textarea id="nl-n" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
        {err ? <p role="alert" className="text-sm text-danger sm:col-span-2">{err}</p> : null}
        <div className="flex justify-end sm:col-span-2"><Button type="submit">Agregar</Button></div>
      </form>
    </DialogContent>
  );
}
