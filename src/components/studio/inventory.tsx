"use client";

import { Minus, PackagePlus, Plus } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adjustMaterial, receiveMaterial, setVariantStock } from "@/lib/demo/engine";
import { materialStatus } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import type { Material } from "@/lib/demo/types";
import { cn, usd } from "@/lib/utils";
import { Kpi, StudioLoading, StudioPage } from "./shell";

const CAT: Record<Material["category"], string> = { paper: "Papel", watercolor: "Acuarelas", frame: "Marcos", packaging: "Empaques", supplies: "Insumos" };

export function InventoryAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  const [cat, setCat] = useState<"all" | Material["category"]>("all");
  const [buy, setBuy] = useState<{ id: string; qty: number; mode: "buy" | "count" } | null>(null);
  if (!state) return <StudioLoading />;
  const mats = materialStatus(state);
  const rows = mats.filter((m) => cat === "all" || m.category === cat);
  const value = mats.reduce((t, m) => t + m.onHand * m.unitCostUSD, 0);
  const reservedValue = mats.reduce((t, m) => t + m.reserved * m.unitCostUSD, 0);
  const low = mats.filter((m) => m.low);
  const finished = state.products.flatMap((p) => p.variants.map((v) => ({ p, v })));
  const finishedUnits = finished.reduce((t, x) => t + x.v.stock, 0);
  const finishedValue = finished.reduce((t, x) => t + x.v.stock * x.v.priceUSD, 0);
  const cons = state.consignments.filter((c) => c.qty - c.sold > 0);
  const consUnits = cons.reduce((t, c) => t + c.qty - c.sold, 0);
  const current = buy ? mats.find((m) => m.id === buy.id) : null;

  return (
    <StudioPage title="Inventario">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi label="Valor de materiales" value={usd(value)} hint="A costo" />
        <Kpi label="Materiales reservados" value={usd(reservedValue)} hint="Comprometidos en fichas" />
        <Kpi label="Bajo punto de reorden" value={String(low.length)} hint={low.slice(0, 2).map((m) => m.name).join(", ") || "Todo en orden"} tone={low.length ? "down" : "up"} />
        <Kpi label="Piezas terminadas" value={String(finishedUnits)} hint={`${usd(finishedValue)} a precio público`} />
        <Kpi label="En consignación" value={String(consUnits)} hint={`${new Set(cons.map((c) => c.distributorId)).size} distribuidores`} />
      </div>

      <Tabs defaultValue="materials" className="mt-8">
        <TabsList>
          <TabsTrigger value="materials">Materiales</TabsTrigger>
          <TabsTrigger value="finished">Piezas terminadas</TabsTrigger>
          <TabsTrigger value="consignment">Consignación</TabsTrigger>
        </TabsList>

        <TabsContent value="materials" className="mt-6">
          <div className="mb-4 flex flex-wrap gap-2">
            {(["all", "paper", "watercolor", "frame", "packaging", "supplies"] as const).map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn("cursor-pointer border px-3 py-1.5 text-xs", cat === c ? "border-charcoal bg-charcoal text-ivory" : "border-line-strong text-ink-soft")}>
                {c === "all" ? "Todos" : CAT[c]}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto border border-line bg-ivory">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                  <th className="px-4 py-3 font-medium">Material</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 text-right font-medium">Existencia</th>
                  <th className="px-4 py-3 text-right font-medium">Reservado</th>
                  <th className="px-4 py-3 text-right font-medium">Disponible</th>
                  <th className="px-4 py-3 text-right font-medium">Faltante</th>
                  <th className="px-4 py-3 text-right font-medium">Reorden</th>
                  <th className="px-4 py-3 text-right font-medium">Costo unit.</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id} className="border-b border-line">
                    <td className="px-4 py-3">
                      {m.name}
                      <span className="block text-xs text-ink-soft">{m.supplier}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{CAT[m.category]}</td>
                    <td className="px-4 py-3 text-right tabular">
                      {m.onHand} <span className="text-xs text-ink-soft">{m.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-right tabular text-ink-soft">{m.reserved}</td>
                    <td className="px-4 py-3 text-right tabular">{m.available}</td>
                    <td className={cn("px-4 py-3 text-right tabular", m.shortfall > 0 ? "text-danger" : "text-ink-soft")}>{m.shortfall > 0 ? m.shortfall : "—"}</td>
                    <td className="px-4 py-3 text-right">{m.low ? <Badge tone="danger">Reordenar</Badge> : <span className="text-xs text-ink-soft">{m.reorderPoint}</span>}</td>
                    <td className="px-4 py-3 text-right tabular">${m.unitCostUSD.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="outline" onClick={() => setBuy({ id: m.id, qty: Math.max(m.reorderPoint, Math.ceil(m.shortfall)), mode: "buy" })}>
                          <PackagePlus /> Compra
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setBuy({ id: m.id, qty: m.onHand, mode: "count" })}>
                          Conteo
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink-soft">Los materiales se reservan al crear cada ficha y se consumen al avanzar a la etapa correspondiente (papel e insumos en elaboración, marcos en enmarcado, empaques en empaque). Las compras se asignan automáticamente a fichas con faltante. El sistema impide existencias negativas.</p>
        </TabsContent>

        <TabsContent value="finished" className="mt-6">
          <div className="overflow-x-auto border border-line bg-ivory">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                  <th className="px-4 py-3 font-medium">Pieza</th>
                  <th className="px-4 py-3 font-medium">Variante</th>
                  <th className="px-4 py-3 font-medium">Modalidad</th>
                  <th className="px-4 py-3 text-right font-medium">Precio</th>
                  <th className="px-4 py-3 text-right font-medium">Terminadas</th>
                </tr>
              </thead>
              <tbody>
                {finished
                  .filter((x) => x.p.collectionId !== "bespoke")
                  .map(({ p, v }) => (
                    <tr key={p.id + v.id} className="border-b border-line">
                      <td className="px-4 py-3">{p.name.es}</td>
                      <td className="px-4 py-3 text-ink-soft">{v.label.es}</td>
                      <td className="px-4 py-3">{p.madeToOrder ? <Badge tone="sand">Bajo pedido · {v.leadDays} d</Badge> : <Badge tone="olive">Solo inventario</Badge>}</td>
                      <td className="px-4 py-3 text-right tabular">{usd(v.priceUSD)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button size="icon-sm" variant="ghost" aria-label="Restar pieza" disabled={v.stock <= 0} onClick={() => run((s) => setVariantStock(s, p.id, v.id, v.stock - 1), { notify: true })}>
                            <Minus />
                          </Button>
                          <span className="w-8 text-center tabular">{v.stock}</span>
                          <Button size="icon-sm" variant="ghost" aria-label="Sumar pieza" onClick={() => run((s) => setVariantStock(s, p.id, v.id, v.stock + 1), { notify: true })}>
                            <Plus />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="consignment" className="mt-6">
          <div className="overflow-x-auto border border-line bg-ivory">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                  <th className="px-4 py-3 font-medium">Distribuidor</th>
                  <th className="px-4 py-3 font-medium">Pieza</th>
                  <th className="px-4 py-3 text-right font-medium">Entregadas</th>
                  <th className="px-4 py-3 text-right font-medium">Vendidas</th>
                  <th className="px-4 py-3 text-right font-medium">En piso</th>
                  <th className="px-4 py-3 text-right font-medium">Por liquidar</th>
                </tr>
              </thead>
              <tbody>
                {state.consignments.map((c) => (
                  <tr key={c.id} className="border-b border-line">
                    <td className="px-4 py-3">{state.distributors.find((d) => d.id === c.distributorId)?.name}</td>
                    <td className="px-4 py-3">{state.products.find((p) => p.id === c.productId)?.name.es}</td>
                    <td className="px-4 py-3 text-right tabular">{c.qty}</td>
                    <td className="px-4 py-3 text-right tabular">{c.sold}</td>
                    <td className="px-4 py-3 text-right tabular">{c.qty - c.sold}</td>
                    <td className="px-4 py-3 text-right tabular">{c.sold - c.settled}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink-soft">Gestiona consignaciones y liquidaciones en Distribuidores.</p>
        </TabsContent>
      </Tabs>

      <Dialog open={!!buy} onOpenChange={(o) => !o && setBuy(null)}>
        {buy && current ? (
          <DialogContent title={buy.mode === "buy" ? "Registrar compra" : "Conteo físico"} description={`${current.name} · existencia ${current.onHand} ${current.unit} · reservado ${current.reserved}`}>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                const r = run((s) => (buy.mode === "buy" ? receiveMaterial(s, buy.id, buy.qty) : adjustMaterial(s, buy.id, buy.qty)), { notify: true });
                if (r.ok) setBuy(null);
              }}
            >
              <Field label={buy.mode === "buy" ? `Cantidad recibida (${current.unit})` : `Existencia contada (${current.unit})`} htmlFor="inv-q">
                <Input id="inv-q" type="number" min={0} step="any" value={buy.qty} onChange={(e) => setBuy({ ...buy, qty: Number(e.target.value) })} />
              </Field>
              {buy.mode === "buy" ? <p className="text-xs text-ink-soft">Costo estimado: {usd(buy.qty * current.unitCostUSD)} · Proveedor: {current.supplier}</p> : null}
              <Button type="submit">Guardar</Button>
            </form>
          </DialogContent>
        ) : null}
      </Dialog>
    </StudioPage>
  );
}
