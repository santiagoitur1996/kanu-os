"use client";

import { CheckCircle2, CreditCard, Landmark, Lock, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { MediaImage } from "@/components/brand/media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/misc";
import { COUNTRIES, cartTotals, lineUnitUSD } from "@/lib/demo/commerce";
import { checkout, setPrefs } from "@/lib/demo/engine";
import { useDemo, useDemoAction, useIdempotencyKey, useLang } from "@/lib/demo/store";
import type { Order } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { PageLoading, usePrice } from "./store-shell";

export function Checkout() {
  const state = useDemo();
  const run = useDemoAction();
  const { tr, l, lang } = useLang();
  const price = usePrice();
  const demo = state?.customers.find((c) => c.id === state.demoCustomerId);
  const idem = useIdempotencyKey("chk");
  const [form, setForm] = useState<{ name: string; email: string; line1: string; city: string; region: string; postal: string } | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState("");
  const [giftInput, setGiftInput] = useState("");
  const [gift, setGift] = useState("");
  const [method, setMethod] = useState<"card" | "transfer" | "paypal">("card");
  const [cardOutcome, setCardOutcome] = useState<"approved" | "declined">("approved");
  const [plan, setPlan] = useState<"full" | "deposit">("deposit");
  const [placed, setPlaced] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  if (!state || !demo) return <PageLoading />;

  const f = form ?? {
    name: demo.name,
    email: demo.email,
    line1: demo.address?.line1 ?? "",
    city: demo.address?.city ?? demo.city,
    region: demo.address?.region ?? "",
    postal: demo.address?.postal ?? "",
  };
  const country = state.prefs.country;
  const currency = state.prefs.currency;
  const fx = state.settings.fxMXN;

  if (placed) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto size-10 text-petrol" strokeWidth={1.2} />
        <p className="eyebrow mt-6">{tr("Order confirmed (simulated)", "Pedido confirmado (simulado)")}</p>
        <h1 className="mt-3 font-display text-5xl">{tr("Thank you.", "Gracias.")}</h1>
        <p className="mt-4 text-ink-soft">
          {tr("Your order", "Tu pedido")} <strong className="text-charcoal">{placed.number}</strong> {tr("is now in the studio's production queue.", "ya está en la cola de producción del estudio.")}
        </p>
        <ul className="mx-auto mt-8 max-w-md space-y-2 border-y border-line py-6 text-left text-sm text-ink-soft">
          <li>✓ {tr("Simulated payment recorded and receipt issued", "Pago simulado registrado y comprobante emitido")}</li>
          <li>✓ {tr("Production sheet generated, materials reserved", "Ficha de producción generada y materiales reservados")}</li>
          <li>✓ {tr("Studio Back Office and finance indicators updated", "Back Office e indicadores financieros actualizados")}</li>
          <li>✓ {tr("Tracking available in your client portal", "Seguimiento disponible en tu portal de clientes")}</li>
          {placed.issuedGiftCards.length ? <li>✓ {tr("Gift card codes", "Códigos de regalo")}: {placed.issuedGiftCards.join(", ")}</li> : null}
        </ul>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href={`/account?order=${placed.id}`}>{tr("Track my order", "Seguir mi pedido")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/studio/production">{tr("See it in the Back Office", "Verlo en el Back Office")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!state.cart.length) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-24">
        <EmptyState title={tr("Your bag is empty.", "Tu bolsa está vacía.")}>
          <Button asChild>
            <Link href="/shop/catalog">{tr("Browse the shop", "Ver la tienda")}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/designer">Bespoke Designer</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const totals = cartTotals(state, state.cart, { country, promoCode: promo, giftCardCode: gift });
  const effectivePlan = totals.hasBespoke ? plan : "full";
  const payNow = effectivePlan === "deposit" ? totals.depositUSD : totals.totalUSD;
  const set = (k: keyof typeof f, v: string) => setForm({ ...f, [k]: v });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = run(
      (s) =>
        checkout(s, {
          idempotencyKey: idem.get(),
          customer: { name: f.name, email: f.email },
          shipTo: { name: f.name, line1: f.line1, city: f.city, region: f.region, postal: f.postal, country },
          currency,
          promoCode: promo,
          giftCardCode: gift,
          method,
          plan: effectivePlan,
          card: cardOutcome,
        }),
      { notify: true },
    );
    setBusy(false);
    if (r.ok) {
      setPlaced(r.data);
      idem.renew();
      window.scrollTo({ top: 0 });
    }
  };

  const methodBtn = (m: typeof method, icon: React.ReactNode, label: string, hint: string) => (
    <button type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)} className={cn("flex cursor-pointer items-start gap-3 border p-4 text-left transition", method === m ? "border-charcoal bg-paper" : "border-line-strong hover:border-charcoal")}>
      <span className="mt-0.5 text-petrol">{icon}</span>
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
    </button>
  );

  return (
    <form onSubmit={submit} className="mx-auto grid w-full max-w-[1280px] gap-12 px-4 pb-24 pt-10 md:px-8 lg:grid-cols-[1fr_420px]">
      <div>
        <p className="eyebrow">{tr("Checkout · simulated", "Pago · simulado")}</p>
        <h1 className="mt-2 font-display text-5xl">{tr("Checkout", "Finalizar compra")}</h1>
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
          <Lock className="size-3.5" /> {tr("No real payment is processed. Data stays in this browser.", "No se procesa ningún pago real. Los datos se quedan en este navegador.")}
        </p>

        <section className="mt-10">
          <h2 className="eyebrow">{tr("Contact", "Contacto")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={tr("Full name", "Nombre completo")} htmlFor="c-name">
              <Input id="c-name" required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
            </Field>
            <Field label={tr("Email", "Correo")} htmlFor="c-email" hint={tr("Fictitious data only.", "Usa solo datos ficticios.")}>
              <Input id="c-email" type="email" required value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
            </Field>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="eyebrow">{tr("Shipping", "Envío")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={tr("Address", "Dirección")} htmlFor="c-line1" className="sm:col-span-2">
              <Input id="c-line1" required value={f.line1} onChange={(e) => set("line1", e.target.value)} autoComplete="street-address" />
            </Field>
            <Field label={tr("City", "Ciudad")} htmlFor="c-city">
              <Input id="c-city" required value={f.city} onChange={(e) => set("city", e.target.value)} />
            </Field>
            <Field label={tr("State / Region", "Estado / Región")} htmlFor="c-region">
              <Input id="c-region" value={f.region} onChange={(e) => set("region", e.target.value)} />
            </Field>
            <Field label={tr("Postal code", "Código postal")} htmlFor="c-postal">
              <Input id="c-postal" value={f.postal} onChange={(e) => set("postal", e.target.value)} />
            </Field>
            <Field label={tr("Country", "País")} htmlFor="c-country">
              <NativeSelect id="c-country" value={country} onChange={(e) => run((s) => setPrefs(s, { country: e.target.value }))}>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name[lang]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label={tr("Pay in", "Pagar en")} htmlFor="c-cur">
              <NativeSelect id="c-cur" value={currency} onChange={(e) => run((s) => setPrefs(s, { currency: e.target.value as "USD" | "MXN" }))}>
                <option value="USD">USD</option>
                <option value="MXN">MXN</option>
              </NativeSelect>
            </Field>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="eyebrow">{tr("Payment", "Pago")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label={tr("Payment method", "Método de pago")}>
            {methodBtn("card", <CreditCard className="size-4" />, tr("Card", "Tarjeta"), tr("Charged instantly (simulated)", "Cargo inmediato (simulado)"))}
            {methodBtn("transfer", <Landmark className="size-4" />, tr("Bank transfer", "Transferencia"), tr("Pending until the studio confirms", "Pendiente hasta que el estudio confirme"))}
            {methodBtn("paypal", <Wallet className="size-4" />, "PayPal", tr("Simulated redirect", "Redirección simulada"))}
          </div>
          {method === "card" ? (
            <div className="mt-4 border border-dashed border-line-strong p-4">
              <p className="text-xs text-ink-soft">{tr("Test outcome for the demo:", "Resultado de prueba para la demo:")}</p>
              <div className="mt-2 flex gap-2">
                {(["approved", "declined"] as const).map((o) => (
                  <button key={o} type="button" aria-pressed={cardOutcome === o} onClick={() => setCardOutcome(o)} className={cn("cursor-pointer border px-3 py-1.5 text-xs", cardOutcome === o ? "border-charcoal bg-charcoal text-ivory" : "border-line-strong text-ink-soft")}>
                    {o === "approved" ? tr("Approved", "Aprobado") : tr("Declined", "Rechazado")}
                  </button>
                ))}
              </div>
              <p className="mt-3 font-mono text-xs tracking-wider text-ink-soft">4242 4242 4242 4242 · 12/29 · 123 ({tr("demo", "demo")})</p>
            </div>
          ) : null}
          {totals.hasBespoke ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={tr("Payment plan", "Plan de pago")}>
              {(
                [
                  ["deposit", tr("50% deposit now", "Anticipo de 50%"), tr("Balance due before shipping", "Saldo antes del envío")],
                  ["full", tr("Pay in full", "Pago total"), tr("Nothing pending later", "Sin saldos pendientes")],
                ] as const
              ).map(([k, label, hint]) => (
                <button key={k} type="button" role="radio" aria-checked={plan === k} onClick={() => setPlan(k)} className={cn("cursor-pointer border p-4 text-left transition", plan === k ? "border-charcoal bg-paper" : "border-line-strong")}>
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block text-xs text-ink-soft">{hint}</span>
                </button>
              ))}
            </div>
          ) : null}
        </section>
      </div>

      <aside className="lg:sticky lg:top-36 lg:self-start">
        <div className="border border-line bg-paper p-6">
          <h2 className="font-display text-2xl">{tr("Order summary", "Resumen")}</h2>
          <ul className="mt-4 divide-y divide-line">
            {state.cart.map((c) => {
              const p = state.products.find((x) => x.id === c.productId);
              return (
                <li key={c.id} className="flex gap-3 py-3">
                  <div className="w-14 shrink-0">
                    {c.kind === "bespoke" && c.design ? <Artwork design={c.design} /> : c.kind === "giftcard" ? <div className="flex aspect-[4/5] items-center justify-center bg-navy font-display italic text-ivory">IH</div> : <MediaImage mediaKey={p?.media[0] ?? ""} compact motif={p?.motif} className="aspect-[4/5]" />}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate">{c.kind === "bespoke" ? tr("Bespoke commission", "Obra personalizada") : c.kind === "giftcard" ? tr("Gift card", "Tarjeta de regalo") : p ? l(p.name) : ""}</p>
                    <p className="text-xs text-ink-soft">× {c.qty}</p>
                  </div>
                  <p className="text-sm tabular">{price(lineUnitUSD(state, c) * c.qty)}</p>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 space-y-3 border-t border-line pt-4">
            <div className="flex gap-2">
              <label htmlFor="promo" className="sr-only">
                {tr("Promo code", "Código promocional")}
              </label>
              <Input id="promo" placeholder={tr("Promo code", "Código promocional")} value={promoInput} onChange={(e) => setPromoInput(e.target.value)} className="h-9" />
              <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => setPromo(promoInput.trim().toUpperCase())}>
                {tr("Apply", "Aplicar")}
              </Button>
            </div>
            {promo ? <p className={cn("text-xs", totals.promo.ok ? "text-petrol" : "text-danger")}>{totals.promo.ok ? `${promo} · ${l(totals.promo.message)}` : l(totals.promo.message)}</p> : <p className="text-[0.68rem] text-ink-soft">{tr("Try WELCOME10, BESPOKE15 or FREESHIP", "Prueba WELCOME10, BESPOKE15 o FREESHIP")}</p>}
            <div className="flex gap-2">
              <label htmlFor="gift" className="sr-only">
                {tr("Gift card", "Tarjeta de regalo")}
              </label>
              <Input id="gift" placeholder={tr("Gift card code", "Código de tarjeta de regalo")} value={giftInput} onChange={(e) => setGiftInput(e.target.value)} className="h-9" />
              <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => setGift(giftInput.trim().toUpperCase())}>
                {tr("Redeem", "Canjear")}
              </Button>
            </div>
            {gift ? <p className={cn("text-xs", totals.giftCardError ? "text-danger" : "text-petrol")}>{totals.giftCardError ? l(totals.giftCardError) : `${gift} · −${price(totals.giftCardUSD)}`}</p> : null}
          </div>

          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">{tr("Subtotal", "Subtotal")}</dt>
              <dd className="tabular">{price(totals.merchandiseUSD)}</dd>
            </div>
            {totals.discountUSD ? (
              <div className="flex justify-between text-petrol">
                <dt>{tr("Discount", "Descuento")}</dt>
                <dd className="tabular">−{price(totals.discountUSD)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-ink-soft">{tr("Shipping (simulated)", "Envío (simulado)")}</dt>
              <dd className="tabular">{totals.shippingUSD ? price(totals.shippingUSD) : tr("Complimentary", "Sin costo")}</dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt>{tr("Taxes & duties", "Impuestos y aranceles")}</dt>
              <dd className="text-xs">{tr("Calculated at integration", "Se calculan en la integración")}</dd>
            </div>
            {totals.giftCardUSD ? (
              <div className="flex justify-between text-petrol">
                <dt>{tr("Gift card", "Tarjeta de regalo")}</dt>
                <dd className="tabular">−{price(totals.giftCardUSD)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-medium">{tr("Total", "Total")}</dt>
              <dd className="font-display text-3xl tabular">{price(totals.totalUSD)}</dd>
            </div>
            {currency === "MXN" ? <p className="text-right text-[0.68rem] text-ink-soft">{tr("Reference rate", "Tipo de cambio de referencia")}: 1 USD = {fx} MXN · {money(totals.totalUSD, "USD")}</p> : null}
            {effectivePlan === "deposit" ? (
              <div className="flex justify-between text-sm">
                <dt>
                  <Badge tone="clay">{tr("Due today", "A pagar hoy")}</Badge>
                </dt>
                <dd className="tabular">{price(payNow)}</dd>
              </div>
            ) : null}
          </dl>
          <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>
            {method === "transfer" ? tr("Place order · pay by transfer", "Confirmar · pagar por transferencia") : `${tr("Pay", "Pagar")} ${price(payNow)}`}
          </Button>
        </div>
      </aside>
    </form>
  );
}
