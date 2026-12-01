"use client";

import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { MediaImage } from "@/components/brand/media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FRAMES } from "@/lib/demo/art";
import { togglePromo, upsertCollection, upsertProduct } from "@/lib/demo/engine";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import type { Collection, FrameId, Product } from "@/lib/demo/types";
import { cn, uid, usd } from "@/lib/utils";
import { StudioLoading, StudioPage } from "./shell";

function blankProduct(collectionId: string): Product {
  return {
    id: uid("p"),
    slug: "",
    name: { en: "", es: "" },
    collectionId,
    description: { en: "", es: "" },
    priceSource: "hypothetical",
    madeToOrder: true,
    variants: [{ id: "m", label: { en: "30 × 30 cm", es: "30 × 30 cm" }, widthCm: 30, heightCm: 30, depthCm: 4, priceUSD: 95, stock: 0, leadDays: 14, hypothetical: true }],
    frames: ["oak", "white"],
    laborHours: 3,
    bom: [
      { materialId: "m-paper-300", qty: 3 },
      { materialId: "m-cotton-38", qty: 1 },
      { materialId: "m-box-m", qty: 1 },
      { materialId: "m-tissue", qty: 2 },
    ],
    motif: "circles",
    paletteId: "sand-dune",
    media: ["dimensional-01"],
    published: false,
    featured: false,
    wholesale: true,
  };
}

