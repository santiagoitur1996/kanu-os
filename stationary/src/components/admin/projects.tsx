"use client";

import { ArrowRight, Images } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/brand/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PROJECT_STAGES, SHOOTERS, STAFF } from "@/config/studio";
import { datePart, fmt, parseLocal } from "@/lib/dates";
import { galleryMath, setProjectStage, updateProject } from "@/lib/demo/engine";
import { clientName, projectBalance, staffName } from "@/lib/demo/selectors";
import { useAction } from "@/lib/demo/store";
import type { Project, ProjectStage } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn, money } from "@/lib/utils";
import { PageHeader, useAdmin } from "./shell";

export function Projects() {
  const s = useAdmin();
  const run = useAction();
  const now = useNow();
  const [showAll, setShowAll] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const projects = s.projects.filter((p) => !p.cancelled);
  const open = openId ? s.projects.find((p) => p.id === openId) : null;

  return (
    <div>
      <PageHeader
        title="Proyectos"
        description="Pipeline de producción, de la reservación a la entrega final. Al pasar a “Galería publicada” se crea la galería del cliente; su selección actualiza el proyecto al instante."
        actions={<label className="flex items-center gap-2 text-xs text-ink-soft"><Switch checked={showAll} onCheckedChange={setShowAll} aria-label="Mostrar todas las entregas" /> Todas las entregas</label>}
      />
      <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        <div className="grid min-w-[1400px] grid-cols-7 gap-3">
          {PROJECT_STAGES.map((st, idx) => {
            let items = projects.filter((p) => p.stage === st.id).sort((a, b) => (st.id === "delivered" ? b.sessionAt.localeCompare(a.sessionAt) : a.sessionAt.localeCompare(b.sessionAt)));
            const total = items.length;
            if (st.id === "delivered" && !showAll) items = items.slice(0, 6);
            return (
              <section key={st.id} aria-label={st.label} className="flex flex-col border-t-2 border-ink bg-paper/60">
                <header className="flex items-baseline justify-between px-3 py-3">
                  <h2 className="text-[0.78rem] font-semibold">{st.label}</h2>
                  <span className="text-[0.7rem] text-ink-soft tabular">{total}</span>
                </header>
                <ul className="flex flex-col gap-2 px-2 pb-3">
                  {items.map((p) => {
                    const g = s.galleries.find((x) => x.projectId === p.id);
                    const m = g ? galleryMath(s, g) : null;
                    const bal = projectBalance(s, p);
                    const late = p.stage !== "delivered" && parseLocal(p.dueAt) < now;
                    return (
                      <li key={p.id} className="border border-line bg-paper">
                        <button type="button" onClick={() => setOpenId(p.id)} className="block w-full cursor-pointer p-3 text-left">
                          <p className="text-[0.82rem] font-semibold leading-tight">{p.title}</p>
                          <p className="mt-0.5 text-[0.7rem] text-ink-soft">{fmt.short(p.sessionAt)} · {staffName(s, p.owner)}</p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            <Badge tone="neutral">{p.contractedPhotos} fotos{p.extraPhotos ? ` +${p.extraPhotos}` : ""}</Badge>
                            {bal ? <Badge tone="danger">Saldo {money(bal)}</Badge> : null}
                            {late ? <Badge tone="taupe">Vencido</Badge> : null}
                            {m && p.stage !== "delivered" && (p.stage === "published" || p.stage === "selection") ? <Badge tone="olive">{m.selected}/{m.included} elegidas</Badge> : null}
                          </div>
                        </button>
                        {idx < PROJECT_STAGES.length - 1 ? (
                          <button type="button" onClick={() => run((x, n) => setProjectStage(x, p.id, PROJECT_STAGES[idx + 1]!.id, n), { notify: true })} className="flex w-full cursor-pointer items-center justify-between border-t border-line px-3 py-1.5 text-[0.68rem] text-ink-soft transition hover:bg-sand-soft hover:text-ink">
                            {PROJECT_STAGES[idx + 1]!.label} <ArrowRight className="size-3" />
                          </button>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      {open ? <ProjectDialog key={open.id} project={open} onClose={() => setOpenId(null)} /> : null}
    </div>
  );
}

function ProjectDialog({ project: p, onClose }: { project: Project; onClose: () => void }) {
  const s = useAdmin();
  const run = useAction();
  const g = s.galleries.find((x) => x.projectId === p.id);
  const m = g ? galleryMath(s, g) : null;
  const [due, setDue] = useState(datePart(p.dueAt));
  const [contracted, setContracted] = useState(p.contractedPhotos);
  const b = s.bookings.find((x) => x.id === p.bookingId);
  const gl = { draft: "Borrador", published: "Publicada", confirmed: "Selección confirmada", delivered: "Entregada" } as const;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent side="right" title={p.title} description={`${clientName(s, p.clientId)} · ${b?.code ?? ""}`}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Etapa" htmlFor="p-st">
            <NativeSelect id="p-st" value={p.stage} onChange={(e) => run((x, n) => setProjectStage(x, p.id, e.target.value as ProjectStage, n), { notify: true })}>
              {PROJECT_STAGES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Responsable" htmlFor="p-ow">
            <NativeSelect id="p-ow" value={p.owner} onChange={(e) => run((x, n) => updateProject(x, p.id, { owner: e.target.value }, n))}>
              {STAFF.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.role}{SHOOTERS.includes(x.id) ? "" : ""}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Fecha de entrega" htmlFor="p-due"><Input id="p-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} onBlur={() => run((x, n) => updateProject(x, p.id, { dueAt: `${due}T18:00` }, n))} /></Field>
          <Field label="Fotografías contratadas" htmlFor="p-ct"><Input id="p-ct" type="number" min={1} value={contracted} onChange={(e) => setContracted(Number(e.target.value) || 1)} onBlur={() => run((x, n) => updateProject(x, p.id, { contractedPhotos: contracted }, n))} /></Field>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-line py-4 text-sm">
          <div><dt className="text-xs text-ink-soft">Sesión</dt><dd>{fmt.dateTime(p.sessionAt)}</dd></div>
          <div><dt className="text-xs text-ink-soft">Entrega</dt><dd>{fmt.date(p.dueAt)}</dd></div>
          <div><dt className="text-xs text-ink-soft">Fotografías adicionales</dt><dd className="tabular">{p.extraPhotos}{g ? ` (${g.extrasPaid} pagadas)` : ""}</dd></div>
          <div><dt className="text-xs text-ink-soft">Saldo del proyecto</dt><dd className="tabular text-danger">{money(projectBalance(s, p))}</dd></div>
          <div><dt className="text-xs text-ink-soft">Actualizado</dt><dd>{fmt.dateTime(p.updatedAt)}</dd></div>
          <div><dt className="text-xs text-ink-soft">Estado</dt><dd>{PROJECT_STAGES.find((x) => x.id === p.stage)?.label}</dd></div>
        </dl>
        {g && m ? (
          <section className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Galería · {gl[g.status]}</p>
              <span className="text-xs text-ink-soft">{m.selected}/{m.included} elegidas · {g.favorites.length} favoritas</span>
            </div>
            {m.unpaidExtras ? <p className="mt-2 text-xs text-danger">{m.unpaidExtras} adicionales sin pagar ({money(m.due)})</p> : null}
            <div className="mt-3 grid grid-cols-6 gap-1">
              {g.photos.filter((ph) => g.selected.includes(ph.id)).slice(0, 18).map((ph) => <Photo key={ph.id} id={ph.mediaId} ratio={1} label={false} />)}
            </div>
            {!g.selected.length ? <p className="mt-2 text-xs text-ink-soft">El cliente aún no ha seleccionado fotografías.</p> : null}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft"><Images className="size-3.5" /> Se actualiza en tiempo real cuando el cliente elige en su galería.</p>
          </section>
        ) : (
          <p className="mt-6 text-sm text-ink-soft">La galería se crea automáticamente al pasar a “Galería publicada”.</p>
        )}
        <div className="mt-6 flex gap-2">
          <Button asChild variant="outline" size="sm"><Link href={`/admin/clientes#${p.clientId}`}>Expediente</Link></Button>
          {g && g.status === "confirmed" ? <Button size="sm" onClick={() => run((x, n) => setProjectStage(x, p.id, "delivered", n), { notify: true })}>Marcar entrega final</Button> : null}
        </div>
        <p className={cn("mt-4 text-[0.7rem] text-ink-soft")}>Los cambios de etapa generan avisos simulados al cliente (galería publicada, entrega final).</p>
      </DialogContent>
    </Dialog>
  );
}
