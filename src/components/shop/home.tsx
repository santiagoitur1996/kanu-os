"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Artwork } from "@/components/art/artwork";
import { MediaImage } from "@/components/brand/media";
import { Button } from "@/components/ui/button";
import { defaultDesign } from "@/lib/demo/art";
import { useDemo, useLang } from "@/lib/demo/store";
import { JOURNAL } from "@/config/content";
import { PageLoading } from "./store-shell";
import { ProductCard } from "./product-card";
import { GiftCardBlock } from "./gift-card";

export function ShopHome() {
  const state = useDemo();
  const { tr, l, lang } = useLang();
  if (!state) return <PageLoading />;
  const featured = state.products.filter((p) => p.published && p.featured && p.collectionId !== "bespoke").slice(0, 6);
  const sample = { ...defaultDesign(), composition: "cascade" as const, motif: "planes" as const, palette: "navy-night" as const, count: 14, personalName: "Mateo", frame: "white" as const, seed: 3 };

  return (
    <>
      {/* Portada */}
      <section className="mx-auto grid w-full max-w-[1440px] gap-8 px-4 pt-10 md:grid-cols-[0.9fr_1.1fr] md:items-end md:px-8 md:pt-16">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="order-2 pb-4 md:order-1 md:pb-16">
          <p className="eyebrow">{tr("Paper · Watercolour · Dimensional art", "Papel · Acuarela · Arte dimensional")}</p>
          <h1 className="mt-5 font-display text-[3.2rem] leading-[0.95] md:text-[5.2rem]">
            {tr("Art that holds", "Arte que guarda")}
            <br />
            <em>{tr("what matters.", "lo que importa.")}</em>
          </h1>
          <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-ink-soft">
            {tr(
              "Original pieces cut, folded and painted by hand — for homes, nurseries and the moments families want to remember.",
              "Piezas originales cortadas, plegadas y pintadas a mano, para hogares, habitaciones infantiles y los momentos que las familias quieren recordar.",
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/shop/catalog">{tr("Shop the collection", "Ver la colección")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/designer">{tr("Design a bespoke piece", "Diseña una obra")}</Link>
            </Button>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.1 }} className="order-1 md:order-2">
          <MediaImage mediaKey="hero-studio" lang={lang} tone="petrol" motif="circles" priority className="aspect-[4/5] md:aspect-[16/12]" />
        </motion.div>
      </section>

      {/* Colecciones */}
      <section className="mx-auto w-full max-w-[1440px] px-4 pt-24 md:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <h2 className="font-display text-3xl md:text-4xl">{tr("Collections", "Colecciones")}</h2>
          <Link href="/shop/collections" className="text-[0.72rem] uppercase tracking-[0.16em] text-ink-soft hover:text-charcoal">
            {tr("View all", "Ver todas")} →
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-5">
          {state.collections
            .filter((c) => c.active)
            .sort((a, b) => a.order - b.order)
            .map((c, i) => (
              <li key={c.id} className="border-b border-line md:border-b-0">
                <Link href={c.id === "bespoke" ? "/shop/bespoke" : `/shop/catalog?collection=${c.id}`} className="group block py-6">
                  <span className="text-[0.65rem] tabular text-ink-soft">0{i + 1}</span>
                  <span className="mt-2 block font-display text-xl leading-tight group-hover:italic">{l(c.name)}</span>
                  <span className="mt-2 block text-xs leading-relaxed text-ink-soft">{l(c.description)}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      {/* Obras destacadas */}
      <section className="mx-auto w-full max-w-[1440px] px-4 pt-20 md:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{tr("Selected works", "Obras seleccionadas")}</p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl">{tr("Ready to ship & made to order", "Listas para enviar y bajo pedido")}</h2>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} state={state} priority={i < 3} />
          ))}
        </div>
      </section>

      {/* Bespoke */}
      <section className="mt-24 bg-paper">
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-10 px-4 py-20 md:grid-cols-2 md:px-8">
          <div className="mx-auto w-full max-w-md bg-ivory p-8">
            <Artwork design={sample} title={tr("Conceptual render of a bespoke piece", "Representación conceptual de una obra personalizada")} />
            <p className="mt-3 text-center text-[0.65rem] uppercase tracking-[0.16em] text-ink-soft">{tr("Conceptual render · not a photograph", "Representación conceptual · no es fotografía")}</p>
          </div>
          <div>
            <p className="eyebrow">Bespoke Art</p>
            <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">{tr("A piece composed around a name, a date, a story.", "Una pieza compuesta alrededor de un nombre, una fecha, una historia.")}</h2>
            <p className="mt-5 max-w-lg leading-relaxed text-ink-soft">
              {tr(
                "Choose the geometry, the palette and the words. See it change instantly, receive a design proof, and approve it with the artist before a single fold is made.",
                "Elige la geometría, la paleta y las palabras. Mírala cambiar al instante, recibe una prueba de diseño y apruébala con la artista antes del primer pliegue.",
              )}
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/designer">
                {tr("Open the Bespoke Designer", "Abrir el Bespoke Designer")} <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Historia + Trade */}
      <section className="mx-auto grid w-full max-w-[1440px] gap-12 px-4 py-24 md:grid-cols-2 md:px-8">
        <div>
          <MediaImage mediaKey="story-hands" lang={lang} tone="clay" motif="circles" className="aspect-square" />
          <h3 className="mt-6 font-display text-3xl">{tr("Made slowly, by hand", "Hecho con calma, a mano")}</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{tr("Every piece passes through the same hands: drawing, cutting, folding, painting, framing.", "Cada pieza pasa por las mismas manos: dibujo, corte, plegado, pintura y enmarcado.")}</p>
          <Link href="/shop/story" className="mt-4 inline-block text-[0.72rem] uppercase tracking-[0.16em] underline underline-offset-[6px]">
            {tr("Our story", "Nuestra historia")}
          </Link>
        </div>
        <div className="md:pt-24">
          <MediaImage mediaKey="trade-01" lang={lang} tone="olive" motif="abstract" className="aspect-[3/2]" />
          <h3 className="mt-6 font-display text-3xl">IH Studio Trade Program</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{tr("For boutiques, galleries and interior designers: wholesale pricing, custom projects and consignment.", "Para boutiques, galerías e interioristas: precios mayoristas, proyectos a la medida y consignación.")}</p>
          <Link href="/shop/trade" className="mt-4 inline-block text-[0.72rem] uppercase tracking-[0.16em] underline underline-offset-[6px]">
            {tr("Apply to the Trade Program", "Solicitar alta")}
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-4 pb-24 md:px-8">
        <GiftCardBlock />
      </section>

      <section className="border-t border-line">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-20 md:px-8">
          <div className="flex items-end justify-between border-b border-line pb-4">
            <h2 className="font-display text-3xl">Journal</h2>
            <Link href="/shop/journal" className="text-[0.72rem] uppercase tracking-[0.16em] text-ink-soft hover:text-charcoal">
              {tr("Read", "Leer")} →
            </Link>
          </div>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {JOURNAL.map((j) => (
              <li key={j.id}>
                <Link href={`/shop/journal#${j.id}`} className="group block">
                  <MediaImage mediaKey={j.media} lang={lang} tone={j.tone} motif={j.motif} compact className="aspect-[3/2]" />
                  <p className="mt-4 text-[0.65rem] uppercase tracking-[0.16em] text-ink-soft">{l(j.kicker)}</p>
                  <p className="mt-1 font-display text-xl group-hover:italic">{l(j.title)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
