"use client";

import { Check, FileSpreadsheet, PackageOpen, Pause, Play } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { createSettlement, payPending, placeConsignment, setDistributorStatus } from "@/lib/demo/engine";
import { distributorReport } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import { formatDate, usd } from "@/lib/utils";
import { Panel, StudioLoading, StudioPage } from "./shell";

export function TradeAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  const [sel, setSel] = useState<string>("d-umbral");
  const [cons, setCons] = useState<{ productId: string; variantId: string; qty: number } | null>(null);
  if (!state) return <StudioLoading />;
  const dist = state.distributors.find((d) => d.id === sel) ?? state.distributors[0]!;
  const r = distributorReport(state, dist.id);
  const stockable = state.products.filter((p) => p.wholesale && p.variants.some((v) => v.stock > 0));

  return (
    <StudioPage title="Distribuidores · Trade Program">
      <p className="mb-6 max-w-3xl text-sm text-ink-soft">Altas, condiciones, consignación, liquidaciones y reportes por distribuidor. Las condiciones comerciales mostradas son ejemplos hipotéticos. Casa Amariz aparece solo como presencia comercial anunciada en la tienda; no se modelan sus condiciones.</p>
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <Panel title={`Distribuidores · ${state.distributors.length}`}>
          <ul className="space-y-2">
            {state.distributors.map((d) => {
              const rep = distributorReport(state, d.id);
              return (
                <li key={d.id}>
                  <button type="button" onClick={() => setSel(d.id)} aria-current={d.id === dist.id ? "true" : undefined} className={`w-full cursor-pointer border p-3 text-left transition ${d.id === dist.id ? "border-charcoal bg-paper" : "border-line hover:border-line-strong"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg">{d.name}</span>
                      {d.status === "active" ? <Badge tone="olive">Activo</Badge> : d.status === "applied" ? <Badge tone="clay">Solicitud</Badge> : <Badge>Pausa</Badge>}
                    </div>
                    <p className="text-xs text-ink-soft">
                      {d.city}, {d.country} · compras {usd(rep.purchases)}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Panel
            title={`Reporte · ${dist.name}`}
            aside={
              <div className="flex gap-2">
                {dist.status === "applied" ? (
                  <Button size="sm" variant="petrol" onClick={() => run((s) => setDistributorStatus(s, dist.id, "active"), { notify: true })}>
                    <Check /> Aprobar alta
                  </Button>
                ) : dist.status === "active" ? (
                  <Button size="sm" variant="ghost" onClick={() => run((s) => setDistributorStatus(s, dist.id, "paused"), { notify: true })}>
                    <Pause /> Pausar
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => run((s) => setDistributorStatus(s, dist.id, "active"), { notify: true })}>
                    <Play /> Reactivar
                  </Button>
                )}
              </div>
            }
          >
            {dist.message ? <p className="mb-4 border-l-2 border-clay pl-3 text-sm text-ink-soft">“{dist.message}”</p> : null}
            <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
              {[
                ["Descuento mayorista", `${dist.discountPct}%`],
                ["Comisión consignación", `${dist.consignmentCommissionPct}%`],
                ["Pedido mínimo", `${dist.minUnits} pzs · ${usd(dist.minOrderUSD)}`],
                ["Alta", formatDate(dist.since)],
                ["Compras acumuladas", usd(r.purchases)],
                ["Piezas compradas", String(r.units)],
                ["Margen del socio (estimado)", usd(r.marginForPartner)],
                ["Facturas abiertas", usd(r.openInvoices)],
                ["En consignación", `${r.onConsignment} pzs · ${usd(r.consignedValue)}`],
                ["Vendidas en consignación", String(r.soldConsigned)],
                ["Por liquidar (bruto)", usd(r.unsettled)],
                ["Comisiones del socio", usd(r.commissionsEarned)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{k}</dt>
                  <dd className="mt-1 font-display text-xl tabular">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel
              title="Consignación"
              aside={
                dist.status === "active" ? (
                  <Button size="sm" variant="outline" disabled={!stockable.length} onClick={() => setCons({ productId: stockable[0]!.id, variantId: stockable[0]!.variants.find((v) => v.stock > 0)!.id, qty: 1 })}>
                    <PackageOpen /> Enviar piezas
                  </Button>
                ) : null
              }
            >
              <ul className="divide-y divide-line text-sm">
                {state.consignments
                  .filter((c) => c.distributorId === dist.id)
                  .map((c) => (
                    <li key={c.id} className="flex justify-between py-2">
                      <span>
                        {state.products.find((p) => p.id === c.productId)?.name.es}
                        <span className="block text-xs text-ink-soft">{formatDate(c.placedAt)}</span>
                      </span>
                      <span className="text-right text-xs">
                        {c.qty - c.sold} en piso · {c.sold} vendidas
                        <span className="block text-ink-soft">{c.sold - c.settled} por liquidar</span>
                      </span>
                    </li>
                  ))}
                {!state.consignments.some((c) => c.distributorId === dist.id) ? <li className="py-3 text-ink-soft">Sin piezas en consignación.</li> : null}
              </ul>
              <Button size="sm" className="mt-4" disabled={r.unsettled <= 0} onClick={() => run((s) => createSettlement(s, dist.id), { notify: true })}>
                <FileSpreadsheet /> Generar liquidación
              </Button>
            </Panel>
            <Panel title="Liquidaciones">
              <ul className="divide-y divide-line text-sm">
                {r.settlements.map((st) => {
                  const pay = state.payments.find((p) => p.settlementId === st.id);
                  return (
                    <li key={st.id} className="flex items-center justify-between gap-3 py-2">
                      <span>
                        {st.number} · {formatDate(st.createdAt)}
                        <span className="block text-xs text-ink-soft">
                          Bruto {usd(st.grossUSD)} − comisión {usd(st.commissionUSD)}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="tabular">{usd(st.netUSD)}</span>
                        {st.status === "paid" ? (
                          <Badge tone="olive">Cobrada</Badge>
                        ) : pay ? (
                          <Button size="sm" variant="outline" onClick={() => run((s) => payPending(s, pay.id, "studio"), { notify: true })}>
                            Registrar cobro
                          </Button>
                        ) : null}
                      </span>
                    </li>
                  );
                })}
                {!r.settlements.length ? <li className="py-3 text-ink-soft">Sin liquidaciones.</li> : null}
              </ul>
            </Panel>
          </div>

          <Panel title="Pedidos y cotizaciones">
            <ul className="divide-y divide-line text-sm">
              {r.orders.map((o) => (
                <li key={o.id} className="flex justify-between py-2">
                  <span>
                    {o.number} · {formatDate(o.createdAt)} · {o.lines.reduce((t, l) => t + l.qty, 0)} pzs
                  </span>
                  <span className="tabular">{usd(o.totalUSD)}</span>
                </li>
              ))}
              {r.quotes.map((q) => (
                <li key={q.id} className="flex justify-between py-2 text-ink-soft">
                  <span>
                    {q.number} · cotización · {q.status === "sent" ? "enviada" : q.status === "converted" ? "convertida en pedido" : q.status}
                  </span>
                  <span className="tabular">{usd(q.lines.reduce((t, l) => t + l.unitUSD * l.qty, 0))}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <Dialog open={!!cons} onOpenChange={(o) => !o && setCons(null)}>
        {cons ? (
          <DialogContent title={`Consignación · ${dist.name}`} description="Las piezas salen del inventario de piezas terminadas.">
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const res = run((s) => placeConsignment(s, dist.id, cons.productId, cons.variantId, cons.qty), { notify: true });
                if (res.ok) setCons(null);
              }}
            >
              <Field label="Pieza" htmlFor="cs-p">
                <NativeSelect
                  id="cs-p"
                  value={`${cons.productId}:${cons.variantId}`}
                  onChange={(e) => {
                    const [productId, variantId] = e.target.value.split(":");
                    setCons({ ...cons, productId: productId!, variantId: variantId! });
                  }}
                >
                  {stockable.flatMap((p) =>
                    p.variants
                      .filter((v) => v.stock > 0)
                      .map((v) => (
                        <option key={p.id + v.id} value={`${p.id}:${v.id}`}>
                          {p.name.es} · {v.label.es} · {v.stock} disponibles
                        </option>
                      )),
                  )}
                </NativeSelect>
              </Field>
              <Field label="Cantidad" htmlFor="cs-q">
                <Input id="cs-q" type="number" min={1} value={cons.qty} onChange={(e) => setCons({ ...cons, qty: Math.max(1, Math.floor(Number(e.target.value) || 1)) })} />
              </Field>
              <Button type="submit">Registrar envío a consignación</Button>
            </form>
          </DialogContent>
        ) : null}
      </Dialog>
    </StudioPage>
  );
}
