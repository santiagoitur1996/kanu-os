/**
 * Reglas comerciales simuladas: países, envíos, promociones, tarjetas de regalo y precio del carrito.
 * Todas las tarifas son HIPOTÉTICAS para la demostración.
 */
import { quoteDesign } from "./art";
import type { CartLine, DemoState, FrameId, L10n, Product, Variant } from "./types";

export interface Country {
  code: string;
  name: L10n;
  zone: "MX" | "US" | "CA" | "EU" | "INTL";
  flag: string;
}

export const COUNTRIES: Country[] = [
  { code: "MX", name: { en: "Mexico", es: "México" }, zone: "MX", flag: "MX" },
  { code: "US", name: { en: "United States", es: "Estados Unidos" }, zone: "US", flag: "US" },
  { code: "CA", name: { en: "Canada", es: "Canadá" }, zone: "CA", flag: "CA" },
  { code: "ES", name: { en: "Spain", es: "España" }, zone: "EU", flag: "ES" },
  { code: "FR", name: { en: "France", es: "Francia" }, zone: "EU", flag: "FR" },
  { code: "DE", name: { en: "Germany", es: "Alemania" }, zone: "EU", flag: "DE" },
  { code: "GB", name: { en: "United Kingdom", es: "Reino Unido" }, zone: "EU", flag: "GB" },
  { code: "CO", name: { en: "Colombia", es: "Colombia" }, zone: "INTL", flag: "CO" },
  { code: "CL", name: { en: "Chile", es: "Chile" }, zone: "INTL", flag: "CL" },
  { code: "AU", name: { en: "Australia", es: "Australia" }, zone: "INTL", flag: "AU" },
];

export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0]!;

export const SHIPPING: Record<Country["zone"], { base: number; extra: number; freeOver?: number; days: string; carrier: string }> = {
  MX: { base: 12, extra: 4, freeOver: 250, days: "3–5", carrier: "Paquetería nacional (simulada)" },
  US: { base: 28, extra: 8, freeOver: 400, days: "5–8", carrier: "Cross-border express (simulated)" },
  CA: { base: 38, extra: 10, days: "7–10", carrier: "International priority (simulated)" },
  EU: { base: 55, extra: 12, days: "8–12", carrier: "International priority (simulated)" },
  INTL: { base: 65, extra: 15, days: "10–15", carrier: "International priority (simulated)" },
};

export function shippingFor(countryCode: string, pieces: number, merchandiseUSD: number, freeShippingCode = false): number {
  if (pieces <= 0) return 0;
  const z = SHIPPING[countryByCode(countryCode).zone];
  if (freeShippingCode) return 0;
  if (z.freeOver && merchandiseUSD >= z.freeOver) return 0;
  return z.base + z.extra * Math.max(0, pieces - 1);
}

export function variantOf(state: Pick<DemoState, "products">, productId?: string, variantId?: string): { product?: Product; variant?: Variant } {
  const product = state.products.find((p) => p.id === productId);
  const variant = product?.variants.find((v) => v.id === variantId);
  return { product, variant };
}

/** Recargo por marco en productos de catálogo (hipotético). */
export function productFrameUSD(frame: FrameId, variant?: Variant): number {
  if (frame === "none" || !variant) return 0;
  const big = variant.widthCm >= 45;
  return frame === "walnut" ? (big ? 46 : 34) : big ? 38 : 26;
}

export function lineUnitUSD(state: Pick<DemoState, "products">, line: CartLine): number {
  if (line.kind === "giftcard") return line.giftAmountUSD ?? 0;
  if (line.kind === "bespoke" && line.design) return quoteDesign(line.design).totalUSD;
  const { variant, product } = variantOf(state, line.productId, line.variantId);
  if (!variant || !product) return 0;
  const includedFrame = product.frames[0] ?? "none";
  return variant.priceUSD + (line.frame === includedFrame ? 0 : productFrameUSD(line.frame, variant));
}

export type Availability = "in_stock" | "made_to_order" | "sold_out";

export function availability(product: Product, variant?: Variant): Availability {
  const v = variant ?? product.variants[0];
  if (v && v.stock > 0) return "in_stock";
  if (product.madeToOrder) return "made_to_order";
  return "sold_out";
}