function ProductEditor({ initial, open, onOpenChange }: { initial: Product; open: boolean; onOpenChange: (o: boolean) => void }) {
  const state = useDemo()!;
  const run = useDemoAction();
  const [p, setP] = useState<Product>(initial);
  const set = (patch: Partial<Product>) => setP((cur) => ({ ...cur, ...patch }));
  const setV = (i: number, patch: Partial<Product["variants"][number]>) => setP((cur) => ({ ...cur, variants: cur.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent side="right" title={initial.name.es || "Nuevo producto"} description="Los cambios se reflejan de inmediato en la tienda y el Trade Portal." className="max-w-2xl">
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            const slug = p.slug || p.name.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || p.id;
            const r = run((s) => upsertProduct(s, { ...p, slug }), { notify: true });
            if (r.ok) onOpenChange(false);
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre (ES)" htmlFor="pe-es">
              <Input id="pe-es" value={p.name.es} onChange={(e) => set({ name: { ...p.name, es: e.target.value } })} />
            </Field>
            <Field label="Name (EN)" htmlFor="pe-en">
              <Input id="pe-en" value={p.name.en} onChange={(e) => set({ name: { ...p.name, en: e.target.value } })} />
            </Field>
            <Field label="Colección" htmlFor="pe-col">
              <NativeSelect id="pe-col" value={p.collectionId} onChange={(e) => set({ collectionId: e.target.value })}>
                {state.collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.es}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Origen del precio" htmlFor="pe-src">
              <NativeSelect id="pe-src" value={p.priceSource} onChange={(e) => set({ priceSource: e.target.value as Product["priceSource"] })}>
                <option value="etsy-reference">Referencia Etsy (por validar)</option>
                <option value="hypothetical">Hipotético</option>
              </NativeSelect>
            </Field>
            <Field label="Descripción (ES)" htmlFor="pe-des" className="sm:col-span-2">
              <Textarea id="pe-des" value={p.description.es} onChange={(e) => set({ description: { ...p.description, es: e.target.value } })} />
            </Field>
            <Field label="Description (EN)" htmlFor="pe-den" className="sm:col-span-2">
              <Textarea id="pe-den" value={p.description.en} onChange={(e) => set({ description: { ...p.description, en: e.target.value } })} />
            </Field>
            <Field label="Horas de elaboración por pieza" htmlFor="pe-h">
              <Input id="pe-h" type="number" min={0.5} step={0.5} value={p.laborHours} onChange={(e) => set({ laborHours: Number(e.target.value) })} />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["published", "Publicado en tienda"],
                ["madeToOrder", "Disponible bajo pedido"],
                ["featured", "Destacado en home"],
                ["wholesale", "Disponible para mayoreo"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center justify-between border border-line px-3 py-2 text-sm">
                {label}
                <Switch checked={p[k]} onCheckedChange={(v) => set({ [k]: v } as Partial<Product>)} aria-label={label} />
              </label>
            ))}
          </div>

          <div>
            <p className="eyebrow">Marcos disponibles (el primero va incluido)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {FRAMES.map((f) => {
                const on = p.frames.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ frames: on ? p.frames.filter((x) => x !== f.id) : [...p.frames, f.id as FrameId] })}
                    className={cn("flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-xs", on ? "border-charcoal" : "border-line text-ink-soft")}
                  >
                    <span className="size-3 border border-charcoal/20" style={{ background: f.id === "none" ? "transparent" : f.color }} /> {f.name.es}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="eyebrow">Variantes, dimensiones, precio, inventario y tiempo</p>
              <Button type="button" size="sm" variant="outline" onClick={() => set({ variants: [...p.variants, { id: uid("v"), label: { en: "50 × 50 cm", es: "50 × 50 cm" }, widthCm: 50, heightCm: 50, depthCm: 5, priceUSD: 180, stock: 0, leadDays: 21, hypothetical: true }] })}>
                <Plus /> Variante
              </Button>
            </div>
            <div className="mt-3 space-y-3">
              {p.variants.map((v, i) => (
                <div key={v.id} className="grid grid-cols-2 gap-2 border border-line p-3 sm:grid-cols-[1.4fr_repeat(6,minmax(0,1fr))_auto]">
                  <Input aria-label="Etiqueta" value={v.label.es} onChange={(e) => setV(i, { label: { es: e.target.value, en: e.target.value } })} className="col-span-2 sm:col-span-1" />
                  <Input aria-label="Ancho cm" type="number" value={v.widthCm} onChange={(e) => setV(i, { widthCm: Number(e.target.value) })} title="Ancho" />
                  <Input aria-label="Alto cm" type="number" value={v.heightCm} onChange={(e) => setV(i, { heightCm: Number(e.target.value) })} title="Alto" />
                  <Input aria-label="Fondo cm" type="number" value={v.depthCm} onChange={(e) => setV(i, { depthCm: Number(e.target.value) })} title="Fondo" />
                  <Input aria-label="Precio USD" type="number" value={v.priceUSD} onChange={(e) => setV(i, { priceUSD: Number(e.target.value) })} title="Precio USD" />
                  <Input aria-label="Piezas terminadas" type="number" min={0} value={v.stock} onChange={(e) => setV(i, { stock: Math.max(0, Math.floor(Number(e.target.value))) })} title="Terminadas" />
                  <Input aria-label="Días de elaboración" type="number" min={1} value={v.leadDays} onChange={(e) => setV(i, { leadDays: Number(e.target.value) })} title="Días" />
                  <Button type="button" variant="ghost" size="icon" aria-label="Eliminar variante" disabled={p.variants.length === 1} onClick={() => set({ variants: p.variants.filter((_, k) => k !== i) })}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <p className="text-[0.68rem] text-ink-soft">Columnas: etiqueta · ancho · alto · fondo (cm) · precio USD · piezas terminadas · días de elaboración.</p>
            </div>
          </div>
          <Button type="submit" size="lg">
            Guardar producto
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CollectionEditor({ c, onDone }: { c: Collection; onDone: () => void }) {
  const run = useDemoAction();
  const [v, setV] = useState(c);
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const r = run((s) => upsertCollection(s, v), { notify: true });
        if (r.ok) onDone();
      }}
    >
      <Field label="Nombre (ES)" htmlFor="ce-es">
        <Input id="ce-es" value={v.name.es} onChange={(e) => setV({ ...v, name: { ...v.name, es: e.target.value } })} />
      </Field>
      <Field label="Name (EN)" htmlFor="ce-en">
        <Input id="ce-en" value={v.name.en} onChange={(e) => setV({ ...v, name: { ...v.name, en: e.target.value } })} />
      </Field>
      <Field label="Descripción (ES)" htmlFor="ce-d">
        <Textarea id="ce-d" value={v.description.es} onChange={(e) => setV({ ...v, description: { ...v.description, es: e.target.value } })} />
      </Field>
      <Field label="Orden" htmlFor="ce-o">
        <Input id="ce-o" type="number" value={v.order} onChange={(e) => setV({ ...v, order: Number(e.target.value) })} />
      </Field>
      <Button type="submit">Guardar colección</Button>
    </form>
  );
}

export function CatalogAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  const [editing, setEditing] = useState<Product | null>(null);
  const [col, setCol] = useState<Collection | null>(null);
  const [filter, setFilter] = useState("all");
  if (!state) return <StudioLoading />;
  const rows = state.products.filter((p) => filter === "all" || p.collectionId === filter);
  return (
    <StudioPage
      title="Catálogo"
      actions={
        <Button onClick={() => setEditing(blankProduct(state.collections[0]!.id))}>
          <Plus /> Nuevo producto
        </Button>
      }
    >
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Productos</TabsTrigger>
          <TabsTrigger value="collections">Colecciones</TabsTrigger>
          <TabsTrigger value="promos">Promociones y tarjetas</TabsTrigger>
        </TabsList>
        <TabsContent value="products" className="mt-6">
          <div className="mb-4 flex flex-wrap gap-2">
            {[{ id: "all", name: { es: "Todas" } }, ...state.collections].map((c) => (
              <button key={c.id} type="button" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)} className={cn("cursor-pointer border px-3 py-1.5 text-xs", filter === c.id ? "border-charcoal bg-charcoal text-ivory" : "border-line-strong text-ink-soft")}>
                {c.name.es}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto border border-line bg-ivory">
            <table className="w-full min-w-[960px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Colección</th>
                  <th className="px-4 py-3 font-medium">Variantes</th>
                  <th className="px-4 py-3 font-medium">Precio</th>
                  <th className="px-4 py-3 font-medium">Disponibilidad</th>
                  <th className="px-4 py-3 font-medium">Horas</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const c = state.collections.find((x) => x.id === p.collectionId);
                  return (
                    <tr key={p.id} className="border-b border-line">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <MediaImage mediaKey={p.media[0] ?? ""} tone={c?.tone} motif={p.motif} compact className="aspect-[4/5] w-10 shrink-0" />
                          <span>
                            {p.name.es}
                            <span className="block text-xs text-ink-soft">{p.name.en}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-soft">{c?.name.es}</td>
                      <td className="px-4 py-3 text-xs text-ink-soft">{p.variants.map((v) => `${v.widthCm}×${v.heightCm}`).join(" · ")}</td>
                      <td className="px-4 py-3">
                        <span className="tabular">{p.variants.map((v) => usd(v.priceUSD)).join(" / ")}</span>
                        <span className="block">{p.priceSource === "etsy-reference" ? <Badge tone="sand">Ref. Etsy</Badge> : <Badge tone="clay">Hipotético</Badge>}</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {p.variants.reduce((t, v) => t + v.stock, 0)} terminadas
                        <span className="block text-ink-soft">{p.madeToOrder ? `Bajo pedido ${Math.min(...p.variants.map((v) => v.leadDays))} d` : "Solo inventario"}</span>
                      </td>
                      <td className="px-4 py-3 tabular">{p.laborHours}</td>
                      <td className="px-4 py-3">{p.published ? <Badge tone="olive">Publicado</Badge> : <Badge>Borrador</Badge>}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="icon-sm" variant="ghost" aria-label={p.published ? "Ocultar" : "Publicar"} title={p.published ? "Ocultar de la tienda" : "Publicar"} onClick={() => run((s) => upsertProduct(s, { ...p, published: !p.published }), { notify: true })}>
                            {p.published ? <EyeOff /> : <Eye />}
                          </Button>
                          <Button size="icon-sm" variant="ghost" aria-label="Editar" onClick={() => setEditing(p)}>
                            <Pencil />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>
        <TabsContent value="collections" className="mt-6">
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...state.collections]
              .sort((a, b) => a.order - b.order)
              .map((c) => (
                <li key={c.id} className="border border-line bg-ivory p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl">{c.name.es}</p>
                      <p className="text-xs text-ink-soft">{c.name.en}</p>
                    </div>
                    <Switch checked={c.active} onCheckedChange={(v) => run((s) => upsertCollection(s, { ...c, active: v }), { notify: true })} aria-label={`Activar ${c.name.es}`} />
                  </div>
                  <p className="mt-3 text-sm text-ink-soft">{c.description.es}</p>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span>{state.products.filter((p) => p.collectionId === c.id).length} productos</span>
                    <Button size="sm" variant="ghost" onClick={() => setCol(c)}>
                      <Pencil /> Editar
                    </Button>
                  </div>
                </li>
              ))}
          </ul>
        </TabsContent>
        <TabsContent value="promos" className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="border border-line bg-ivory p-5">
            <p className="eyebrow">Códigos promocionales</p>
            <ul className="mt-3 divide-y divide-line">
              {state.promoCodes.map((p) => (
                <li key={p.code} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span>
                    <span className="font-mono">{p.code}</span>
                    <span className="block text-xs text-ink-soft">
                      {p.description.es} · mínimo ${p.minUSD}
                    </span>
                  </span>
                  <Switch checked={p.active} onCheckedChange={() => run((s) => togglePromo(s, p.code), { notify: true })} aria-label={`Activar ${p.code}`} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-soft">Usos: {state.orders.filter((o) => o.promoCode).length} pedidos con código.</p>
          </div>
          <div className="border border-line bg-ivory p-5">
            <p className="eyebrow">Tarjetas de regalo emitidas</p>
            <ul className="mt-3 divide-y divide-line">
              {state.giftCards.map((g) => (
                <li key={g.code} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-mono">{g.code}</span>
                  <span className="tabular">
                    {usd(g.balanceUSD)} <span className="text-xs text-ink-soft">de {usd(g.initialUSD)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-soft">Las tarjetas vendidas se registran como pasivo; el ingreso se reconoce al canjearse.</p>
          </div>
        </TabsContent>
      </Tabs>

      {editing ? <ProductEditor key={editing.id} initial={editing} open={!!editing} onOpenChange={(o) => !o && setEditing(null)} /> : null}
      <Dialog open={!!col} onOpenChange={(o) => !o && setCol(null)}>
        {col ? (
          <DialogContent title="Editar colección">
            <CollectionEditor c={col} onDone={() => setCol(null)} />
          </DialogContent>
        ) : null}
      </Dialog>
    </StudioPage>
  );
}
