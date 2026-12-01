"use client";

import { FileText, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Photo } from "@/components/brand/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/input";
import { ContractText } from "@/components/portal/shared";
import { fmt } from "@/lib/dates";
import { bookingBalance, galleryMath, updateClient } from "@/lib/demo/engine";
import { bookingLabel, clientStats } from "@/lib/demo/selectors";
import { useAction } from "@/lib/demo/store";
import type { Booking } from "@/lib/demo/types";
import { cn, initials, money } from "@/lib/utils";
import { PageHeader, useAdmin } from "./shell";

export function Clients() {
  const s = useAdmin();
  const run = useAction();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [contract, setContract] = useState<Booking | null>(null);

  useEffect(() => {
    const h = window.location.hash.slice(1);
    // Selección inicial desde la URL (#cliente).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (h) setSel(h);
  }, []);

  const list = s.clients
    .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.tags.join(" ").toLowerCase().includes(q.toLowerCase()))
    .map((c) => ({ c, st: clientStats(s, c.id) }))
    .sort((a, b) => b.st.lifetime - a.st.lifetime);
  const current = list.find((x) => x.c.id === sel) ?? list[0];

  return (
    <div>
      <PageHeader title="Clientes" description="Expedientes ficticios: historial de sesiones, pagos, contratos, preferencias y galerías." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="border border-line bg-paper">
          <div className="relative border-b border-line p-3">
            <Search className="absolute left-6 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o etiqueta" className="pl-9" aria-label="Buscar clientes" />
          </div>
          <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
            {list.map(({ c, st }) => (
              <li key={c.id}>
                <button type="button" onClick={() => { setSel(c.id); window.history.replaceState(null, "", `#${c.id}`); }} className={cn("flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition", current?.c.id === c.id ? "bg-sand-soft" : "hover:bg-ivory")}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[0.7rem] font-semibold text-ivory">{initials(c.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{c.name}</span>
                    <span className="block text-xs text-ink-soft">{st.bookings.filter((b) => b.status !== "cancelled").length} sesiones · {money(st.lifetime)}</span>
                  </span>
                  {st.balance ? <span className="size-1.5 rounded-full bg-danger" title="Saldo pendiente" /> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {current ? (
          <div className="min-w-0 space-y-6">
            <section className="border border-line bg-paper p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-4xl">{current.c.name}</h2>
                  <p className="mt-1 text-sm text-ink-soft">{current.c.email} · {current.c.phone} · origen: {current.c.source}</p>
                  <div className="mt-3 flex flex-wrap gap-1">{current.c.tags.map((t) => <Badge key={t} tone="sand">{t}</Badge>)}</div>
                </div>
                <dl className="grid grid-cols-2 gap-6 text-right">
                  <div><dt className="text-xs text-ink-soft">Valor histórico</dt><dd className="font-display text-3xl tabular">{money(current.st.lifetime)}</dd></div>
                  <div><dt className="text-xs text-ink-soft">Saldo</dt><dd className={cn("font-display text-3xl tabular", current.st.balance && "text-danger")}>{money(current.st.balance)}</dd></div>
                </dl>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Field label="Preferencias" htmlFor="c-pref">
                  <Textarea key={`p-${current.c.id}`} id="c-pref" defaultValue={current.c.preferences} onBlur={(e) => run((st) => updateClient(st, current.c.id, { preferences: e.target.value }))} />
                </Field>
                <Field label="Notas internas" htmlFor="c-notes">
                  <Textarea key={`n-${current.c.id}`} id="c-notes" defaultValue={current.c.notes} onBlur={(e) => run((st) => updateClient(st, current.c.id, { notes: e.target.value }))} />
                </Field>
              </div>
            </section>

            <section className="border border-line bg-paper">
              <h3 className="border-b border-line px-5 py-3.5 text-sm font-semibold">Historial de sesiones y contratos</h3>
              <ul className="divide-y divide-line">
                {[...current.st.bookings].sort((a, b) => b.start.localeCompare(a.start)).map((b) => {
                  const bal = bookingBalance(s, b);
                  return (
                    <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                      <span className="w-28 tabular text-ink-soft">{fmt.date(b.start)}</span>
                      <span className="min-w-40 flex-1">{bookingLabel(s, b)} <span className="text-xs text-ink-soft">· {b.code}</span></span>
                      <Badge tone={b.status === "cancelled" ? "danger" : b.status === "completed" ? "sand" : "success"}>{b.status === "cancelled" ? "Cancelada" : b.status === "completed" ? "Realizada" : "Confirmada"}</Badge>
                      <span className="w-24 text-right tabular">{money(b.total)}</span>
                      <span className={cn("w-24 text-right text-xs tabular", bal ? "text-danger" : "text-ink-soft")}>{bal ? `Saldo ${money(bal)}` : "Sin saldo"}</span>
                      <Button size="sm" variant="ghost" onClick={() => setContract(b)} aria-label={`Contrato ${b.code}`}><FileText /> {b.contractSignedAt ? "Firmado" : "Pendiente"}</Button>
                    </li>
                  );
                })}
                {!current.st.bookings.length ? <li className="px-5 py-4 text-sm text-ink-soft">Sin sesiones.</li> : null}
              </ul>
            </section>

            <div className="grid gap-6 xl:grid-cols-2">
              <section className="border border-line bg-paper">
                <h3 className="border-b border-line px-5 py-3.5 text-sm font-semibold">Galerías</h3>
                <ul className="divide-y divide-line">
                  {current.st.galleries.map((g) => {
                    const m = galleryMath(s, g);
                    return (
                      <li key={g.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                        <Photo id={g.coverMediaId} ratio={1} label={false} className="w-12 shrink-0" />
                        <span className="flex-1"><span className="block font-semibold">{g.title}</span><span className="text-xs text-ink-soft">{m.selected}/{m.included} elegidas · {g.favorites.length} favoritas · {g.extrasPaid} extras pagadas</span></span>
                        <Badge tone="outline">{{ draft: "Borrador", published: "Publicada", confirmed: "Confirmada", delivered: "Entregada" }[g.status]}</Badge>
                      </li>
                    );
                  })}
                  {!current.st.galleries.length ? <li className="px-5 py-4 text-sm text-ink-soft">Sin galerías activas.</li> : null}
                </ul>
              </section>
              <section className="border border-line bg-paper">
                <h3 className="border-b border-line px-5 py-3.5 text-sm font-semibold">Pagos</h3>
                <ul className="max-h-72 divide-y divide-line overflow-y-auto">
                  {s.payments.filter((p) => p.clientId === current.c.id).sort((a, b) => b.at.localeCompare(a.at)).map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                      <span className="min-w-0"><span className="block truncate">{p.note}</span><span className="text-xs text-ink-soft">{fmt.date(p.at)} · {p.method}</span></span>
                      <span className={cn("tabular", p.status === "declined" && "text-danger line-through", p.amount < 0 && "text-olive")}>{money(p.amount)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm"><Link href="/admin/agenda">Agendar sesión</Link></Button>
            </div>
          </div>
        ) : null}
      </div>

      <Dialog open={!!contract} onOpenChange={(o) => !o && setContract(null)}>
        {contract ? (
          <DialogContent title={`Contrato ${contract.code}`} description={contract.contractSignedAt ? `Aceptado el ${fmt.dateTime(contract.contractSignedAt)}` : "Pendiente de aceptación por el cliente"}>
            <ContractText s={s} booking={contract} />
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