export interface PromoResult {
  ok: boolean;
  message: L10n;
  discountUSD: number;
  freeShipping: boolean;
}

export function evaluatePromo(state: Pick<DemoState, "promoCodes">, code: string | undefined, merchandiseUSD: number, hasBespoke: boolean): PromoResult {
  const none = { ok: false, discountUSD: 0, freeShipping: false };
  if (!code?.trim()) return { ...none, ok: true, message: { en: "", es: "" } };
  const promo = state.promoCodes.find((p) => p.code.toUpperCase() === code.trim().toUpperCase());
  if (!promo || !promo.active) return { ...none, message: { en: "This code is not valid.", es: "Este código no es válido." } };
  if (merchandiseUSD < promo.minUSD) return { ...none, message: { en: `Minimum purchase of $${promo.minUSD} USD.`, es: `Compra mínima de $${promo.minUSD} USD.` } };
  if (promo.code === "BESPOKE15" && !hasBespoke) return { ...none, message: { en: "Applies to bespoke commissions only.", es: "Aplica solo a obras personalizadas." } };
  if (promo.kind === "shipping") return { ok: true, discountUSD: 0, freeShipping: true, message: promo.description };
  const discountUSD = promo.kind === "percent" ? Math.round(merchandiseUSD * promo.value) / 100 : Math.min(promo.value, merchandiseUSD);
  return { ok: true, discountUSD: Math.round(discountUSD * 100) / 100, freeShipping: false, message: promo.description };
}

export interface CartTotals {
  merchandiseUSD: number;
  pieces: number;
  discountUSD: number;
  shippingUSD: number;
  giftCardUSD: number;
  totalUSD: number;
  promo: PromoResult;
  giftCardError?: L10n;
  depositUSD: number;
  hasBespoke: boolean;
}

export function cartTotals(
  state: Pick<DemoState, "products" | "promoCodes" | "giftCards" | "settings">,
  lines: CartLine[],
  opts: { country: string; promoCode?: string; giftCardCode?: string },
): CartTotals {
  const merchandiseUSD = lines.reduce((s, l) => s + lineUnitUSD(state, l) * l.qty, 0);
  const physical = lines.filter((l) => l.kind !== "giftcard");
  const pieces = physical.reduce((s, l) => s + l.qty, 0);
  const hasBespoke = lines.some((l) => l.kind === "bespoke");
  const promo = evaluatePromo(state, opts.promoCode, merchandiseUSD, hasBespoke);
  const discountUSD = promo.ok ? promo.discountUSD : 0;
  const physicalUSD = physical.reduce((s, l) => s + lineUnitUSD(state, l) * l.qty, 0);
  const shippingUSD = shippingFor(opts.country, pieces, physicalUSD, promo.ok && promo.freeShipping);
  const beforeGift = Math.max(0, merchandiseUSD - discountUSD + shippingUSD);
  let giftCardUSD = 0;
  let giftCardError: L10n | undefined;
  if (opts.giftCardCode?.trim()) {
    const card = state.giftCards.find((g) => g.code.toUpperCase() === opts.giftCardCode!.trim().toUpperCase());
    if (!card) giftCardError = { en: "Gift card not found.", es: "Tarjeta de regalo no encontrada." };
    else if (card.balanceUSD <= 0) giftCardError = { en: "This gift card has no balance.", es: "Esta tarjeta no tiene saldo." };
    else if (lines.some((l) => l.kind === "giftcard")) giftCardError = { en: "Gift cards cannot be used to buy gift cards.", es: "No se puede pagar una tarjeta de regalo con otra." };
    else giftCardUSD = Math.min(card.balanceUSD, beforeGift);
  }
  const totalUSD = Math.round((beforeGift - giftCardUSD) * 100) / 100;
  const bespokeUSD = lines.filter((l) => l.kind === "bespoke").reduce((s, l) => s + lineUnitUSD(state, l) * l.qty, 0);
  const depositUSD = hasBespoke ? Math.min(totalUSD, Math.round((totalUSD - bespokeUSD * (1 - state.settings.depositPct)) * 100) / 100) : totalUSD;
  return { merchandiseUSD, pieces, discountUSD, shippingUSD, giftCardUSD, totalUSD, promo, giftCardError, depositUSD, hasBespoke };
}
