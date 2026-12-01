"use client";

import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { COUNTRIES } from "@/lib/demo/commerce";
import { addCustomer, updateCustomer } from "@/lib/demo/engine";
import { orderSalesUSD } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import type { Customer, CustomerType } from "@/lib/demo/types";
import { cn, formatDate, initials, usd } from "@/lib/utils";
import { StudioLoading, StudioPage } from "./shell";

export const TYPE_LABEL: Record<CustomerType, string> = {
  individual: "Particular",
  prospect: "Prospecto",
  designer: "Interiorista",
  boutique: "Boutique",
  gallery: "Galería",
  distributor: "Distribuidor",
};
const STAGE: Record<Customer["stage"], string> = { lead: "Nuevo", contacted: "Contactado", proposal: "Propuesta", client: "Cliente" };

export function CrmAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  const [type, setType] = useState<"all" | CustomerType>("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", company: "", type: "prospect" as CustomerType, city: "", country: "MX", email: "", notes: "" });
  if (!state) return <StudioLoading />;
  const stats = (id: string) => {
    const orders = state.orders.filter((o) => o.customerId === id);
    return { count: orders.length, ltv: orders.reduce((t, o) => t + orderSalesUSD(o), 0), last: orders[0]?.createdAt };
  };
  const rows = state.customers.filter((c) => (type === "all" || c.type === type) && (!q.trim() || `${c.name} ${c.company ?? ""} ${c.city}`.toLowerCase().includes(q.trim().toLowerCase())));
  const selected = state.customers.find((c) => c.id === sel);
  const pipeline = (["lead", "contacted", "proposal", "client"] as const).map((s) => ({ s, n: state.customers.filter((c) => c.stage === s && c.type !== "individual").length }));

  return (
    <StudioPage
      title="CRM"
      actions={
        <Button onClick={() => setAdding(true)}>
          <Plus /> Nuevo contacto
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        {pipeline.map((p) => (
          <div key={p.s} className="bg-ivory p-4">
            <p className="eyebrow">{STAGE[p.s]}</p>
            <p className="mt-2 font-display text-3xl tabular">{p.n}</p>
            <p className="text-xs text-ink-soft">B2B y prospectos</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(["all", "individual", "prospect", "designer", "boutique", "gallery", "distributor"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={cn("cursor-pointer border px-3 py-1.5 text-xs", type === t ? "border-charcoal bg-charcoal text-ivory" : "border-line-strong text-ink-soft")}>
            {t === "all" ? "Todos" : TYPE_LABEL[t]} · {t === "all" ? state.customers.length : state.customers.filter((c) => c.type === t).length}
          </button>
        ))}
        <div className="relative ml-auto w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar contacto" className="pl-9" aria-label="Buscar contacto" />
        </div>
      </div>
      <div className="mt-4 overflow-x-auto border border-line bg-ivory">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
              <th className="px-4 py-3 font-medium">Contacto</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Ubicación</th>
              <th className="px-4 py-3 font-medium">Origen</th>
              <th className="px-4 py-3 font-medium">Etapa</th>
              <th className="px-4 py-3 text-right font-medium">Pedidos</th>
              <th className="px-4 py-3 text-right font-medium">Valor</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const st = stats(c.id);
              return (
                <tr key={c.id} className="cursor-pointer border-b border-line hover:bg-sand-soft/50" onClick={() => setSel(c.id)}>
                  <td className="px-4 py-3">
                    <button type="button" className="flex cursor-pointer items-center gap-3 text-left" onClick={() => setSel(c.id)}>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sand-soft text-xs">{initials(c.company ?? c.name)}</span>
                      <span>
                        {c.company ?? c.name}
                        <span className="block text-xs text-ink-soft">{c.company ? c.name : c.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={c.type === "distributor" ? "navy" : c.type === "prospect" ? "clay" : c.type === "individual" ? "neutral" : "petrol"}>{TYPE_LABEL[c.type]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {c.city}, {c.country}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{c.source}</td>
                  <td className="px-4 py-3">{STAGE[c.stage]}</td>
                  <td className="px-4 py-3 text-right tabular">{st.count}</td>
                  <td className="px-4 py-3 text-right tabular">{st.ltv ? usd(st.ltv) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSel(null)}>
        {selected ? (
          <DialogContent side="right" title={selected.company ?? selected.name} description={`${TYPE_LABEL[selected.type]} · ${selected.city}, ${selected.country}`}>
            <div className="space-y-6 text-sm">
              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="eyebrow">Correo</dt>
                  <dd className="mt-1 break-all">{selected.email}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Origen</dt>
                  <dd className="mt-1">{selected.source}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Valor acumulado</dt>
                  <dd className="mt-1 font-display text-2xl tabular">{usd(stats(selected.id).ltv)}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Último pedido</dt>
                  <dd className="mt-1">{stats(selected.id).last ? formatDate(stats(selected.id).last!) : "—"}</dd>
                </div>
              </dl>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Tipo" htmlFor="crm-t">
                  <NativeSelect id="crm-t" value={selected.type} onChange={(e) => run((s) => updateCustomer(s, selected.id, { type: e.target.value as CustomerType }), { notify: true })}>
                    {Object.entries(TYPE_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field label="Etapa" htmlFor="crm-s">
                  <NativeSelect id="crm-s" value={selected.stage} onChange={(e) => run((s) => updateCustomer(s, selected.id, { stage: e.target.value as Customer["stage"] }), { notify: true })}>
                    {Object.entries(STAGE).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
              <Field label="Notas" htmlFor="crm-n">
                <Textarea id="crm-n" defaultValue={selected.notes} onBlur={(e) => e.target.value !== selected.notes && run((s) => updateCustomer(s, selected.id, { notes: e.target.value }), { notify: true, success: "Notas guardadas" })} />
              </Field>
              <div>
                <p className="eyebrow">Pedidos</p>
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {state.orders
                    .filter((o) => o.customerId === selected.id)
                    .map((o) => (
                      <li key={o.id} className="flex justify-between py-2">
                        <span>
                          {o.number} · {formatDate(o.createdAt)}
                        </span>
                        <span className="tabular">{usd(orderSalesUSD(o))}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent title="Nuevo contacto" description="Particulares, prospectos, interioristas, boutiques, galerías o distribuidores.">
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const r = run((s) => addCustomer(s, { name: draft.name, company: draft.company || undefined, type: draft.type, city: draft.city, country: draft.country, email: draft.email || "contacto@example.com", source: "Captura manual", stage: draft.type === "individual" ? "client" : "lead", notes: draft.notes }), { notify: true });
              if (r.ok) {
                setAdding(false);
                setDraft({ name: "", company: "", type: "prospect", city: "", country: "MX", email: "", notes: "" });
              }
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre" htmlFor="n-name">
                <Input id="n-name" required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </Field>
              <Field label="Empresa" htmlFor="n-co">
                <Input id="n-co" value={draft.company} onChange={(e) => setDraft({ ...draft, company: e.target.value })} />
              </Field>
              <Field label="Tipo" htmlFor="n-type">
                <NativeSelect id="n-type" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as CustomerType })}>
                  {Object.entries(TYPE_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Correo (ficticio)" htmlFor="n-mail">
                <Input id="n-mail" type="email" value={draft.email} placeholder="nombre@example.com" onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              </Field>
              <Field label="Ciudad" htmlFor="n-city">
                <Input id="n-city" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
              </Field>
              <Field label="País" htmlFor="n-country">
                <NativeSelect id="n-country" value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value })}>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name.es}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <Field label="Notas" htmlFor="n-notes">
              <Textarea id="n-notes" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </Field>
            <Button type="submit">Guardar contacto</Button>
          </form>
        </DialogContent>
      </Dialog>
    </StudioPage>
  );
}
