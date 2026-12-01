"use client";

import { GripVertical, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { LEAD_STAGES } from "@/config/studio";
import { relativeTime } from "@/lib/dates";
import { deleteLead, moveLead, upsertLead } from "@/lib/demo/engine";
import { useAction } from "@/lib/demo/store";
import type { Lead, LeadStage } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn, compactMoney, money } from "@/lib/utils";
import { PageHeader, useAdmin } from "./shell";

const SOURCES: Lead["source"][] = ["Instagram", "Recomendación", "Sitio web", "Google", "Evento"];
type Draft = Omit<Lead, "id" | "createdAt" | "updatedAt"> & { id?: string };

export function Crm() {
  const s = useAdmin();
  const run = useAction();
  const now = useNow();
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<LeadStage | null>(null);
  const [edit, setEdit] = useState<Draft | null>(null);
  const svc = (id: string) => s.catalog.services.find((x) => x.id === id)?.name ?? "—";
  const open = s.leads.filter((l) => l.stage !== "lost" && l.stage !== "booked" && l.stage !== "recurring");
  const won = s.leads.filter((l) => l.stage === "booked" || l.stage === "recurring").length;
  const lost = s.leads.filter((l) => l.stage === "lost").length;

  return (
    <div>
      <PageHeader
        title="CRM"
        description="Arrastra las tarjetas entre etapas (o usa el selector en cada tarjeta). Las reservaciones del portal y los formularios del sitio llegan aquí automáticamente."
        actions={<Button onClick={() => setEdit({ name: "", serviceId: s.catalog.services[0]!.id, stage: "new", value: 0, source: "Instagram", note: "" })}><Plus /> Nuevo prospecto</Button>}
      />
      <div className="mb-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <span><span className="font-display text-2xl tabular">{open.length}</span> <span className="text-ink-soft">abiertos · {money(open.reduce((a, l) => a + l.value, 0))} en negociación</span></span>
        <span><span className="font-display text-2xl tabular">{won + lost ? Math.round((won / (won + lost)) * 100) : 0}%</span> <span className="text-ink-soft">tasa de cierre</span></span>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        <div className="grid min-w-[1200px] grid-cols-6 gap-3">
          {LEAD_STAGES.map((st) => {
            const items = s.leads.filter((l) => l.stage === st.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
            return (
              <section
                key={st.id}
                aria-label={st.label}
                onDragOver={(e) => { e.preventDefault(); setOver(st.id); }}
                onDragLeave={() => setOver((o) => (o === st.id ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  if (drag) run((x, n) => moveLead(x, drag, st.id, n));
                  setDrag(null);
                  setOver(null);
                }}
                className={cn("flex min-h-[60vh] flex-col border-t-2 bg-paper/60 transition", st.id === "lost" ? "border-taupe" : st.id === "booked" || st.id === "recurring" ? "border-olive" : "border-ink", over === st.id && "bg-sand-soft")}
              >
                <header className="flex items-baseline justify-between px-3 py-3">
                  <h2 className="text-[0.78rem] font-semibold">{st.label}</h2>
                  <span className="text-[0.7rem] text-ink-soft tabular">{items.length} · {compactMoney(items.reduce((a, l) => a + l.value, 0))}</span>
                </header>
                <ul className="flex flex-1 flex-col gap-2 px-2 pb-3">
                  {items.map((l) => (
                    <li
                      key={l.id}
                      draggable
                      onDragStart={() => setDrag(l.id)}
                      onDragEnd={() => setDrag(null)}
                      className={cn("group border border-line bg-paper p-3 shadow-[0_1px_0_rgba(37,37,34,0.04)] transition", drag === l.id && "opacity-40")}
                    >
                      <div className="flex items-start gap-1.5">
                        <GripVertical className="mt-0.5 size-3.5 shrink-0 cursor-grab text-ink/25" aria-hidden />
                        <button type="button" onClick={() => setEdit({ ...l })} className="min-w-0 flex-1 cursor-pointer text-left">
                          <p className="truncate text-[0.82rem] font-semibold">{l.name}</p>
                          <p className="truncate text-[0.72rem] text-ink-soft">{svc(l.serviceId)}</p>
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between pl-5">
                        <span className="text-[0.78rem] tabular">{l.value ? money(l.value) : "—"}</span>
                        <Badge tone="neutral">{l.source}</Badge>
                      </div>
                      {l.note ? <p className="mt-2 line-clamp-2 pl-5 text-[0.7rem] text-ink-soft">{l.note}</p> : null}
                      <div className="mt-2 flex items-center justify-between pl-5">
                        <span className="text-[0.65rem] text-ink-soft/80">{relativeTime(l.updatedAt, now)}</span>
                        <select
                          aria-label={`Mover ${l.name}`}
                          value={l.stage}
                          onChange={(e) => run((x, n) => moveLead(x, l.id, e.target.value as LeadStage, n))}
                          className="cursor-pointer bg-transparent text-[0.65rem] text-ink-soft outline-none"
                        >
                          {LEAD_STAGES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                        </select>
                      </div>
                      {l.clientId ? <Link href={`/admin/clientes#${l.clientId}`} className="mt-1 block pl-5 text-[0.65rem] text-olive hover:underline">Ver expediente</Link> : null}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        {edit ? (
          <DialogContent title={edit.id ? "Editar prospecto" : "Nuevo prospecto"}>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!edit.name.trim()) return;
                run((x, n) => upsertLead(x, edit, n), { notify: true });
                setEdit(null);
              }}
            >
              <Field label="Nombre" htmlFor="l-name"><Input id="l-name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Servicio" htmlFor="l-svc">
                  <NativeSelect id="l-svc" value={edit.serviceId} onChange={(e) => setEdit({ ...edit, serviceId: e.target.value })}>
                    {s.catalog.services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </NativeSelect>
                </Field>
                <Field label="Valor estimado" htmlFor="l-val"><Input id="l-val" type="number" min={0} value={edit.value} onChange={(e) => setEdit({ ...edit, value: Number(e.target.value) || 0 })} /></Field>
                <Field label="Etapa" htmlFor="l-st">
                  <NativeSelect id="l-st" value={edit.stage} onChange={(e) => setEdit({ ...edit, stage: e.target.value as LeadStage })}>
                    {LEAD_STAGES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </NativeSelect>
                </Field>
                <Field label="Origen" htmlFor="l-src">
                  <NativeSelect id="l-src" value={edit.source} onChange={(e) => setEdit({ ...edit, source: e.target.value as Lead["source"] })}>
                    {SOURCES.map((o) => <option key={o}>{o}</option>)}
                  </NativeSelect>
                </Field>
              </div>
              <Field label="Notas" htmlFor="l-note"><Textarea id="l-note" value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></Field>
              <div className="flex justify-between gap-2 pt-2">
                {edit.id ? <Button type="button" variant="ghost" className="text-danger" onClick={() => { run((x) => deleteLead(x, edit.id!), { notify: true }); setEdit(null); }}><Trash2 /> Eliminar</Button> : <span />}
                <Button type="submit">Guardar</Button>
              </div>
            </form>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
