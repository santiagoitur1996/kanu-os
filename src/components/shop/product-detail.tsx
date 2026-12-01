"use client";

import { Minus, Plus, Ruler } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MediaImage } from "@/components/brand/media";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { PRICE_NOTE } from "@/config/demo";
import { frameById } from "@/lib/demo/art";
import { availability, countryByCode, lineUnitUSD, SHIPPING } from "@/lib/demo/commerce";
import { addToCart } from "@/lib/demo/engine";
import { useDemo, useDemoAction, useLang } from "@/lib/demo/store";
import type { FrameId } from "@/lib/demo/types";
import { cn } from "@/lib/utils";
import { AvailabilityBadge, ProductCard } from "./product-card";
import { PageLoading, usePrice } from "./store-shell";

export function ProductDetail() {
  const state = useDemo();
  const run = useDemoAction();
  const { tr, l, lang } = useLang();
  const price = usePrice();
  const slug = useSearchParams().get("slug");
  const [variantId, setVariantId] = useState<string | null>(null);
  const [frame, setFrame] = useState<FrameId | null>(null);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);

  if (!state) return <PageLoading />;
  const product = state.products.find((p) => p.slug === slug && p.published);
  if (!product) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-24">
        <EmptyState title={tr("This piece is no longer available.", "Esta pieza ya no está disponible.")}>
          <Button asChild>
            <Link href="/shop/catalog">{tr("Back to the shop", "Volver a la tienda")}</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }
  const collection = state.collections.find((c) => c.id === product.collectionId);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]!;
  const f = frame ?? product.frames[0] ?? "none";
  const a = availability(product, variant);
  const unit = lineUnitUSD(state, { id: "x", kind: "product", productId: product.id, variantId: variant.id, frame: f, qty: 1 });
  const zone = SHIPPING[countryByCode(state.prefs.country).zone];
  const gallery = [...product.media, "detail-01", "story-hands"].slice(0, 4);
  const related = state.products.filter((p) => p.collectionId === product.collectionId && p.id !== product.id && p.published).slice(0, 3);
  const maxQty = product.madeToOrder ? 10 : variant.stock;

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-8 md:px-8">
      <nav aria-label="Breadcrumb" className="text-[0.7rem] uppercase tracking-[0.14em] text-ink-soft">
        <Link href="/shop/catalog" className="hover:text-charcoal">
          {tr("Shop", "Tienda")}
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/shop/catalog?collection=${collection?.id}`} className="hover:text-charcoal">
          {collection ? l(collection.name) : ""}
        </Link>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="grid gap-3 md:grid-cols-[72px_1fr]">
          <div className="order-2 flex gap-2 md:order-1 md:flex-col">
            {gallery.map((key, i) => (
              <button key={key + i} type="button" onClick={() => setImg(i)} aria-label={`${tr("Image", "Imagen")} ${i + 1}`} aria-pressed={img === i} className={cn("w-16 cursor-pointer border transition md:w-full", img === i ? "border-charcoal" : "border-transparent opacity-70 hover:opacity-100")}>
                <MediaImage mediaKey={key} lang={lang} tone={collection?.tone} motif={product.motif} compact className="aspect-[4/5]" />
              </button>
            ))}
          </div>
          <div className="order-1 md:order-2">
            <MediaImage mediaKey={gallery[img]!} lang={lang} tone={collection?.tone} motif={product.motif} priority className="aspect-[4/5]" sizes="(min-width:1024px) 55vw, 100vw" />
          </div>
        </div>

        <div className="lg:sticky lg:top-36 lg:self-start">
          <p className="eyebrow">{collection ? l(collection.name) : ""}</p>
          <h1 className="mt-2 font-display text-5xl leading-none">{l(product.name)}</h1>
          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-xl tabular">{price(unit)}</p>
            <span className="text-xs text-ink-soft">{state.prefs.currency === "MXN" ? `≈ ${Math.round(unit)} USD` : ""}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">{variant.hypothetical || product.priceSource === "hypothetical" ? l(PRICE_NOTE.hypothetical) : l(PRICE_NOTE.etsy)}</p>
          <p className="mt-6 max-w-md leading-relaxed text-ink-soft">{l(product.description)}</p>

          {product.variants.length > 1 ? (
            <div className="mt-8">
              <p className="eyebrow">{tr("Dimensions", "Dimensiones")}</p>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={tr("Dimensions", "Dimensiones")}>
                {product.variants.map((v) => (
                  <button key={v.id} type="button" role="radio" aria-checked={variant.id === v.id} onClick={() => { setVariantId(v.id); setQty(1); }} className={cn("cursor-pointer border px-4 py-2.5 text-left text-sm transition", variant.id === v.id ? "border-charcoal" : "border-line-strong text-ink-soft hover:border-charcoal")}>
                    {l(v.label)}
                    {v.hypothetical ? <span className="ml-2 text-[0.6rem] uppercase tracking-[0.12em] text-clay">{tr("hypothetical", "hipotético")}</span> : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6">
            <p className="eyebrow">{tr("Frame", "Marco")}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={tr("Frame", "Marco")}>
              {product.frames.map((fid, i) => {
                const fo = frameById(fid);
                const extra = lineUnitUSD(state, { id: "x", kind: "product", productId: product.id, variantId: variant.id, frame: fid, qty: 1 }) - variant.priceUSD;
                return (
                  <button key={fid} type="button" role="radio" aria-checked={f === fid} onClick={() => setFrame(fid)} className={cn("flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm transition", f === fid ? "border-charcoal" : "border-line-strong text-ink-soft hover:border-charcoal")}>
                    <span className="size-3.5 border border-charcoal/20" style={{ background: fo.id === "none" ? "transparent" : fo.color }} />
                    {l(fo.name)}
                    <span className="text-xs text-ink-soft">{i === 0 ? tr("included", "incluido") : `+${price(extra)}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <AvailabilityBadge product={product} variantId={variant.id} />
            {variant.stock > 0 && product.madeToOrder ? <span className="text-xs text-ink-soft">{tr(`More made to order in ${variant.leadDays} days`, `Más bajo pedido en ${variant.leadDays} días`)}</span> : null}
          </div>

          <div className="mt-6 flex gap-3">
            <div className="flex items-center border border-line-strong">
              <button type="button" disabled={qty <= 1} className="cursor-pointer p-3 hover:bg-sand-soft disabled:opacity-30" aria-label={tr("Decrease quantity", "Disminuir cantidad")} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus className="size-3.5" />
              </button>
              <span className="w-8 text-center tabular" aria-live="polite">
                {qty}
              </span>
              <button type="button" disabled={qty >= maxQty} className="cursor-pointer p-3 hover:bg-sand-soft disabled:opacity-30" aria-label={tr("Increase quantity", "Aumentar cantidad")} onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>
                <Plus className="size-3.5" />
              </button>
            </div>
            <Button
              size="lg"
              className="flex-1"
              disabled={a === "sold_out"}
              onClick={() => run((s) => addToCart(s, { kind: "product", productId: product.id, variantId: variant.id, frame: f, qty }), { notify: true, success: tr("Added to your bag", "Añadida a tu bolsa") })}
            >
              {a === "sold_out" ? tr("Sold out", "Agotada") : a === "made_to_order" ? tr("Order — made for you", "Encargar") : tr("Add to bag", "Añadir a la bolsa")}
            </Button>
          </div>
          {a === "sold_out" ? (
            <p className="mt-3 text-sm text-ink-soft">
              {tr("Want something similar?", "¿Quieres algo similar?")}{" "}
              <Link className="underline underline-offset-4" href="/designer">
                {tr("Design a bespoke piece", "Diseña una obra personalizada")}
              </Link>
            </p>
          ) : null}

          <Accordion type="multiple" className="mt-10 border-t border-line">
            <AccordionItem value="dims">
              <AccordionTrigger>{tr("Dimensions & materials", "Dimensiones y materiales")}</AccordionTrigger>
              <AccordionContent>
                <p className="flex items-center gap-2">
                  <Ruler className="size-4" /> {variant.widthCm} × {variant.heightCm} × {variant.depthCm} cm {tr("(framed, approx.)", "(con marco, aprox.)")}
                </p>
                <p className="mt-2">{tr("Acid-free papers, cotton watercolour paper, archival adhesives. Each piece is unique; folds and tones vary slightly.", "Papeles libres de ácido, papel de algodón para acuarela y adhesivos de conservación. Cada pieza es única; pliegues y tonos varían ligeramente.")}</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="ship">
              <AccordionTrigger>{tr("Shipping to", "Envío a")} {countryByCode(state.prefs.country).name[lang]}</AccordionTrigger>
              <AccordionContent>
                <p>
                  {zone.carrier} · {zone.days} {tr("business days after completion", "días hábiles tras terminarse")}.{" "}
                  {zone.freeOver ? tr(`Complimentary over $${zone.freeOver} USD.`, `Sin costo a partir de $${zone.freeOver} USD.`) : ""}
                </p>
                <p className="mt-2">{tr("Rates, duties and carriers are simulated in this demo.", "Tarifas, aranceles y paqueterías son simulados en esta demo.")}</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger>{tr("Care", "Cuidados")}</AccordionTrigger>
              <AccordionContent>{tr("Keep away from direct sunlight and humidity. Dust the frame, never the paper.", "Mantener lejos de luz solar directa y humedad. Limpia el marco, nunca el papel.")}</AccordionContent>
            </AccordionItem>
          </Accordion>
          <div className="mt-6 flex flex-wrap gap-2">
            {product.wholesale ? <Badge tone="outline">{tr("Available to trade partners", "Disponible para mayoreo")}</Badge> : null}
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="mt-28">
          <h2 className="border-b border-line pb-4 font-display text-3xl">{tr("From the same collection", "De la misma colección")}</h2>
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} state={state} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
