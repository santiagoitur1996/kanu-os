"use client";

import { BookOpen, Circle, ClipboardList, Download, Info, Plane, Save, Shapes, ShoppingBag, Shuffle, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Artwork, WallPreview } from "@/components/art/artwork";
import { PageLoading, usePrice } from "@/components/shop/store-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { COMPOSITIONS, defaultDesign, FRAMES, MOTIFS, PALETTES, quoteDesign, sizeById, SIZES } from "@/lib/demo/art";
import { addToCart, deleteDesign, saveDesign } from "@/lib/demo/engine";
import { useDemo, useDemoAction, useLang } from "@/lib/demo/store";
import type { Composition, DesignConfig, MotifKind } from "@/lib/demo/types";
import { clamp, cn, formatDate } from "@/lib/utils";
import { SpecSheet } from "./spec-sheet";

const MOTIF_ICON: Record<MotifKind, typeof Circle> = { circles: Circle, planes: Plane, books: BookOpen, abstract: Shapes };

function CompositionGlyph({ id }: { id: Composition }) {
  const dots: [number, number][] =
    id === "radial"
      ? [[20, 20], ...Array.from({ length: 6 }, (_, i) => [20 + Math.cos((i / 6) * Math.PI * 2) * 11, 20 + Math.sin((i / 6) * Math.PI * 2) * 11] as [number, number])]
      : id === "cascade"
        ? [[8, 32], [14, 26], [20, 22], [26, 15], [32, 8]]
        : id === "grid"
          ? [[10, 10], [20, 10], [30, 10], [10, 20], [20, 20], [30, 20], [10, 30], [20, 30], [30, 30]]
          : [[9, 12], [24, 8], [31, 22], [15, 26], [26, 33], [8, 33]];
  return (
    <svg viewBox="0 0 40 40" className="size-9" aria-hidden>
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="currentColor" />
      ))}
    </svg>
  );
}

function Group({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line py-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <legend className="eyebrow">{title}</legend>
        {aside}
      </div>
      {children}
    </fieldset>
  );
}

const tile = (active: boolean) => cn("flex cursor-pointer flex-col items-center gap-1.5 border px-2 py-3 text-center text-[0.72rem] transition", active ? "border-charcoal bg-paper text-charcoal" : "border-line text-ink-soft hover:border-line-strong hover:text-charcoal");

