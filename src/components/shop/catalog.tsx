"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/input";
import { availability } from "@/lib/demo/commerce";
import { useDemo, useLang } from "@/lib/demo/store";
import { cn } from "@/lib/utils";
import { GiftCardBlock } from "./gift-card";
import { ProductCard } from "./product-card";
import { PageLoading } from "./store-shell";

type Avail = "all" | "in_stock" | "made_to_order";
type Sort = "featured" | "price-asc" | "price-desc" | "name";

export function Catalog() {
  const state = useDemo();
  const { tr, l, lang } = useLang();
  const params = useSearchParams();
  const initial = params.get("collection");
  const [collections, setCollections] = useState<string[]>(initial ? [initial] : []);
  const [avail, setAvail] = useState<Avail>("all");
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [sizeFilter, setSizeFilter] = useState<"all" | "small" | "large">("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [panel, setPanel] = useState(false);

  const list = useMemo(() => {
    if (!state) return [];
    let items = state.products.filter((p) => p.published && p.collectionId !== "bespoke" && state.collections.find((c) => c.id === p.collectionId)?.active);
    if (collections.length) items = items.filter((p) => collections.includes(p.collectionId));
    if (avail !== "all") items = items.filter((p) => p.variants.some((v) => availability(p, v) === avail));
    if (maxPrice) items = items.filter((p) => Math.min(...p.variants.map((v) => v.priceUSD)) <= maxPrice);
    if (sizeFilter !== "all") items = items.filter((p) => p.variants.some((v) => (sizeFilter === "large" ? v.widthCm >= 45 : v.widthCm < 45)));
    const min = (p: (typeof items)[number]) => Math.min(...p.variants.map((v) => v.priceUSD));
    if (sort === "price-asc") items = [...items].sort((a, b) => min(a) - min(b));
    if (sort === "price-desc") items = [...items].sort((a, b) => min(b) - min(a));
    if (sort === "name") items = [...items].sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
    if (sort === "featured") items = [...items].sort((a, b) => Number(b.featured) - Number(a.featured));
    return items;
  }, [state, collections, avail, maxPrice, sizeFilter, sort, lang]);

  if (!state) return <PageLoading />;
  const active = collections.length + (avail !== "all" ? 1 : 0) + (maxPrice ? 1 : 0) + (sizeFilter !== "all" ? 1 : 0);
  const clear = () => {
    setCollections([]);
    setAvail("all");
    setMaxPrice(0);
    setSizeFilter("all");
  };
  const chip = (on: boolean) => cn("cursor-pointer border px-3 py-1.5 text-[0.72rem] transition", on ? "border-charcoal bg-charcoal text-ivory" : "border-line-strong text-ink-soft hover:border-charcoal hover:text-charcoal");

  const filters = (
    <div className="space-y-7">
      <div>
        <p className="eyebrow">{tr("Collection", "Colección")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {state.collections
            .filter((c) => c.active && c.id !== "bespoke")
            .map((c) => (
              <button key={c.id} type="button" aria-pressed={collections.includes(c.id)} className={chip(collections.includes(c.id))} onClick={() => setCollections((cur) => (cur.includes(c.id) ? cur.filter((x) => x !== c.id) : [...cur, c.id]))}>
                {l(c.name)}
              </button>
            ))}
        </div>
      </div>
      <div>
        <p className="eyebrow">{tr("Availability", "Disponibilidad")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["all", tr("All", "Todas")],
              ["in_stock", tr("Ready to ship", "Lista para enviar")],
              ["made_to_order", tr("Made to order", "Bajo pedido")],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={avail === k} className={chip(avail === k)} onClick={() => setAvail(k)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow">{tr("Size", "Tamaño")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["all", tr("All", "Todos")],
              ["small", tr("Up to 40 cm", "Hasta 40 cm")],
              ["large", tr("45 cm and larger", "45 cm o más")],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={sizeFilter === k} className={chip(sizeFilter === k)} onClick={() => setSizeFilter(k)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow">{tr("Price (USD)", "Precio (USD)")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[0, 80, 100, 120].map((p) => (
            <button key={p} type="button" aria-pressed={maxPrice === p} className={chip(maxPrice === p)} onClick={() => setMaxPrice(p)}>
              {p ? `≤ $${p}` : tr("Any", "Cualquiera")}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-10 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">{tr("Shop", "Tienda")}</p>
          <h1 className="mt-2 font-display text-5xl md:text-6xl">{collections.length === 1 ? l(state.collections.find((c) => c.id === collections[0])!.name) : tr("All works", "Todas las obras")}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setPanel((p) => !p)} aria-expanded={panel}>
            <SlidersHorizontal /> {tr("Filters", "Filtros")} {active ? `· ${active}` : ""}
          </Button>
          <label htmlFor="sort" className="sr-only">
            {tr("Sort", "Ordenar")}
          </label>
          <NativeSelect id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-8 w-auto text-xs">
            <option value="featured">{tr("Featured", "Destacadas")}</option>
            <option value="price-asc">{tr("Price: low to high", "Precio: menor a mayor")}</option>
            <option value="price-desc">{tr("Price: high to low", "Precio: mayor a menor")}</option>
            <option value="name">{tr("Name", "Nombre")}</option>
          </NativeSelect>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className={cn("lg:block", panel ? "block" : "hidden")} aria-label={tr("Filters", "Filtros")}>
          {filters}
          {active ? (
            <button type="button" onClick={clear} className="mt-6 flex cursor-pointer items-center gap-1 text-xs text-ink-soft underline underline-offset-4 hover:text-charcoal">
              <X className="size-3" /> {tr("Clear filters", "Limpiar filtros")}
            </button>
          ) : null}
        </aside>
        <div>
          <p className="mb-6 text-xs text-ink-soft" aria-live="polite">
            {list.length} {tr(list.length === 1 ? "work" : "works", list.length === 1 ? "obra" : "obras")}
          </p>
          {list.length ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p, i) => (
                <ProductCard key={p.id} product={p} state={state} priority={i < 3} />
              ))}
            </div>
          ) : (
            <EmptyState title={tr("No works match these filters.", "No hay obras con estos filtros.")}>
              <Button variant="outline" onClick={clear}>
                {tr("Clear filters", "Limpiar filtros")}
              </Button>
            </EmptyState>
          )}
        </div>
      </div>
      <div className="mt-24">
        <GiftCardBlock />
      </div>
    </div>
  );
}
