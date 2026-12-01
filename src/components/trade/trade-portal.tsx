"use client";

import { Check, FileText, Minus, Plus, Send, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MediaImage, Wordmark } from "@/components/brand/media";
import { PrefsControls } from "@/components/shop/store-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { EmptyState, Progress, Skeleton } from "@/components/ui/misc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { frameById, SIZES } from "@/lib/demo/art";
import { placeTradeOrder, reportConsignmentSale, requestQuote, respondQuote, validateTradeLines, wholesaleUnit } from "@/lib/demo/engine";
import { balanceUSD, distributorReport, orderProgress, orderStage, STAGE_LABEL } from "@/lib/demo/selectors";
import { useDemo, useDemoAction, useIdempotencyKey, useLang } from "@/lib/demo/store";
import type { DesignSize, QuoteLine } from "@/lib/demo/types";
import { formatDate, money } from "@/lib/utils";

export function TradePortal() {
  const state = useDemo();
  const run = useDemoAction();
  const { tr, l, lang } = useLang();
  const [distId, setDistId] = useState<string | null>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const idem = useIdempotencyKey("trd");
  const [quote, setQuote] = useState<{ items: Record<string, number>; customTitle: string; customSize: DesignSize; customQty: number; notes: string }>({ items: {}, customTitle: "", customSize: "L", customQty: 0, notes: "" });
  const [sold, setSold] = useState<Record<string, number>>({});

  if (!state) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-6 py-12">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="mt-8 h-80" />
      </div>
    );
  }
  const d = state.distributors.find((x) => x.id === (distId ?? state.demoDistributorId)) ?? state.distributors[0]!;
  const rep = distributorReport(state, d.id);
  const cur = state.prefs.currency;
  const fx = state.settings.fxMXN;
  const price = (v: number) => money(v, cur, fx);
  const products = state.products.filter((p) => p.wholesale && p.published);
  const lines = Object.entries(qty)
    .filter(([, q]) => q > 0)
    .map(([k, q]) => {
      const [productId, variantId] = k.split(":");
      return { productId: productId!, variantId: variantId!, qty: q };
    });
  const v = validateTradeLines(state, d, lines);
  const tier = [...state.settings.volumeTiers].sort((a, b) => a.minUnits - b.minUnits).find((t) => v.units < t.minUnits);
  const active = d.status === "active";

  const submitOrder = () => {
    const r = run((s) => placeTradeOrder(s, d.id, lines, idem.get(), note), { notify: true });
    if (r.ok) {
      setQty({});
      setNote("");
      idem.renew();
    }
  };

  const submitQuote = () => {
    const units = Object.values(quote.items).reduce((t, q) => t + q, 0) + quote.customQty;
    const ql: QuoteLine[] = Object.entries(quote.items)
      .filter(([, q]) => q > 0)
      .map(([k, q]) => {
        const [productId, variantId] = k.split(":");
        const p = state.products.find((x) => x.id === productId)!;
        const vv = p.variants.find((x) => x.id === variantId)!;
        return { productId, variantId, title: `${p.name.es} · ${vv.label.es}`, qty: q, unitUSD: wholesaleUnit(state, d, vv.priceUSD, units), retailUSD: vv.priceUSD };
      });
    if (quote.customQty > 0) {
      const size = SIZES.find((s) => s.id === quote.customSize)!;
      const retail = size.baseUSD + frameById("oak").priceUSD[size.id];
      ql.push({ title: quote.customTitle.trim() || tr("Custom project", "Proyecto a la medida"), qty: quote.customQty, unitUSD: wholesaleUnit(state, d, retail, units), retailUSD: retail, custom: true });
    }
    const r = run((s) => requestQuote(s, d.id, ql, quote.notes), { notify: true });
    if (r.ok) setQuote({ items: {}, customTitle: "", customSize: "L", customQty: 0, notes: "" });
  };

  return (
    <div className="flex-1 bg-paper">
      <header className="border-b border-line bg-navy text-ivory">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-5 md:px-8">
          <div className="flex items-center gap-4">
            <Link href="/shop" className="text-ivory">
              <Wordmark className="text-base" />
            </Link>
            <span className="hidden h-6 w-px bg-ivory/25 sm:block" />
            <span className="text-[0.68rem] uppercase tracking-[0.22em] text-ivory/70">Trade Program</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="as" className="text-[0.68rem] uppercase tracking-[0.14em] text-ivory/60">
              {tr("Viewing as", "Viendo como")}
            </label>
            <NativeSelect id="as" value={d.id} onChange={(e) => setDistId(e.target.value)} className="h-8 w-56 border-ivory/25 bg-transparent text-xs text-ivory">
              {state.distributors.map((x) => (
                <option key={x.id} value={x.id} className="text-charcoal">
                  {x.name} {x.status !== "active" ? `(${x.status})` : ""}
                </option>
              ))}
            </NativeSelect>
            <PrefsControls dark />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1400px] px-4 pb-24 pt-10 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">IH Studio Trade Program · {tr("fictitious partner", "socio ficticio")}</p>
            <h1 className="mt-2 font-display text-5xl">{d.name}</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {d.city}, {d.country} · {tr("Partner since", "Socio desde")} {formatDate(d.since, lang)}
            </p>
          </div>
          <dl className="flex flex-wrap gap-8 text-sm">
            <div>
              <dt className="eyebrow">{tr("Trade discount", "Descuento mayorista")}</dt>
              <dd className="mt-1 font-display text-3xl">{d.discountPct}%</dd>
            </div>
            <div>
              <dt className="eyebrow">{tr("Minimum order", "Pedido mínimo")}</dt>
              <dd className="mt-1 font-display text-3xl">
                {d.minUnits} <span className="text-base">{tr("pcs", "pzs")}</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">{tr("Terms", "Condiciones")}</dt>
              <dd className="mt-1 font-display text-3xl">Net 30</dd>
            </div>
          </dl>
        </div>
        <p className="mt-4 text-xs text-ink-soft">{tr("All trade conditions are hypothetical examples for this demo, to be defined by the studio.", "Todas las condiciones son ejemplos hipotéticos de esta demo, por definir con el estudio.")}</p>

        {!active ? (
          <div className="mt-10 border border-clay bg-clay-soft/40 p-8">
            <p className="font-display text-3xl">{d.status === "applied" ? tr("Your application is under review", "Tu solicitud está en revisión") : tr("This account is paused", "Esta cuenta está en pausa")}</p>
            <p className="mt-2 max-w-xl text-sm text-ink-soft">{tr("The studio approves new partners from the Back Office (Distributors). Once approved, wholesale pricing, quotes and ordering are unlocked here.", "El estudio aprueba nuevos socios desde el Back Office (Distribuidores). Una vez aprobada, aquí se habilitan precios mayoristas, cotizaciones y pedidos.")}</p>
            <div className="mt-6 flex gap-2">
              <Button asChild>
                <Link href="/studio/trade">{tr("Open Back Office → Distributors", "Abrir Back Office → Distribuidores")}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/shop/trade">{tr("New application", "Nueva solicitud")}</Link>
              </Button>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="catalog" className="mt-10">
            <TabsList className="flex-wrap">
              <TabsTrigger value="catalog">{tr("Wholesale catalogue", "Catálogo mayorista")}</TabsTrigger>
              <TabsTrigger value="quotes">{tr("Quotes & custom", "Cotizaciones")}</TabsTrigger>
              <TabsTrigger value="orders">{tr("Orders", "Pedidos")}</TabsTrigger>
              <TabsTrigger value="consignment">{tr("Consignment", "Consignación")}</TabsTrigger>
              <TabsTrigger value="reports">{tr("Reports & commissions", "Reportes y comisiones")}</TabsTrigger>
            </TabsList>

            <TabsContent value="catalog" className="mt-8">
              <div className="grid gap-10 xl:grid-cols-[1fr_380px]">
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {products.flatMap((p) =>
                    p.variants.map((vv) => {
                      const k = `${p.id}:${vv.id}`;
                      const q = qty[k] ?? 0;
                      const unit = wholesaleUnit(state, d, vv.priceUSD, Math.max(v.units, 1));
                      const col = state.collections.find((c) => c.id === p.collectionId);
                      const max = p.madeToOrder ? 48 : vv.stock;
                      return (
                        <li key={k} className="border border-line bg-ivory">
                          <MediaImage mediaKey={p.media[0]!} lang={lang} tone={col?.tone} motif={p.motif} compact className="aspect-[4/3]" />
                          <div className="p-4">
                            <p className="text-[0.62rem] uppercase tracking-[0.14em] text-ink-soft">{col ? l(col.name) : ""}</p>
                            <p className="font-display text-xl leading-tight">{l(p.name)}</p>
                            <p className="text-xs text-ink-soft">
                              {l(vv.label)} · {p.madeToOrder ? tr(`made to order ${vv.leadDays}d`, `bajo pedido ${vv.leadDays} d`) : tr(`${vv.stock} in stock`, `${vv.stock} en stock`)}
                            </p>
                            <div className="mt-3 flex items-end justify-between">
                              <div>
                                <p className="text-xs text-ink-soft line-through">{price(vv.priceUSD)}</p>
                                <p className="tabular">{price(unit)}</p>
                              </div>
                              <div className="flex items-center border border-line-strong">
                                <button type="button" disabled={q <= 0} className="cursor-pointer p-2 disabled:opacity-30" aria-label={tr("Decrease", "Disminuir")} onClick={() => setQty({ ...qty, [k]: Math.max(0, q - 1) })}>
                                  <Minus className="size-3" />
                                </button>
                                <span className="w-7 text-center text-sm tabular">{q}</span>
                                <button type="button" disabled={q >= max} className="cursor-pointer p-2 disabled:opacity-30" aria-label={tr("Increase", "Aumentar")} onClick={() => setQty({ ...qty, [k]: q + 1 })}>
                                  <Plus className="size-3" />
                                </button>
                              </div>
                            </div>
                            {vv.hypothetical ? <p className="mt-2 text-[0.6rem] uppercase tracking-[0.12em] text-clay">{tr("Hypothetical size", "Tamaño hipotético")}</p> : null}
                          </div>
                        </li>
                      );
                    }),
                  )}
                </ul>
                <aside className="xl:sticky xl:top-14 xl:self-start">
                  <div className="border border-charcoal bg-ivory p-5">
                    <p className="flex items-center gap-2 font-display text-2xl">
                      <ShoppingCart className="size-5" /> {tr("Wholesale order", "Pedido mayorista")}
                    </p>
                    {lines.length === 0 ? (
                      <p className="mt-4 text-sm text-ink-soft">{tr("Add pieces from the catalogue.", "Agrega piezas del catálogo.")}</p>
                    ) : (
                      <ul className="mt-4 divide-y divide-line text-sm">
                        {v.priced.map((ln) => (
                          <li key={ln.productId + ln.variantId} className="flex justify-between gap-2 py-2">
                            <span>
                              {ln.product ? l(ln.product.name) : ""} × {ln.qty}
                            </span>
                            <span className="tabular">{price(ln.unit * ln.qty)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
                      <div>
                        <div className="flex justify-between text-xs text-ink-soft">
                          <span>
                            {v.units} / {d.minUnits} {tr("pieces minimum", "piezas mínimo")}
                          </span>
                          <span>
                            {price(v.totalUSD)} / {price(d.minOrderUSD)}
                          </span>
                        </div>
                        <Progress value={Math.min(100, (v.units / d.minUnits) * 50 + (v.totalUSD / d.minOrderUSD) * 50)} className="mt-1.5" label={tr("Minimum order progress", "Avance a pedido mínimo")} />
                      </div>
                      {tier ? <p className="text-xs text-petrol">{tr(`Add ${tier.minUnits - v.units} more pieces for an extra ${tier.extraPct}% volume discount.`, `Agrega ${tier.minUnits - v.units} piezas más para ${tier.extraPct}% adicional por volumen.`)}</p> : <p className="text-xs text-petrol">{tr("Top volume tier applied.", "Escala máxima de volumen aplicada.")}</p>}
                      {lines.length && v.errors.length ? (
                        <ul className="space-y-1 text-xs text-danger">
                          {v.errors.map((e) => (
                            <li key={e}>• {e}</li>
                          ))}
                        </ul>
                      ) : null}
                      <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={tr("Notes for the studio (optional)", "Notas para el estudio (opcional)")} aria-label={tr("Notes", "Notas")} />
                      <div className="flex items-baseline justify-between">
                        <span>{tr("Total (excl. freight)", "Total (sin flete)")}</span>
                        <span className="font-display text-3xl tabular">{price(v.totalUSD)}</span>
                      </div>
                      <Button className="w-full" size="lg" disabled={!lines.length || v.errors.length > 0} onClick={submitOrder}>
                        {tr("Place order · Net 30", "Confirmar pedido · crédito 30 días")}
                      </Button>
                      <p className="text-[0.68rem] text-ink-soft">{tr("The order goes straight to the studio's production board and finance (receivable).", "El pedido entra directo al tablero de producción y a finanzas (cuenta por cobrar).")}</p>
                    </div>
                  </div>
                </aside>
              </div>
            </TabsContent>

            <TabsContent value="quotes" className="mt-8">
              <div className="grid gap-10 xl:grid-cols-[1fr_1fr]">
                <div className="border border-line bg-ivory p-6">
                  <p className="font-display text-3xl">{tr("Request a quote", "Solicitar cotización")}</p>
                  <p className="mt-1 text-sm text-ink-soft">{tr("Volume purchases and custom projects (hospitality, lobbies, residential).", "Compras por volumen y proyectos a la medida (hotelería, lobbies, residencial).")}</p>
                  <div className="mt-5 max-h-64 space-y-2 overflow-y-auto pr-1">
                    {products.flatMap((p) =>
                      p.variants.map((vv) => {
                        const k = `${p.id}:${vv.id}`;
                        return (
                          <label key={k} className="flex items-center justify-between gap-3 border-b border-line py-2 text-sm">
                            <span>
                              {l(p.name)} · {l(vv.label)}
                            </span>
                            <Input type="number" min={0} max={200} className="h-8 w-20" aria-label={`${l(p.name)} ${l(vv.label)}`} value={quote.items[k] ?? 0} onChange={(e) => setQuote({ ...quote, items: { ...quote.items, [k]: Math.max(0, Math.floor(Number(e.target.value) || 0)) } })} />
                          </label>
                        );
                      }),
                    )}
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_110px_90px]">
                    <Field label={tr("Custom project", "Proyecto a la medida")} htmlFor="q-ct">
                      <Input id="q-ct" value={quote.customTitle} placeholder={tr("e.g. Lobby series in sand & petrol", "p. ej. Serie para lobby arena y petróleo")} onChange={(e) => setQuote({ ...quote, customTitle: e.target.value })} />
                    </Field>
                    <Field label={tr("Size", "Tamaño")} htmlFor="q-cs">
                      <NativeSelect id="q-cs" value={quote.customSize} onChange={(e) => setQuote({ ...quote, customSize: e.target.value as DesignSize })}>
                        {SIZES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.id} · {s.w}×{s.h}
                          </option>
                        ))}
                      </NativeSelect>
                    </Field>
                    <Field label={tr("Qty", "Cant.")} htmlFor="q-cq">
                      <Input id="q-cq" type="number" min={0} value={quote.customQty} onChange={(e) => setQuote({ ...quote, customQty: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
                    </Field>
                  </div>
                  <Field label={tr("Project notes", "Notas del proyecto")} htmlFor="q-n" className="mt-3">
                    <Textarea id="q-n" value={quote.notes} onChange={(e) => setQuote({ ...quote, notes: e.target.value })} />
                  </Field>
                  <Button className="mt-4" onClick={submitQuote}>
                    <Send /> {tr("Request quote", "Solicitar cotización")}
                  </Button>
                </div>
                <div>
                  <p className="eyebrow">{tr("Your quotes", "Tus cotizaciones")}</p>
                  {rep.quotes.length === 0 ? (
                    <EmptyState className="mt-4" title={tr("No quotes yet.", "Aún no hay cotizaciones.")} />
                  ) : (
                    <ul className="mt-4 space-y-4">
                      {rep.quotes.map((q) => (
                        <li key={q.id} className="border border-line bg-ivory p-5">
                          <div className="flex items-center justify-between">
                            <p className="font-display text-2xl">{q.number}</p>
                            <Badge tone={q.status === "sent" ? "clay" : q.status === "converted" ? "olive" : "neutral"}>
                              {q.status === "sent" ? tr("Awaiting your answer", "Esperando respuesta") : q.status === "converted" ? tr("Converted to order", "Convertida en pedido") : tr("Declined", "Declinada")}
                            </Badge>
                          </div>
                          <p className="text-xs text-ink-soft">
                            {formatDate(q.createdAt, lang)} · {tr("valid until", "vigente hasta")} {formatDate(q.validUntil, lang)}
                          </p>
                          <ul className="mt-3 divide-y divide-line text-sm">
                            {q.lines.map((ln, i) => (
                              <li key={i} className="flex justify-between gap-3 py-1.5">
                                <span>
                                  {ln.title} × {ln.qty} {ln.custom ? <Badge tone="clay">{tr("custom", "a la medida")}</Badge> : null}
                                </span>
                                <span className="tabular">{price(ln.unitUSD * ln.qty)}</span>
                              </li>
                            ))}
                          </ul>
                          {q.notes ? <p className="mt-2 text-xs italic text-ink-soft">“{q.notes}”</p> : null}
                          {q.status === "sent" ? (
                            <div className="mt-4 flex gap-2">
                              <Button size="sm" onClick={() => run((s) => respondQuote(s, q.id, true), { notify: true })}>
                                <Check /> {tr("Accept & order", "Aceptar y pedir")}
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => run((s) => respondQuote(s, q.id, false), { notify: true })}>
                                <X /> {tr("Decline", "Declinar")}
                              </Button>
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-4 text-xs text-ink-soft">{tr("Prices are calculated automatically from the partner's conditions and subject to studio validation.", "Los precios se calculan automáticamente con las condiciones del socio y están sujetos a validación del estudio.")}</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="orders" className="mt-8">
              {rep.orders.length === 0 ? (
                <EmptyState title={tr("No orders yet.", "Aún no hay pedidos.")} />
              ) : (
                <ul className="divide-y divide-line border-y border-line">
                  {rep.orders.map((o) => {
                    const due = balanceUSD(state, o);
                    return (
                      <li key={o.id} className="grid gap-3 py-5 md:grid-cols-[1fr_1fr_auto] md:items-center">
                        <div>
                          <p className="font-display text-2xl">{o.number}</p>
                          <p className="text-xs text-ink-soft">
                            {formatDate(o.createdAt, lang)} · {o.lines.reduce((t, ln) => t + ln.qty, 0)} {tr("pieces", "piezas")}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm">{l(STAGE_LABEL[orderStage(state, o)])}</p>
                          <Progress value={orderProgress(state, o) * 100} className="mt-2" label={tr("Progress", "Avance")} />
                        </div>
                        <div className="text-right text-sm">
                          <p className="tabular">{price(o.totalUSD)}</p>
                          {due > 0 ? <Badge tone="clay">{tr("Invoice open", "Factura abierta")} · {price(due)}</Badge> : <Badge tone="olive">{tr("Paid", "Pagado")}</Badge>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </TabsContent>

            <TabsContent value="consignment" className="mt-8">
              <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
                <div>
                  <p className="eyebrow">{tr("Pieces on your floor", "Piezas en tu espacio")}</p>
                  {state.consignments.filter((c) => c.distributorId === d.id).length === 0 ? (
                    <EmptyState className="mt-4" title={tr("No consignment pieces.", "Sin piezas en consignación.")} body={tr("The studio places consignment pieces from its Back Office.", "El estudio asigna piezas en consignación desde su Back Office.")} />
                  ) : (
                    <ul className="mt-4 divide-y divide-line border-y border-line">
                      {state.consignments
                        .filter((c) => c.distributorId === d.id)
                        .map((c) => {
                          const p = state.products.find((x) => x.id === c.productId);
                          const left = c.qty - c.sold;
                          const n = sold[c.id] ?? 1;
                          return (
                            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                              <div>
                                <p className="font-display text-xl">{p ? l(p.name) : ""}</p>
                                <p className="text-xs text-ink-soft">
                                  {left} {tr("on floor", "en piso")} · {c.sold} {tr("sold", "vendidas")} · {tr("retail", "público")} {price(c.retailUSD)}
                                </p>
                              </div>
                              {left > 0 ? (
                                <div className="flex items-center gap-2">
                                  <Input type="number" min={1} max={left} value={n} onChange={(e) => setSold({ ...sold, [c.id]: Math.max(1, Math.min(left, Math.floor(Number(e.target.value) || 1))) })} className="h-8 w-16" aria-label={tr("Units sold", "Piezas vendidas")} />
                                  <Button size="sm" variant="outline" onClick={() => run((s) => reportConsignmentSale(s, c.id, n), { notify: true })}>
                                    {tr("Report sale", "Reportar venta")}
                                  </Button>
                                </div>
                              ) : (
                                <Badge tone="olive">{tr("Sold out", "Agotada")}</Badge>
                              )}
                            </li>
                          );
                        })}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="eyebrow">{tr("Settlements", "Liquidaciones")}</p>
                  <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
                    {rep.settlements.map((st) => (
                      <li key={st.id} className="flex items-center justify-between py-3">
                        <span>
                          <FileText className="mr-1 inline size-3.5" /> {st.number} · {formatDate(st.createdAt, lang)}
                          <span className="block text-xs text-ink-soft">
                            {tr("Gross", "Bruto")} {price(st.grossUSD)} · {tr("your commission", "tu comisión")} {price(st.commissionUSD)}
                          </span>
                        </span>
                        <span className="text-right">
                          <span className="tabular">{price(st.netUSD)}</span>
                          <span className="block text-xs">{st.status === "paid" ? tr("paid to studio", "pagada al estudio") : tr("pending", "pendiente")}</span>
                        </span>
                      </li>
                    ))}
                    {!rep.settlements.length ? <li className="py-3 text-ink-soft">{tr("No settlements yet.", "Sin liquidaciones.")}</li> : null}
                  </ul>
                  <p className="mt-3 text-xs text-ink-soft">
                    {tr("Unsettled sales", "Ventas por liquidar")}: {price(rep.unsettled)} · {tr("commission", "comisión")} {d.consignmentCommissionPct}%. {tr("The studio generates settlements monthly from its Back Office.", "El estudio genera liquidaciones mensuales desde su Back Office.")}
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reports" className="mt-8">
              <dl className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
                {[
                  [tr("Wholesale purchases", "Compras mayoristas"), price(rep.purchases)],
                  [tr("Pieces purchased", "Piezas compradas"), String(rep.units)],
                  [tr("Retail value", "Valor a precio público"), price(rep.retailValue)],
                  [tr("Your estimated margin", "Tu margen estimado"), price(rep.marginForPartner)],
                  [tr("On consignment", "En consignación"), `${rep.onConsignment} · ${price(rep.consignedValue)}`],
                  [tr("Consignment sold", "Vendidas en consignación"), String(rep.soldConsigned)],
                  [tr("Commissions earned", "Comisiones generadas"), price(rep.commissionsEarned)],
                  [tr("Open invoices", "Facturas abiertas"), price(rep.openInvoices)],
                ].map(([k, val]) => (
                  <div key={k} className="bg-ivory p-5">
                    <dt className="eyebrow">{k}</dt>
                    <dd className="mt-2 font-display text-3xl tabular">{val}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-ink-soft">{tr("Illustrative report computed from the shared demo data.", "Reporte ilustrativo calculado con los datos compartidos de la demo.")}</p>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