export function Designer() {
  const state = useDemo();
  const run = useDemoAction();
  const router = useRouter();
  const { lang, tr, l } = useLang();
  const price = usePrice();
  const [d, setD] = useState<DesignConfig>(defaultDesign);
  const [view, setView] = useState<"wall" | "flat">("wall");
  const [sheet, setSheet] = useState(false);

  if (!state) return <PageLoading />;

  const size = sizeById(d.size);
  const q = quoteDesign(d);
  const set = (patch: Partial<DesignConfig>) =>
    setD((cur) => {
      const next = { ...cur, ...patch };
      const sz = sizeById(next.size);
      next.count = clamp(next.count, sz.minElements, sz.maxElements);
      return next;
    });

  const save = () => {
    const r = run((s) => saveDesign(s, d), { notify: true, success: tr("Design saved to your account", "Diseño guardado en tu cuenta") });
    if (r.ok) setD(r.data);
  };
  const toCart = (thenCheckout: boolean) => {
    const design = d.id === "draft" ? { ...d, id: `dsg-${Date.now().toString(36)}` } : d;
    const r = run((s) => addToCart(s, { kind: "bespoke", design, frame: design.frame, qty: 1 }), { notify: true, success: tr("Commission added to your bag", "Obra añadida a tu bolsa") });
    if (r.ok) {
      setD({ ...design, id: "draft", seed: design.seed });
      if (thenCheckout) router.push("/shop/checkout");
    }
  };
  const downloadSvg = () => {
    const svg = document.querySelector("#designer-flat svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ih-concept-${d.personalName || "design"}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-20 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Bespoke Designer</p>
          <h1 className="mt-2 font-display text-4xl leading-none md:text-6xl">{tr("Compose a piece with meaning", "Compón una pieza con significado")}</h1>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink-soft">
          {tr(
            "Choose geometry, palette, size and frame. The preview updates instantly and the price is calculated as you go. Every commission is reviewed and approved with the artist before production.",
            "Elige geometría, paleta, tamaño y marco. La vista previa cambia al instante y el precio se calcula mientras diseñas. Cada encargo se revisa y aprueba con la artista antes de producir.",
          )}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)] lg:gap-12">
        {/* Vista previa */}
        <section aria-label={tr("Preview", "Vista previa")} className="lg:sticky lg:top-32 lg:self-start">
          <div className="relative">
            <div className={cn(view === "wall" ? "block" : "hidden")}>
              <WallPreview design={d} className="aspect-[5/4] w-full" />
            </div>
            <div id="designer-flat" className={cn("mx-auto max-w-[520px] bg-paper p-6 md:p-10", view === "flat" ? "block" : "hidden")}>
              <Artwork design={d} title={tr("Conceptual render of your design", "Representación conceptual de tu diseño")} />
            </div>
            <div className="absolute left-3 top-3 flex border border-line-strong bg-ivory/90 backdrop-blur">
              {(["wall", "flat"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("cursor-pointer px-3 py-1.5 text-[0.66rem] uppercase tracking-[0.14em]", view === v ? "bg-charcoal text-ivory" : "text-ink-soft")}>
                  {v === "wall" ? tr("On the wall", "En muro") : tr("Flat", "Plano")}
                </button>
              ))}
            </div>
            <div className="absolute bottom-3 right-3 bg-ivory/90 px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft backdrop-blur">
              {size.w} × {size.h} cm
            </div>
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
            <Info className="mt-0.5 size-3.5 shrink-0 text-petrol" aria-hidden />
            {tr(
              "Conceptual representation generated in the browser. Each artisanal piece is unique: folds, textures and colour vary, and the final design requires the artist's approval.",
              "Representación conceptual generada en el navegador. Cada pieza artesanal es única: pliegues, texturas y color varían, y el diseño final requiere aprobación de la artista.",
            )}
          </p>
        </section>

        {/* Controles */}
        <section aria-label={tr("Design options", "Opciones de diseño")}>
          <Group title={tr("Composition", "Composición")} aside={
            <button type="button" onClick={() => set({ seed: d.seed + 1 })} className="flex cursor-pointer items-center gap-1 text-[0.7rem] text-petrol hover:text-charcoal">
              <Shuffle className="size-3.5" /> {tr("Reshuffle", "Variar")}
            </button>
          }>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={tr("Composition", "Composición")}>
              {COMPOSITIONS.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={d.composition === c.id} title={l(c.hint)} onClick={() => set({ composition: c.id })} className={tile(d.composition === c.id)}>
                  <CompositionGlyph id={c.id} />
                  {l(c.name)}
                </button>
              ))}
            </div>
          </Group>

          <Group title={tr("Elements", "Elementos")}>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={tr("Motif", "Motivo")}>
              {MOTIFS.map((m) => {
                const Icon = MOTIF_ICON[m.id];
                return (
                  <button key={m.id} type="button" role="radio" aria-checked={d.motif === m.id} onClick={() => set({ motif: m.id })} className={tile(d.motif === m.id)}>
                    <Icon className="size-5" strokeWidth={1.3} />
                    {l(m.name)}
                  </button>
                );
              })}
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-ink-soft">{tr("Number of elements", "Número de elementos")}</span>
                <span className="tabular">{d.count}</span>
              </div>
              <Slider label={tr("Number of elements", "Número de elementos")} min={size.minElements} max={size.maxElements} step={1} value={[d.count]} onValueChange={([v]) => set({ count: v ?? d.count })} />
              <p className="mt-1.5 text-xs text-ink-soft">
                {tr(`${size.includedElements} included at this size`, `${size.includedElements} incluidos en este tamaño`)} · {tr("max", "máx.")} {size.maxElements}
              </p>
            </div>
          </Group>

          <Group title={tr("Palette", "Paleta cromática")}>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={tr("Palette", "Paleta")}>
              {PALETTES.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={d.palette === p.id} onClick={() => set({ palette: p.id })} className={cn(tile(d.palette === p.id), "items-start px-3")}>
                  <span className="flex">
                    {p.colors.slice(0, 5).map((c) => (
                      <span key={c} className="-mr-1 size-4 rounded-full border border-ivory" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="text-left">{l(p.name)}</span>
                </button>
              ))}
            </div>
            <label className="mt-4 flex items-center justify-between gap-3 text-sm">
              <span>
                {tr("Hand-painted watercolour ground", "Fondo pintado en acuarela")}
                <span className="block text-xs text-ink-soft">{tr("Soft washes behind the paper forms", "Aguadas suaves detrás de las formas")}</span>
              </span>
              <Switch checked={d.watercolorWash} onCheckedChange={(v) => set({ watercolorWash: v })} aria-label={tr("Watercolour ground", "Fondo de acuarela")} />
            </label>
          </Group>

          <Group title={tr("Size", "Dimensiones")}>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={tr("Size", "Tamaño")}>
              {SIZES.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={d.size === s.id} onClick={() => set({ size: s.id })} className={tile(d.size === s.id)}>
                  <span className="font-display text-xl">{s.id}</span>
                  <span>
                    {s.w}×{s.h}
                  </span>
                </button>
              ))}
            </div>
          </Group>

          <Group title={tr("Frame", "Color del marco")}>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tr("Frame", "Marco")}>
              {FRAMES.map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={d.frame === f.id} onClick={() => set({ frame: f.id })} className={cn(tile(d.frame === f.id), "flex-row px-3 py-2")}>
                  <span className={cn("size-4 border", f.id === "none" ? "border-dashed border-line-strong" : "border-charcoal/20")} style={{ background: f.id === "none" ? "transparent" : f.color }} />
                  {l(f.name)}
                </button>
              ))}
            </div>
          </Group>

          <Group title={tr("Personalisation", "Personalización")}>
            <div className="grid gap-3">
              <div>
                <label htmlFor="d-name" className="mb-1.5 block text-xs text-ink-soft">
                  {tr("Name (hand-lettered)", "Nombre (caligrafía a mano)")}
                </label>
                <Input id="d-name" maxLength={40} value={d.personalName} placeholder={tr("e.g. Emilia", "p. ej. Emilia")} onChange={(e) => set({ personalName: e.target.value })} />
              </div>
              <div>
                <label htmlFor="d-ded" className="mb-1.5 block text-xs text-ink-soft">
                  {tr("Dedication", "Dedicatoria")}
                </label>
                <Input id="d-ded" maxLength={60} value={d.dedication} placeholder={tr("e.g. Welcome to the world · 2026", "p. ej. Bienvenida al mundo · 2026")} onChange={(e) => set({ dedication: e.target.value })} />
              </div>
              <div>
                <label htmlFor="d-title" className="mb-1.5 block text-xs text-ink-soft">
                  {tr("Design name (for your account)", "Nombre del diseño (para tu cuenta)")}
                </label>
                <Input id="d-title" maxLength={40} value={d.name} placeholder={tr("e.g. Nursery piece", "p. ej. Pieza para la habitación")} onChange={(e) => set({ name: e.target.value })} />
              </div>
            </div>
          </Group>

          {/* Precio */}
          <motion.div layout className="border border-charcoal bg-paper p-5">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow">{tr("Your commission", "Tu obra")}</p>
              <Badge tone="clay">{tr("Hypothetical pricing", "Precio hipotético")}</Badge>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {q.lines.map((ln) => (
                <li key={ln.label.en} className="flex justify-between gap-3">
                  <span className="text-ink-soft">{l(ln.label)}</span>
                  <span className="tabular">{price(ln.usd)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <div>
                <p className="font-display text-4xl leading-none tabular">{price(q.totalUSD)}</p>
                <p className="mt-2 text-xs text-ink-soft">
                  ≈ {q.hours} {tr("studio hours", "horas de taller")} · {tr("ready in", "lista en")} ~{q.leadDays} {tr("days", "días")} · {tr("50% deposit", "anticipo 50%")}
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="petrol" onClick={() => toCart(true)} className="col-span-2" size="lg">
                <ShoppingBag /> {tr("Commission this piece", "Encargar esta obra")}
              </Button>
              <Button variant="outline" onClick={() => toCart(false)}>
                {tr("Add to bag", "Añadir a la bolsa")}
              </Button>
              <Button variant="outline" onClick={save}>
                <Save /> {tr("Save", "Guardar")}
              </Button>
              <Button variant="ghost" onClick={() => setSheet(true)}>
                <ClipboardList /> {tr("Production sheet", "Ficha de producción")}
              </Button>
              <Button variant="ghost" onClick={() => { setView("flat"); setTimeout(downloadSvg, 30); }}>
                <Download /> SVG
              </Button>
            </div>
          </motion.div>

          {/* Diseños guardados */}
          <div className="mt-8">
            <p className="eyebrow">{tr("Saved designs", "Diseños guardados")}</p>
            {state.savedDesigns.length === 0 ? (
              <p className="mt-3 text-sm text-ink-soft">{tr("Saved designs appear here and in your client portal.", "Los diseños guardados aparecen aquí y en tu portal de clientes.")}</p>
            ) : (
              <ul className="mt-3 grid grid-cols-3 gap-3">
                {state.savedDesigns.map((sd) => (
                  <li key={sd.id} className="group relative">
                    <button type="button" onClick={() => setD(sd)} className="block w-full cursor-pointer text-left" aria-label={`${tr("Load", "Cargar")} ${sd.name}`}>
                      <Artwork design={sd} />
                      <span className="mt-1.5 block truncate text-xs">{sd.name}</span>
                      {sd.savedAt ? <span className="block text-[0.65rem] text-ink-soft">{formatDate(sd.savedAt, lang)}</span> : null}
                    </button>
                    <button type="button" className="absolute right-1 top-1 cursor-pointer bg-ivory/90 p-1 text-ink-soft opacity-0 transition group-hover:opacity-100 focus:opacity-100" aria-label={tr("Delete design", "Eliminar diseño")} onClick={() => run((s) => deleteDesign(s, sd.id), { notify: true })}>
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 text-xs text-ink-soft">
              {tr("Prefer to talk it through?", "¿Prefieres conversarlo?")}{" "}
              <Link href="/shop/contact" className="underline underline-offset-4">
                {tr("Book a consultation", "Agenda una asesoría")}
              </Link>
            </p>
          </div>
        </section>
      </div>

      <Dialog open={sheet} onOpenChange={setSheet}>
        <DialogContent title={tr("Production sheet", "Ficha de producción")} className="max-w-3xl">
          <SpecSheet design={d} state={state} lang={lang} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
