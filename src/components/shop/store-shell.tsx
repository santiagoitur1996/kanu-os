"use client";

import { Menu, Minus, Plus, ShoppingBag, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { MediaImage, Wordmark } from "@/components/brand/media";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/input";
import { BRAND } from "@/config/demo";
import { COUNTRIES, cartTotals, lineUnitUSD } from "@/lib/demo/commerce";
import { removeCartLine, setPrefs, updateCartQty } from "@/lib/demo/engine";
import { useDemo, useDemoAction, useLang } from "@/lib/demo/store";
import type { CartLine, DemoState } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";

export const STORE_NAV = [
  { href: "/shop/catalog", en: "Shop", es: "Tienda" },
  { href: "/shop/collections", en: "Collections", es: "Colecciones" },
  { href: "/shop/bespoke", en: "Bespoke Art", es: "Obra personalizada" },
  { href: "/shop/story", en: "Our Story", es: "Nuestra historia" },
  { href: "/shop/journal", en: "Journal", es: "Journal" },
] as const;

export const STORE_SECONDARY = [
  { href: "/shop/trade", en: "Trade Program", es: "Trade Program" },
  { href: "/shop/stockists", en: "Stockists", es: "Puntos de venta" },
  { href: "/shop/contact", en: "Contact", es: "Contacto" },
  { href: "/shop/orders", en: "My Orders", es: "Mis pedidos" },
] as const;

export function usePrice() {
  const state = useDemo();
  return (usd: number) => money(usd, state?.prefs.currency ?? "USD", state?.settings.fxMXN ?? 18.5);
}

export function PrefsControls({ className, dark }: { className?: string; dark?: boolean }) {
  const state = useDemo();
  const run = useDemoAction();
  const { tr } = useLang();
  const prefs = state?.prefs ?? { lang: "en", currency: "USD", country: "US" };
  const seg = (active: boolean) =>
    cn(
      "h-7 cursor-pointer px-2 text-[0.68rem] font-semibold tracking-[0.12em] transition",
      active ? (dark ? "bg-ivory text-charcoal" : "bg-charcoal text-ivory") : dark ? "text-ivory/70 hover:text-ivory" : "text-ink-soft hover:text-charcoal",
    );
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div role="group" aria-label={tr("Language", "Idioma")} className={cn("flex border", dark ? "border-ivory/25" : "border-line-strong")}>
        {(["en", "es"] as const).map((l) => (
          <button key={l} type="button" aria-pressed={prefs.lang === l} className={seg(prefs.lang === l)} onClick={() => run((s) => setPrefs(s, { lang: l }))}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <div role="group" aria-label={tr("Currency", "Moneda")} className={cn("flex border", dark ? "border-ivory/25" : "border-line-strong")}>
        {(["USD", "MXN"] as const).map((c) => (
          <button key={c} type="button" aria-pressed={prefs.currency === c} className={seg(prefs.currency === c)} onClick={() => run((s) => setPrefs(s, { currency: c }))}>
            {c}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="pref-country">
        {tr("Ship to", "Enviar a")}
      </label>
      <NativeSelect
        id="pref-country"
        value={prefs.country}
        onChange={(e) => run((s) => setPrefs(s, { country: e.target.value }))}
        className={cn("h-7 w-auto border-line-strong py-0 pl-2 pr-7 text-[0.7rem]", dark && "border-ivory/25 bg-transparent text-ivory")}
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} · {c.name[prefs.lang]}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}

function CartLineRow({ line, state }: { line: CartLine; state: DemoState }) {
  const run = useDemoAction();
  const { l, tr } = useLang();
  const price = usePrice();
  const product = state.products.find((p) => p.id === line.productId);
  const variant = product?.variants.find((v) => v.id === line.variantId);
  const collection = state.collections.find((c) => c.id === product?.collectionId);
  const unit = lineUnitUSD(state, line);
  return (
    <li className="flex gap-4 py-5">
      <div className="w-20 shrink-0">
        {line.kind === "bespoke" && line.design ? (
          <Artwork design={line.design} />
        ) : line.kind === "giftcard" ? (
          <div className="flex aspect-[4/5] items-center justify-center bg-navy font-display text-lg italic text-ivory">IH</div>
        ) : (
          <MediaImage mediaKey={product?.media[0] ?? ""} tone={collection?.tone} motif={product?.motif} compact className="aspect-[4/5]" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg leading-tight">
          {line.kind === "bespoke" ? tr("Bespoke commission", "Obra personalizada") : line.kind === "giftcard" ? tr("Digital gift card", "Tarjeta de regalo digital") : product ? l(product.name) : "—"}
        </p>
        <p className="mt-1 text-xs text-ink-soft">
          {line.kind === "bespoke" && line.design
            ? `${line.design.personalName || line.design.name || tr("Untitled", "Sin título")} · ${line.design.size} · ${line.design.count} ${tr("elements", "elementos")}`
            : line.kind === "giftcard"
              ? tr("Delivered by email (simulated)", "Se envía por correo (simulado)")
              : `${variant ? l(variant.label) : ""} · ${line.frame}`}
        </p>
        <div className="mt-3 flex items-center justify-between">
          {line.kind === "product" ? (
            <div className="flex items-center border border-line-strong">
              <button type="button" className="cursor-pointer p-1.5 hover:bg-sand-soft" aria-label={tr("Decrease quantity", "Disminuir cantidad")} onClick={() => run((s) => updateCartQty(s, line.id, line.qty - 1), { notify: false })}>
                <Minus className="size-3" />
              </button>
              <span className="w-7 text-center text-sm tabular">{line.qty}</span>
              <button type="button" className="cursor-pointer p-1.5 hover:bg-sand-soft" aria-label={tr("Increase quantity", "Aumentar cantidad")} onClick={() => run((s) => updateCartQty(s, line.id, line.qty + 1), { notify: true, success: tr("Quantity updated", "Cantidad actualizada") })}>
                <Plus className="size-3" />
              </button>
            </div>
          ) : (
            <span className="text-xs text-ink-soft">× {line.qty}</span>
          )}
          <div className="flex items-center gap-3">
            <span className="text-sm tabular">{price(unit * line.qty)}</span>
            <button type="button" className="cursor-pointer p-1 text-ink-soft hover:text-danger" aria-label={tr("Remove", "Eliminar")} onClick={() => run((s) => removeCartLine(s, line.id))}>
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const state = useDemo();
  const { tr } = useLang();
  const price = usePrice();
  if (!state) return null;
  const totals = cartTotals(state, state.cart, { country: state.prefs.country });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent side="right" title={tr("Your bag", "Tu bolsa")} description={state.cart.length ? `${totals.pieces + state.cart.filter((c) => c.kind === "giftcard").length} ${tr("items", "artículos")}` : undefined}>
        {state.cart.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-2xl">{tr("Your bag is empty.", "Tu bolsa está vacía.")}</p>
            <div className="mt-6 flex justify-center gap-2">
              <Button asChild onClick={() => onOpenChange(false)}>
                <Link href="/shop/catalog">{tr("Browse the shop", "Ver la tienda")}</Link>
              </Button>
              <Button variant="outline" asChild onClick={() => onOpenChange(false)}>
                <Link href="/designer">{tr("Design a piece", "Diseñar una pieza")}</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-line">
              {state.cart.map((line) => (
                <CartLineRow key={line.id} line={line} state={state} />
              ))}
            </ul>
            <div className="mt-2 space-y-2 border-t border-line pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">{tr("Subtotal", "Subtotal")}</span>
                <span className="tabular">{price(totals.merchandiseUSD)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">{tr("Estimated shipping", "Envío estimado")} · {state.prefs.country}</span>
                <span className="tabular">{totals.shippingUSD ? price(totals.shippingUSD) : tr("Complimentary", "Sin costo")}</span>
              </div>
              <p className="text-xs text-ink-soft">{tr("Promo codes and gift cards are applied at checkout.", "Códigos y tarjetas de regalo se aplican al pagar.")}</p>
            </div>
            <Button asChild size="lg" className="mt-6 w-full" onClick={() => onOpenChange(false)}>
              <Link href="/shop/checkout">{tr("Checkout", "Finalizar compra")} · {price(totals.merchandiseUSD + totals.shippingUSD)}</Link>
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function StoreHeader() {
  const state = useDemo();
  const { tr } = useLang();
  const pathname = usePathname();
  const [cart, setCart] = useState(false);
  const [menu, setMenu] = useState(false);
  const count = state?.cart.reduce((t, c) => t + c.qty, 0) ?? 0;
  return (
    <>
      <div className="border-b border-line bg-ivory">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-8">
          <p className="text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft">
            {tr("Handmade in", "Hecho a mano en")} {BRAND.presence.en} · {tr("Ships internationally (simulated)", "Envíos internacionales (simulados)")}
          </p>
          <PrefsControls className="hidden md:flex" />
        </div>
      </div>
      <header className="sticky top-10 z-40 border-b border-line bg-ivory/92 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-8">
          <nav aria-label={tr("Shop", "Tienda")} className="flex items-center">
            <button type="button" className="-ml-2 cursor-pointer p-2 lg:hidden" aria-label={tr("Open menu", "Abrir menú")} onClick={() => setMenu(true)}>
              <Menu className="size-5" />
            </button>
            <ul className="hidden items-center gap-6 lg:flex">
              {STORE_NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined} className={cn("text-[0.72rem] uppercase tracking-[0.16em] transition hover:text-charcoal", pathname.startsWith(n.href) ? "text-charcoal underline decoration-1 underline-offset-[7px]" : "text-ink-soft")}>
                    {tr(n.en, n.es)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/shop" aria-label="Iturbide Herrera Studio · Home" className="text-[0.95rem] md:text-[1.1rem]">
            <Wordmark />
          </Link>
          <div className="flex items-center justify-end gap-1">
            <Link href="/designer" className="mr-3 hidden text-[0.72rem] uppercase tracking-[0.16em] text-petrol hover:text-charcoal xl:inline">
              {tr("Bespoke Designer", "Diseña tu obra")}
            </Link>
            <Link href="/account" className="p-2 text-ink-soft hover:text-charcoal" aria-label={tr("My account", "Mi cuenta")}>
              <UserRound className="size-5" />
            </Link>
            <button type="button" onClick={() => setCart(true)} className="relative cursor-pointer p-2 text-ink-soft hover:text-charcoal" aria-label={`${tr("Bag", "Bolsa")} (${count})`}>
              <ShoppingBag className="size-5" />
              {count > 0 ? <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-petrol text-[0.6rem] font-semibold text-ivory tabular">{count}</span> : null}
            </button>
          </div>
        </div>
      </header>
      <CartDrawer open={cart} onOpenChange={setCart} />
      <Dialog open={menu} onOpenChange={setMenu}>
        <DialogContent side="right" title="Menu">
          <ul className="space-y-1">
            {[...STORE_NAV, ...STORE_SECONDARY, { href: "/designer", en: "Bespoke Designer", es: "Bespoke Designer" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setMenu(false)} className="block border-b border-line py-3 font-display text-2xl">
                  {tr(n.en, n.es)}
                </Link>
              </li>
            ))}
          </ul>
          <PrefsControls className="mt-6 flex-wrap" />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function StoreFooter() {
  const { tr } = useLang();
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <Wordmark className="text-lg" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">{tr(BRAND.tagline.en, BRAND.tagline.es)}</p>
          <p className="mt-4 text-xs text-ink-soft">{BRAND.presence.en}</p>
        </div>
        <div>
          <p className="eyebrow">{tr("Shop", "Tienda")}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {STORE_NAV.map((n) => (
              <li key={n.href}>
                <Link className="text-ink-soft hover:text-charcoal" href={n.href}>
                  {tr(n.en, n.es)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">{tr("Studio", "Estudio")}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {STORE_SECONDARY.map((n) => (
              <li key={n.href}>
                <Link className="text-ink-soft hover:text-charcoal" href={n.href}>
                  {tr(n.en, n.es)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">{tr("Elsewhere", "En otros canales")}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a className="text-ink-soft hover:text-charcoal" href={BRAND.instagram} target="_blank" rel="noreferrer">
                Instagram ↗
              </a>
            </li>
            <li>
              <a className="text-ink-soft hover:text-charcoal" href={BRAND.etsy} target="_blank" rel="noreferrer">
                Etsy ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1440px] px-4 py-5 text-[0.7rem] leading-relaxed text-ink-soft md:px-8">
          {tr(
            "Demo storefront. Prices marked as reference fall within the range published on Etsy and must be validated; sizes, bespoke pricing, shipping and promotions are hypothetical. No real payments are processed.",
            "Tienda de demostración. Los precios de referencia están dentro del rango publicado en Etsy y deben validarse; tamaños, obra personalizada, envíos y promociones son hipotéticos. No se procesan pagos reales.",
          )}
        </p>
      </div>
    </footer>
  );
}

export function PageLoading() {
  return (
    <div className="mx-auto w-full max-w-[1440px] animate-pulse px-4 py-16 md:px-8" aria-busy="true" aria-label="Cargando">
      <div className="h-10 w-1/3 bg-charcoal/[0.06]" />
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="aspect-[4/5] bg-charcoal/[0.05]" />
        ))}
      </div>
    </div>
  );
}
