"use client";

import Link from "next/link";
import { MediaImage } from "@/components/brand/media";
import { Badge } from "@/components/ui/badge";
import { availability } from "@/lib/demo/commerce";
import { useLang } from "@/lib/demo/store";
import type { DemoState, Product } from "@/lib/demo/types";
import { usePrice } from "./store-shell";

export function AvailabilityBadge({ product, variantId }: { product: Product; variantId?: string }) {
  const { tr } = useLang();
  const v = product.variants.find((x) => x.id === variantId) ?? product.variants[0];
  const a = availability(product, v);
  if (a === "in_stock") return <Badge tone="olive">{tr(`Ready to ship · ${v?.stock}`, `Lista para enviar · ${v?.stock}`)}</Badge>;
  if (a === "made_to_order") return <Badge tone="sand">{tr(`Made to order · ${v?.leadDays} days`, `Bajo pedido · ${v?.leadDays} días`)}</Badge>;
  return <Badge tone="danger">{tr("Sold out", "Agotada")}</Badge>;
}

export function PriceSourceTag({ product }: { product: Product }) {
  const { tr } = useLang();
  return product.priceSource === "etsy-reference" ? (
    <span className="text-[0.62rem] uppercase tracking-[0.14em] text-ink-soft" title={tr("Within the range published on Etsy. To be validated.", "Dentro del rango publicado en Etsy. Por validar.")}>
      {tr("Etsy reference price", "Precio referencia Etsy")}
    </span>
  ) : (
    <span className="text-[0.62rem] uppercase tracking-[0.14em] text-clay">{tr("Hypothetical price", "Precio hipotético")}</span>
  );
}

export function ProductCard({ product, state, priority }: { product: Product; state: DemoState; priority?: boolean }) {
  const { l, lang } = useLang();
  const price = usePrice();
  const collection = state.collections.find((c) => c.id === product.collectionId);
  const from = Math.min(...product.variants.map((v) => v.priceUSD));
  const href = product.collectionId === "bespoke" ? "/designer" : `/shop/product?slug=${product.slug}`;
  return (
    <article className="group">
      <Link href={href} className="block">
        <div className="relative overflow-hidden">
          <MediaImage mediaKey={product.media[0]!} lang={lang} tone={collection?.tone} motif={product.motif} priority={priority} className="aspect-[4/5] transition duration-700 group-hover:scale-[1.015]" />
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.65rem] uppercase tracking-[0.16em] text-ink-soft">{collection ? l(collection.name) : ""}</p>
            <h3 className="mt-1 font-display text-[1.45rem] leading-tight">{l(product.name)}</h3>
          </div>
          <p className="shrink-0 pt-4 text-sm tabular">
            {product.variants.length > 1 || product.collectionId === "bespoke" ? (lang === "es" ? "desde " : "from ") : ""}
            {price(from)}
          </p>
        </div>
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <AvailabilityBadge product={product} />
        <PriceSourceTag product={product} />
      </div>
    </article>
  );
}
