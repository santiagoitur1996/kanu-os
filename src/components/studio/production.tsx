"use client";

import { AlertTriangle, ArrowRight, Clock, FileText, Package, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { SpecSheet } from "@/components/designer/spec-sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { advanceJob, nextStageOf, ROLES, updateJob } from "@/lib/demo/engine";
import { jobLate, STAGE_LABEL, STAGES } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import type { DemoState, ProductionJob } from "@/lib/demo/types";
import { cn, daysBetween, formatDate } from "@/lib/utils";
import { StudioLoading, StudioPage } from "./shell";

function JobSheet({ state, job, onClose }: { state: DemoState; job: ProductionJob | null; onClose: () => void }) {
  const run = useDemoAction();
  if (!job) return null;
  const order = state.orders.find((o) => o.id === job.orderId);
  return (
    <Dialog open={!!job} onOpenChange={(o) => !o && onClose()}>
      <DialogContent title={`Ficha ${job.code}`} description={`${job.title} · ${STAGE_LABEL[job.stage].es}`} className="max-w-3xl">
        {job.design ? (
          <SpecSheet design={job.design} state={state} lang="es" code={job.code} dueDate={job.dueDate} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {job.specs.map((s) => (
                <div key={s.label} className="border-b border-line pb-1.5">
                  <dt className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{s.label}</dt>
                  <dd className="mt-0.5">{s.value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="eyebrow">Materiales</p>
              <MaterialsTable state={state} job={job} />
            </div>
          </div>
        )}
        {job.design ? (
          <div className="mt-6">
            <p className="eyebrow">Reservas de materiales</p>
            <MaterialsTable state={state} job={job} />
          </div>
        ) : null}
        <div className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
          <Field label="Responsable" htmlFor="j-as">
            <NativeSelect id="j-as" value={job.assignee} onChange={(e) => run((s) => updateJob(s, job.id, { assignee: e.target.value }), { notify: true })}>
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Fecha de entrega" htmlFor="j-due">
            <Input id="j-due" type="date" value={job.dueDate.slice(0, 10)} onChange={(e) => e.target.value && run((s) => updateJob(s, job.id, { dueDate: new Date(`${e.target.value}T12:00:00`).toISOString() }), { notify: true })} />
          </Field>
          <Field label="Horas estimadas" htmlFor="j-h">
            <Input id="j-h" type="number" min={0.5} step={0.5} value={job.estHours} onChange={(e) => run((s) => updateJob(s, job.id, { estHours: Number(e.target.value) }))} />
          </Field>
        </div>
        <div className="mt-6">
          <p className="eyebrow">Historial</p>
          <ol className="mt-2 flex flex-wrap gap-2 text-xs">
            {job.history.map((h, i) => (
              <li key={i} className="border border-line px-2 py-1">
                {STAGE_LABEL[h.stage].es} · {formatDate(h.at, "es", { day: "numeric", month: "short" })}
              </li>
            ))}
          </ol>
        </div>
        {order ? (
          <p className="mt-4 text-xs text-ink-soft">
            Pedido <Link href={`/studio/orders?o=${order.id}`} className="underline">{order.number}</Link> · Ruta: {job.path.map((p) => STAGE_LABEL[p].es).join(" → ")}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function MaterialsTable({ state, job }: { state: DemoState; job: ProductionJob }) {
  return (
    <table className="mt-2 w-full text-sm">
      <tbody>
        {job.materials.map((m) => {
          const mat = state.materials.find((x) => x.id === m.materialId);
          const short = !m.consumed && m.reserved < m.qty;
          return (
            <tr key={m.materialId} className="border-b border-line">
              <td className="py-1.5">{mat?.name}</td>
              <td className="py-1.5 text-right tabular">
                {m.qty} {mat?.unit}
              </td>
              <td className="py-1.5 pl-3 text-right text-xs">{m.consumed ? <Badge tone="neutral">Consumido</Badge> : short ? <Badge tone="danger">Falta {Math.round((m.qty - m.reserved) * 100) / 100}</Badge> : <Badge tone="olive">Reservado</Badge>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function ProductionBoard() {
  const state = useDemo();
  const run = useDemoAction();
  const [open, setOpen] = useState<string | null>(null);
  const [who, setWho] = useState("all");
  const [showDelivered, setShowDelivered] = useState(false);
  if (!state) return <StudioLoading />;
  const now = new Date();
  const jobs = state.jobs.filter((j) => (who === "all" || j.assignee === who) && (showDelivered || j.stage !== "delivered" || daysBetween(j.history[j.history.length - 1]!.at, now) < 10));
  const columns = STAGES;
  const selected = state.jobs.find((j) => j.id === open) ?? null;
  const late = state.jobs.filter((j) => jobLate(j, now)).length;
  const shortages = state.jobs.filter((j) => j.materials.some((m) => !m.consumed && m.reserved < m.qty)).length;

  return (
    <StudioPage
      title="Producción"
      actions={
        <div className="flex items-center gap-3">
          <NativeSelect aria-label="Responsable" value={who} onChange={(e) => setWho(e.target.value)} className="w-56">
            <option value="all">Todos los responsables</option>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </NativeSelect>
          <label className="flex items-center gap-2 text-xs text-ink-soft">
            <input type="checkbox" checked={showDelivered} onChange={(e) => setShowDelivered(e.target.checked)} className="accent-[var(--ih-petrol)]" /> Historial completo
          </label>
        </div>
      }
    >
      <div className="mb-6 flex flex-wrap gap-3 text-xs">
        <Badge tone="petrol">{state.jobs.filter((j) => !["shipped", "delivered"].includes(j.stage)).length} piezas activas</Badge>
        {late ? <Badge tone="danger">{late} atrasadas</Badge> : null}
        {shortages ? <Badge tone="clay">{shortages} con faltante de material</Badge> : null}
        <span className="text-ink-soft">Avanzar una ficha actualiza el portal de clientes, consume materiales en la etapa correspondiente y bloquea envíos con saldo pendiente o sin aprobación.</span>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        <div className="grid min-w-[1700px] grid-cols-8 gap-3">
          {columns.map((col) => {
            const items = jobs.filter((j) => j.stage === col).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
            return (
              <section key={col} aria-label={STAGE_LABEL[col].es} className="flex min-h-[60vh] flex-col bg-sand-soft/50">
                <header className="flex items-center justify-between border-b border-line px-3 py-3">
                  <h2 className="text-[0.7rem] font-semibold uppercase tracking-[0.14em]">{STAGE_LABEL[col].es}</h2>
                  <span className="text-xs tabular text-ink-soft">{items.length}</span>
                </header>
                <ul className="flex-1 space-y-2 p-2">
                  {items.map((j) => {
                    const order = state.orders.find((o) => o.id === j.orderId);
                    const customer = state.customers.find((c) => c.id === order?.customerId);
                    const next = nextStageOf(j);
                    const isLate = jobLate(j, now);
                    const short = j.materials.some((m) => !m.consumed && m.reserved < m.qty);
                    const blocked = j.stage === "approval" && order?.approval !== "approved";
                    return (
                      <li key={j.id} className={cn("border bg-ivory p-3 text-xs shadow-[0_1px_0_rgba(41,40,36,.04)]", isLate ? "border-danger/40" : "border-line")}>
                        <div className="flex items-start gap-2">
                          {j.design ? (
                            <div className="w-10 shrink-0">
                              <Artwork design={j.design} />
                            </div>
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[0.62rem] text-ink-soft">{j.code}</p>
                            <p className="mt-0.5 font-display text-[1.05rem] leading-tight">{j.title}</p>
                            <p className="mt-0.5 truncate text-ink-soft">{customer?.company ?? customer?.name}</p>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {order?.channel === "trade" ? <Badge tone="navy">B2B</Badge> : null}
                          {j.design ? <Badge tone="clay">Bespoke</Badge> : null}
                          {j.qty > 1 ? <Badge tone="outline">×{j.qty}</Badge> : null}
                          {blocked ? <Badge tone="clay">Espera cliente</Badge> : null}
                          {short ? (
                            <Badge tone="danger">
                              <AlertTriangle /> Material
                            </Badge>
                          ) : null}
                        </div>
                        <dl className="mt-2 space-y-0.5 text-ink-soft">
                          <div className="flex items-center gap-1.5">
                            <UserRound className="size-3" /> {j.assignee}
                          </div>
                          <div className={cn("flex items-center gap-1.5", isLate && "text-danger")}>
                            <Clock className="size-3" /> {j.estHours} h · {formatDate(j.dueDate, "es", { day: "numeric", month: "short" })}
                            {isLate ? " · atrasada" : ""}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Package className="size-3" /> {j.materials.length} materiales
                          </div>
                        </dl>
                        <div className="mt-3 grid gap-1.5">
                          {next ? (
                            <Button size="sm" variant={blocked ? "outline" : "default"} className="h-7 w-full justify-between px-2.5 text-[0.62rem] tracking-[0.08em]" onClick={() => run((s) => advanceJob(s, j.id), { notify: true })} title={`Avanzar a ${STAGE_LABEL[next].es}`}>
                              <span className="truncate">{STAGE_LABEL[next].es}</span> <ArrowRight />
                            </Button>
                          ) : null}
                          <Button size="sm" variant="ghost" className="h-7 w-full justify-start px-2 text-[0.62rem] tracking-[0.08em]" onClick={() => setOpen(j.id)} aria-label={`Ficha ${j.code}`}>
                            <FileText /> Ficha de producción
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      <JobSheet state={state} job={selected} onClose={() => setOpen(null)} />
    </StudioPage>
  );
}
