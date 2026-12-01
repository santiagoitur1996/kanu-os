"use client";

import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { makeId, updateCatalog } from "@/lib/demo/engine";
import { useAction } from "@/lib/demo/store";
import type { Catalog } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { PageHeader, Panel, useAdmin } from "./shell";

/** Campo numérico que guarda al salir. */
function Num({ value, onSave, label, className, suffix }: { value: number; onSave: (v: number) => void; label: string; className?: string; suffix?: string }) {
  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <Input key={value} type="number" min={0} defaultValue={value} aria-label={label} className="h-8 pr-8 text-right tabular" onBlur={(e) => { const v = Number(e.target.value); if (!Number.isNaN(v) && v !== value) onSave(v); }} />
      {suffix ? <span className="pointer-events-none absolute right-2.5 text-[0.65rem] text-ink-soft">{suffix}</span> : null}
    </span>
  );
}

function Text({ value, onSave, label }: { value: string; onSave: (v: string) => void; label: string }) {
  return <Input key={value} defaultValue={value} aria-label={label} className="h-8" onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== value) onSave(v); }} />;
}

export function CatalogAdmin() {
  const s = useAdmin();
  const run = useAction();
  const c = s.catalog;
  const save = (patch: Partial<Catalog>, msg = true) => run((st) => updateCatalog(st, patch), { notify: msg });
  const setPkg = (id: string, patch: Partial<Catalog["packages"][number]>) => save({ packages: c.packages.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const setSvc = (id: string, patch: Partial<Catalog["services"][number]>) => save({ services: c.services.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const setAdd = (id: string, patch: Partial<Catalog["addOns"][number]>) => save({ addOns: c.addOns.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const setProd = (id: string, patch: Partial<Catalog["products"][number]>) => save({ products: c.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const setSet = (patch: Partial<Catalog["settings"]>) => save({ settings: { ...c.settings, ...patch } });

  return (
    <div>
      <PageHeader title="Catálogo" description="Servicios, paquetes, duración, precios, anticipo, fotografías incluidas y extras. Los cambios se aplican de inmediato en el sitio, el portal y las galerías." />
      <Tabs defaultValue="paquetes">
        <TabsList className="mb-6">
          <TabsTrigger value="paquetes">Servicios y paquetes</TabsTrigger>
          <TabsTrigger value="extras">Servicios adicionales</TabsTrigger>
          <TabsTrigger value="productos">Álbumes e impresiones</TabsTrigger>
          <TabsTrigger value="politicas">Anticipo y políticas</TabsTrigger>
        </TabsList>

        <TabsContent value="paquetes" className="space-y-6">
          {c.services.map((sv) => (
            <Panel
              key={sv.id}
              title={sv.name}
              action={
                <div className="flex items-center gap-4 text-xs text-ink-soft">
                  <span className="flex items-center gap-2">Costo directo <Num value={sv.directCost} label={`Costo directo ${sv.name}`} onSave={(v) => setSvc(sv.id, { directCost: v })} className="w-28" suffix="MXN" /></span>
                  <label className="flex items-center gap-2"><Switch checked={sv.active} onCheckedChange={(v) => setSvc(sv.id, { active: v })} aria-label={`Activo ${sv.name}`} /> Activo</label>
                </div>
              }
            >
              <div className="-mx-5 -my-5 overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead className="bg-ivory text-left text-xs text-ink-soft">
                    <tr><th className="px-5 py-2 font-medium">Paquete</th><th className="font-medium">Precio</th><th className="font-medium">Duración</th><th className="font-medium">Fotos incluidas</th><th className="font-medium">Anticipo</th><th className="font-medium">Destacado</th><th className="px-5 font-medium">Activo</th></tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {c.packages.filter((p) => p.serviceId === sv.id).map((p) => (
                      <tr key={p.id} className={cn(!p.active && "opacity-50")}>
                        <td className="px-5 py-2"><Text value={p.name} label={`Nombre ${p.name}`} onSave={(v) => setPkg(p.id, { name: v })} /></td>
                        <td><Num value={p.price} label={`Precio ${p.name}`} onSave={(v) => setPkg(p.id, { price: v })} className="w-32" suffix="MXN" /></td>
                        <td><Num value={p.durationMin} label={`Duración ${p.name}`} onSave={(v) => setPkg(p.id, { durationMin: Math.max(30, v) })} className="w-24" suffix="min" /></td>
                        <td><Num value={p.includedPhotos} label={`Fotos ${p.name}`} onSave={(v) => setPkg(p.id, { includedPhotos: Math.max(1, v) })} className="w-24" /></td>
                        <td className="tabular text-ink-soft">{money((p.price * c.settings.depositPct) / 100)}</td>
                        <td><Switch checked={!!p.featured} onCheckedChange={(v) => setPkg(p.id, { featured: v })} aria-label={`Destacado ${p.name}`} /></td>
                        <td className="px-5"><Switch checked={p.active} onCheckedChange={(v) => setPkg(p.id, { active: v })} aria-label={`Activo ${p.name}`} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="border-t border-line px-5 py-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => save({ packages: [...c.packages, { id: makeId("pk"), serviceId: sv.id, name: "Nuevo paquete", price: 5000, durationMin: 60, includedPhotos: 15, looks: 1, highlights: ["Galería privada 30 días"], active: true }] })}
                  >
                    <Plus /> Agregar paquete
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </TabsContent>

        <TabsContent value="extras">
          <Panel>
            <div className="-mx-5 -my-5 overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-ivory text-left text-xs text-ink-soft"><tr><th className="px-5 py-2 font-medium">Servicio adicional</th><th className="font-medium">Precio</th><th className="font-medium">Tiempo extra</th><th className="px-5 font-medium">Activo</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {c.addOns.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-2.5"><p className="font-medium">{a.name}</p><p className="text-xs text-ink-soft">{a.description}</p></td>
                      <td><Num value={a.price} label={`Precio ${a.name}`} onSave={(v) => setAdd(a.id, { price: v })} className="w-32" suffix="MXN" /></td>
                      <td><Num value={a.extraMin} label={`Minutos ${a.name}`} onSave={(v) => setAdd(a.id, { extraMin: v })} className="w-24" suffix="min" /></td>
                      <td className="px-5"><Switch checked={a.active} onCheckedChange={(v) => setAdd(a.id, { active: v })} aria-label={`Activo ${a.name}`} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="productos">
          <Panel>
            <ul className="-my-2 divide-y divide-line">
              {c.products.map((p) => (
                <li key={p.id} className="flex items-center gap-4 py-3 text-sm">
                  <Badge tone="neutral">{p.kind === "album" ? "Álbum" : "Impresión"}</Badge>
                  <span className="flex-1"><span className="block font-medium">{p.name}</span><span className="text-xs text-ink-soft">{p.description}</span></span>
                  <Num value={p.price} label={`Precio ${p.name}`} onSave={(v) => setProd(p.id, { price: v })} className="w-32" suffix="MXN" />
                </li>
              ))}
            </ul>
          </Panel>
        </TabsContent>

        <TabsContent value="politicas">
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Reservaciones y galerías">
              <dl className="space-y-4 text-sm">
                {(
                  [
                    ["Anticipo para apartar fecha", "depositPct", "%"],
                    ["Intervalo entre sesiones", "bufferMin", "min"],
                    ["Precio por fotografía adicional", "extraPhotoPrice", "MXN"],
                    ["Anticipación mínima para reprogramar", "rescheduleMinHours", "h"],
                    ["Vigencia de galerías", "galleryDays", "días"],
                  ] as const
                ).map(([label, key, suffix]) => (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <dt>{label}</dt>
                    <dd><Num value={c.settings[key]} label={label} onSave={(v) => setSet({ [key]: key === "depositPct" ? Math.min(100, v) : v })} className="w-32" suffix={suffix} /></dd>
                  </div>
                ))}
              </dl>
            </Panel>
            <Panel title="Reglas de devolución por cancelación">
              <ul className="space-y-3 text-sm">
                {c.settings.cancellation.map((t, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <span className="flex-1">{t.label}</span>
                    <span className="flex items-center gap-1 text-xs text-ink-soft">desde <Num value={t.minDays} label={`Días mínimos ${t.label}`} className="w-20" suffix="d" onSave={(v) => setSet({ cancellation: c.settings.cancellation.map((x, j) => (j === i ? { ...x, minDays: v } : x)) })} /></span>
                    <Num value={t.refundPct} label={`Devolución ${t.label}`} className="w-24" suffix="%" onSave={(v) => setSet({ cancellation: c.settings.cancellation.map((x, j) => (j === i ? { ...x, refundPct: Math.min(100, v) } : x)) })} />
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-soft">Se aplica sobre el monto pagado al momento de cancelar. El Back Office puede autorizar un reembolso completo por excepción.</p>
            </Panel>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
