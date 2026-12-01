"use client";

import { Check, CircleDashed, FileText, Gift, MapPin, MessageSquare, Package, PenLine, Send, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { MediaImage } from "@/components/brand/media";
import { PageLoading, usePrice } from "@/components/shop/store-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/input";
import { EmptyState, Progress } from "@/components/ui/misc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { countryByCode } from "@/lib/demo/commerce";
import { approveDesign, confirmDelivery, payPending, requestModification, sendMessage, updateShipTo } from "@/lib/demo/engine";
import { balanceUSD, jobsOf, orderProgress, orderStage, STAGE_LABEL } from "@/lib/demo/selectors";
import { useDemo, useDemoAction, useLang } from "@/lib/demo/store";
import type { DemoState, Order, Payment } from "@/lib/demo/types";
import { cn, formatDate, initials, money } from "@/lib/utils";

function Timeline({ state, order }: { state: DemoState; order: Order }) {
  const { l, lang } = useLang();
  const jobs = jobsOf(state, order.id);
  const ref = jobs.reduce((a, b) => (b.path.length > a.path.length ? b : a), jobs[0]!);
  if (!ref) return null;
  const current = orderStage(state, order);
  const idx = ref.path.indexOf(current);
  const when = (st: string) => jobs.flatMap((j) => j.history).filter((h) => h.stage === st).sort((a, b) => a.at.localeCompare(b.at))[0]?.at;
  return (
    <ol className="relative grid gap-0 sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ ["--n" as string]: ref.path.length }}>
      {ref.path.map((st, i) => {
        const done = i < idx || current === "delivered";
        const now = i === idx && current !== "delivered";
        const at = when(st);
        return (
          <li key={st} className="relative flex gap-3 pb-5 sm:flex-col sm:gap-2 sm:pb-0 sm:pr-2">
            <div className="flex items-center sm:w-full">
              <span className={cn("relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border", done ? "border-petrol bg-petrol text-ivory" : now ? "border-petrol bg-ivory text-petrol" : "border-line-strong bg-ivory text-ink-soft")}>
                {done ? <Check className="size-3" /> : now ? <CircleDashed className="size-3 animate-[spin_6s_linear_infinite]" /> : null}
              </span>
              {i < ref.path.length - 1 ? <span className={cn("hidden h-px flex-1 sm:block", done ? "bg-petrol" : "bg-line-strong")} /> : null}
            </div>
            <div>
              <p className={cn("text-[0.78rem]", now ? "font-semibold text-charcoal" : done ? "text-charcoal" : "text-ink-soft")}>{l(STAGE_LABEL[st])}</p>
              {at && (done || now) ? <p className="text-[0.68rem] text-ink-soft">{formatDate(at, lang, { day: "numeric", month: "short" })}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ReceiptDialog({ payment, order, onClose }: { payment: Payment | null; order?: Order; onClose: () => void }) {
  const { tr, lang } = useLang();
  return (
    <Dialog open={!!payment} onOpenChange={(o) => !o && onClose()}>
      {payment ? (
        <DialogContent title={`${tr("Receipt", "Comprobante")} ${payment.receipt}`} description={tr("Simulated receipt · not a tax document", "Comprobante simulado · no es un documento fiscal")}>
          <dl className="mt-2 divide-y divide-line text-sm">
            {[
              [tr("Order", "Pedido"), order?.number ?? "—"],
              [tr("Date", "Fecha"), formatDate(payment.paidAt ?? payment.createdAt, lang)],
              [tr("Concept", "Concepto"), payment.kind === "deposit" ? tr("Deposit", "Anticipo") : payment.kind === "balance" ? tr("Balance", "Saldo") : tr("Payment", "Pago")],
              [tr("Method", "Método"), payment.method],
              [tr("Amount", "Importe"), payment.currency === "MXN" ? `${money(payment.amountUSD, "MXN", payment.amountLocal / payment.amountUSD)}` : money(payment.amountUSD, "USD")],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2.5">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="tabular">{v}</dd>
              </div>
            ))}
          </dl>
          <Button variant="outline" className="mt-6" onClick={() => window.print()}>
            <FileText /> {tr("Print", "Imprimir")}
          </Button>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function OrderDetail({ state, order }: { state: DemoState; order: Order }) {
  const run = useDemoAction();
  const { tr, l, lang } = useLang();
  const price = usePrice();
  const [msg, setMsg] = useState("");
  const [change, setChange] = useState("");
  const [changeOpen, setChangeOpen] = useState(false);
  const [addrOpen, setAddrOpen] = useState(false);
  const [addr, setAddr] = useState(order.shipTo);
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const stage = orderStage(state, order);
  const jobs = jobsOf(state, order.id);
  const payments = state.payments.filter((p) => p.orderId === order.id);
  const pending = payments.filter((p) => p.status === "pending");
  const due = balanceUSD(state, order);
  const bespoke = order.lines.find((ln) => ln.kind === "bespoke" && ln.design);
  const fmtLocal = (p: Payment) => (p.currency === "MXN" ? money(p.amountUSD, "MXN", p.amountLocal / p.amountUSD) : money(p.amountUSD, "USD"));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            {tr("Order", "Pedido")} · {formatDate(order.createdAt, lang)}
          </p>
          <h2 className="mt-1 font-display text-5xl">{order.number}</h2>
        </div>
        <div className="text-right">
          <Badge tone={stage === "delivered" ? "olive" : stage === "approval" ? "clay" : "petrol"}>{l(STAGE_LABEL[stage])}</Badge>
          <p className="mt-2 text-sm tabular">{price(order.totalUSD + order.giftCardUSD)}</p>
        </div>
      </div>

      {jobs.length ? (
        <section aria-label={tr("Production tracking", "Seguimiento de producción")} className="border-y border-line py-6">
          <Timeline state={state} order={order} />
        </section>
      ) : null}

      {/* Aprobación de diseño */}
      {bespoke?.design && order.approval !== "not_required" ? (
        <section className={cn("grid gap-6 border p-6 md:grid-cols-[220px_1fr]", order.approval === "awaiting_customer" ? "border-clay bg-clay-soft/40" : "border-line")}>
          <div className="bg-paper p-4">
            <Artwork design={bespoke.design} />
          </div>
          <div>
            <p className="eyebrow">{tr("Design approval", "Aprobación de diseño")}</p>
            <p className="mt-2 font-display text-3xl">
              {order.approval === "awaiting_customer"
                ? tr(`Proof v${order.proofVersion} is ready for you`, `La prueba v${order.proofVersion} está lista`)
                : order.approval === "approved"
                  ? tr("Design approved", "Diseño aprobado")
                  : order.approval === "changes_requested"
                    ? tr("Changes requested — the artist is revising", "Cambios solicitados: la artista está ajustando")
                    : tr("The artist is preparing your proof", "La artista está preparando tu prueba")}
            </p>
            <p className="mt-2 max-w-lg text-sm text-ink-soft">{tr("Conceptual proof. Paper, folds and colour on the final piece will vary slightly; that is part of its handmade nature.", "Prueba conceptual. El papel, los pliegues y el color de la pieza final variarán ligeramente: es parte de su naturaleza artesanal.")}</p>
            {order.approval === "awaiting_customer" ? (
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="petrol" onClick={() => run((s) => approveDesign(s, order.id), { notify: true })}>
                  <Check /> {tr("Approve design", "Aprobar diseño")}
                </Button>
                <Button variant="outline" onClick={() => setChangeOpen(true)}>
                  <PenLine /> {tr("Request changes", "Solicitar cambios")}
                </Button>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Piezas */}
        <section>
          <h3 className="eyebrow">{tr("Pieces", "Piezas")}</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {order.lines.map((ln) => {
              const job = jobs.find((j) => j.lineId === ln.id);
              const product = state.products.find((p) => p.id === ln.productId);
              return (
                <li key={ln.id} className="flex gap-4 py-4">
                  <div className="w-16 shrink-0">
                    {ln.design ? <Artwork design={ln.design} /> : ln.kind === "giftcard" ? <div className="flex aspect-[4/5] items-center justify-center bg-navy font-display italic text-ivory">IH</div> : <MediaImage mediaKey={product?.media[0] ?? ""} compact motif={product?.motif} className="aspect-[4/5]" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl leading-tight">{l(ln.title)}</p>
                    <p className="text-xs text-ink-soft">{ln.detail.replace(" [stock]", "")} · × {ln.qty}</p>
                    {job ? (
                      <p className="mt-1 text-xs text-petrol">
                        {l(STAGE_LABEL[job.stage])} · {tr("est.", "estimado")} {formatDate(job.dueDate, lang, { day: "numeric", month: "short" })}
                      </p>
                    ) : null}
                  </div>
                  <p className="text-sm tabular">{price(ln.unitUSD * ln.qty)}</p>
                </li>
              );
            })}
          </ul>
          {order.issuedGiftCards.length ? (
            <p className="mt-3 text-sm">
              <Gift className="mr-1 inline size-4 text-petrol" /> {tr("Gift card codes", "Códigos de regalo")}: <span className="font-mono">{order.issuedGiftCards.join(", ")}</span>
            </p>
          ) : null}
        </section>

        {/* Pagos */}
        <section>
          <h3 className="eyebrow">{tr("Payments & receipts", "Pagos y comprobantes")}</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p>{p.kind === "deposit" ? tr("Deposit", "Anticipo") : p.kind === "balance" ? tr("Balance", "Saldo") : p.method === "giftcard" ? tr("Gift card", "Tarjeta de regalo") : tr("Payment", "Pago")}</p>
                  <p className="text-xs text-ink-soft">
                    {p.method} · {p.status === "paid" ? formatDate(p.paidAt ?? p.createdAt, lang) : tr("pending", "pendiente")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tabular">{fmtLocal(p)}</span>
                  {p.status === "paid" ? (
                    <button type="button" className="cursor-pointer text-xs underline underline-offset-4" onClick={() => setReceipt(p)}>
                      {p.receipt}
                    </button>
                  ) : (
                    <Button size="sm" variant="clay" onClick={() => run((s) => payPending(s, p.id, "customer"), { notify: true })}>
                      {tr("Pay now", "Pagar")}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-soft">
            {due > 0 ? tr(`Outstanding: ${price(due)}. The piece ships once the balance is settled.`, `Pendiente: ${price(due)}. La pieza se envía al liquidar el saldo.`) : tr("Fully paid. Thank you.", "Pagado en su totalidad. Gracias.")}
            {pending.some((p) => p.method === "transfer") ? ` ${tr("Transfers are confirmed by the studio (simulated); you can also pay by card here.", "Las transferencias las confirma el estudio (simulado); también puedes pagar con tarjeta aquí.")}` : ""}
          </p>
        </section>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Envío */}
        <section>
          <h3 className="eyebrow">{tr("Delivery", "Entrega")}</h3>
          <div className="mt-3 border border-line p-5">
            <p className="flex items-start gap-2 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-petrol" />
              <span>
                {order.shipTo.name}
                <br />
                {order.shipTo.line1}, {order.shipTo.city} {order.shipTo.region} {order.shipTo.postal}
                <br />
                {countryByCode(order.shipTo.country).name[lang]}
              </span>
            </p>
            {!order.shippedAt ? (
              <Button variant="link" className="mt-3 text-xs" onClick={() => { setAddr(order.shipTo); setAddrOpen(true); }}>
                {tr("Edit shipping address", "Editar dirección de envío")}
              </Button>
            ) : null}
            {order.tracking ? (
              <div className="mt-4 border-t border-line pt-4">
                <p className="flex items-center gap-2 text-sm">
                  <Truck className="size-4 text-petrol" /> {order.carrier}
                </p>
                <p className="mt-1 font-mono text-sm tracking-wider">{order.tracking}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-ink-soft">
                  {order.deliveredAt ? <li>● {formatDate(order.deliveredAt, lang)} · {tr("Delivered", "Entregado")}</li> : <li>● {tr("In transit (simulated)", "En tránsito (simulado)")}</li>}
                  <li>○ {formatDate(order.shippedAt!, lang)} · {tr("Picked up from the studio", "Recolectado en el estudio")}</li>
                </ul>
                {!order.deliveredAt ? (
                  <Button className="mt-4" onClick={() => run((s) => confirmDelivery(s, order.id), { notify: true })}>
                    <Package /> {tr("I received my order", "Recibí mi pedido")}
                  </Button>
                ) : (
                  <p className="mt-3 text-xs text-petrol">
                    {tr("Delivery confirmed by", "Entrega confirmada por")} {order.deliveryConfirmedBy === "customer" ? tr("you", "ti") : tr("the studio", "el estudio")}.
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-4 border-t border-line pt-4 text-xs text-ink-soft">{tr("A tracking number will appear here when your order ships.", "El número de rastreo aparecerá aquí cuando se envíe tu pedido.")}</p>
            )}
          </div>
          {stage !== "shipped" && stage !== "delivered" ? (
            <Button variant="outline" className="mt-4" onClick={() => setChangeOpen(true)}>
              <PenLine /> {tr("Request a modification", "Solicitar modificación")}
            </Button>
          ) : null}
          {order.requests.length ? (
            <ul className="mt-4 space-y-2">
              {order.requests.map((r) => (
                <li key={r.id} className="border-l-2 border-clay pl-3 text-sm">
                  <p>{r.text}</p>
                  <p className="text-xs text-ink-soft">
                    {formatDate(r.at, lang)} · {r.status === "open" ? tr("Under review", "En revisión") : tr("Resolved", "Atendida")}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* Mensajes */}
        <section>
          <h3 className="eyebrow flex items-center gap-2">
            <MessageSquare className="size-3.5" /> {tr("Messages with the studio", "Mensajes con el estudio")}
          </h3>
          <ul className="mt-3 max-h-80 space-y-3 overflow-y-auto border border-line p-4" aria-live="polite">
            {order.messages.map((m) => (
              <li key={m.id} className={cn("max-w-[88%] px-3 py-2 text-sm", m.from === "customer" ? "ml-auto bg-charcoal text-ivory" : m.from === "system" ? "mx-auto bg-transparent text-center text-xs text-ink-soft" : "bg-sand-soft")}>
                <p>{m.text}</p>
                {m.from !== "system" ? <p className={cn("mt-1 text-[0.62rem]", m.from === "customer" ? "text-ivory/60" : "text-ink-soft")}>{formatDate(m.at, lang, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p> : null}
              </li>
            ))}
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const r = run((s) => sendMessage(s, order.id, "customer", msg), { notify: true });
              if (r.ok) setMsg("");
            }}
          >
            <label htmlFor={`msg-${order.id}`} className="sr-only">
              {tr("Message", "Mensaje")}
            </label>
            <Input id={`msg-${order.id}`} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={tr("Write to the studio…", "Escribe al estudio…")} />
            <Button type="submit" size="icon" aria-label={tr("Send", "Enviar")}>
              <Send />
            </Button>
          </form>
        </section>
      </div>

      <Dialog open={changeOpen} onOpenChange={setChangeOpen}>
        <DialogContent title={tr("Request a modification", "Solicitar modificación")} description={tr("Describe what you would like to change. The studio will confirm feasibility, cost and timing.", "Describe qué te gustaría cambiar. El estudio confirmará viabilidad, costo y tiempos.")}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const r = run((s) => requestModification(s, order.id, change), { notify: true });
              if (r.ok) {
                setChange("");
                setChangeOpen(false);
              }
            }}
          >
            <Textarea rows={4} value={change} onChange={(e) => setChange(e.target.value)} aria-label={tr("Modification", "Modificación")} placeholder={tr("e.g. Could the palette lean warmer, with more clay?", "p. ej. ¿Podría la paleta ser más cálida, con más tono barro?")} />
            <Button type="submit" className="mt-4">
              {tr("Send request", "Enviar solicitud")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={addrOpen} onOpenChange={setAddrOpen}>
        <DialogContent title={tr("Shipping address", "Dirección de envío")} description={tr("Changes to another country require contacting the studio.", "Para cambiar de país contacta al estudio.")}>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const r = run((s) => updateShipTo(s, order.id, addr), { notify: true });
              if (r.ok) setAddrOpen(false);
            }}
          >
            <Field label={tr("Name", "Nombre")} htmlFor="a-name">
              <Input id="a-name" value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} />
            </Field>
            <Field label={tr("Address", "Dirección")} htmlFor="a-line">
              <Input id="a-line" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label={tr("City", "Ciudad")} htmlFor="a-city">
                <Input id="a-city" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
              </Field>
              <Field label={tr("State", "Estado")} htmlFor="a-reg">
                <Input id="a-reg" value={addr.region} onChange={(e) => setAddr({ ...addr, region: e.target.value })} />
              </Field>
              <Field label={tr("Postal", "C.P.")} htmlFor="a-postal">
                <Input id="a-postal" value={addr.postal} onChange={(e) => setAddr({ ...addr, postal: e.target.value })} />
              </Field>
            </div>
            <Button type="submit" className="mt-2">
              {tr("Save address", "Guardar dirección")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ReceiptDialog payment={receipt} order={order} onClose={() => setReceipt(null)} />
    </div>
  );
}

export function ClientPortal() {
  const state = useDemo();
  const { tr, l, lang } = useLang();
  const price = usePrice();
  const router = useRouter();
  const selected = useSearchParams().get("order");
  const [receipt, setReceipt] = useState<Payment | null>(null);
  if (!state) return <PageLoading />;
  const me = state.customers.find((c) => c.id === state.demoCustomerId)!;
  const orders = state.orders.filter((o) => o.customerId === me.id);
  const active = orders.find((o) => o.id === selected) ?? orders.find((o) => o.approval === "awaiting_customer") ?? orders[0];
  const myPayments = state.payments.filter((p) => orders.some((o) => o.id === p.orderId));
  const pendingTotal = myPayments.filter((p) => p.status === "pending").reduce((t, p) => t + p.amountUSD, 0);
  const myCards = state.giftCards.filter((g) => orders.some((o) => o.issuedGiftCards.includes(g.code)));

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-10 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-line pb-8">
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-sand font-display text-xl">{initials(me.name)}</span>
          <div>
            <p className="eyebrow">{tr("Client portal · demo account", "Portal de clientes · cuenta demo")}</p>
            <h1 className="font-display text-4xl md:text-5xl">
              {tr("Hello", "Hola")}, {me.name.split(" ")[0]}
            </h1>
          </div>
        </div>
        <dl className="flex gap-10 text-sm">
          <div>
            <dt className="eyebrow">{tr("Orders", "Pedidos")}</dt>
            <dd className="mt-1 font-display text-3xl tabular">{orders.length}</dd>
          </div>
          <div>
            <dt className="eyebrow">{tr("Pending payments", "Pagos pendientes")}</dt>
            <dd className="mt-1 font-display text-3xl tabular">{price(pendingTotal)}</dd>
          </div>
          <div>
            <dt className="eyebrow">{tr("Awaiting you", "Esperan tu respuesta")}</dt>
            <dd className="mt-1 font-display text-3xl tabular">{orders.filter((o) => o.approval === "awaiting_customer").length}</dd>
          </div>
        </dl>
      </div>

      <Tabs defaultValue="orders" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="orders">{tr("Orders", "Pedidos")}</TabsTrigger>
          <TabsTrigger value="payments">{tr("Payments & receipts", "Pagos y comprobantes")}</TabsTrigger>
          <TabsTrigger value="designs">{tr("Saved designs", "Diseños guardados")}</TabsTrigger>
          <TabsTrigger value="profile">{tr("Profile", "Perfil")}</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="mt-8">
          {orders.length === 0 || !active ? (
            <EmptyState title={tr("No orders yet.", "Aún no hay pedidos.")}>
              <Button asChild>
                <Link href="/shop/catalog">{tr("Visit the shop", "Ir a la tienda")}</Link>
              </Button>
            </EmptyState>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
              <ul className="space-y-2" aria-label={tr("Your orders", "Tus pedidos")}>
                {orders.map((o) => {
                  const st = orderStage(state, o);
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        onClick={() => router.replace(`/account?order=${o.id}`, { scroll: false })}
                        aria-current={active.id === o.id ? "true" : undefined}
                        className={cn("w-full cursor-pointer border p-4 text-left transition", active.id === o.id ? "border-charcoal bg-paper" : "border-line hover:border-line-strong")}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xl">{o.number}</span>
                          {o.approval === "awaiting_customer" ? <Badge tone="clay">{tr("Action needed", "Requiere acción")}</Badge> : <span className="text-xs text-ink-soft">{l(STAGE_LABEL[st])}</span>}
                        </div>
                        <p className="mt-1 truncate text-xs text-ink-soft">{o.lines.map((ln) => l(ln.title)).join(", ")}</p>
                        <Progress value={orderProgress(state, o) * 100} className="mt-3" label={tr("Progress", "Avance")} />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <OrderDetail key={active.id} state={state} order={active} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="payments" className="mt-8">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                <th className="py-2 font-medium">{tr("Order", "Pedido")}</th>
                <th className="py-2 font-medium">{tr("Concept", "Concepto")}</th>
                <th className="hidden py-2 font-medium sm:table-cell">{tr("Date", "Fecha")}</th>
                <th className="py-2 text-right font-medium">{tr("Amount", "Importe")}</th>
                <th className="py-2 text-right font-medium">{tr("Receipt", "Comprobante")}</th>
              </tr>
            </thead>
            <tbody>
              {myPayments.map((p) => {
                const o = orders.find((x) => x.id === p.orderId);
                return (
                  <tr key={p.id} className="border-b border-line">
                    <td className="py-3">{o?.number}</td>
                    <td className="py-3">{p.kind === "deposit" ? tr("Deposit", "Anticipo") : p.kind === "balance" ? tr("Balance", "Saldo") : tr("Payment", "Pago")} · {p.method}</td>
                    <td className="hidden py-3 sm:table-cell">{formatDate(p.paidAt ?? p.createdAt, lang)}</td>
                    <td className="py-3 text-right tabular">{p.currency === "MXN" ? money(p.amountUSD, "MXN", p.amountLocal / p.amountUSD) : money(p.amountUSD, "USD")}</td>
                    <td className="py-3 text-right">
                      {p.status === "paid" ? (
                        <button type="button" className="cursor-pointer underline underline-offset-4" onClick={() => setReceipt(p)}>
                          {p.receipt}
                        </button>
                      ) : (
                        <Badge tone="clay">{tr("Pending", "Pendiente")}</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <ReceiptDialog payment={receipt} order={orders.find((o) => o.id === receipt?.orderId)} onClose={() => setReceipt(null)} />
          {myCards.length ? (
            <div className="mt-10">
              <p className="eyebrow">{tr("Gift cards purchased", "Tarjetas de regalo compradas")}</p>
              <ul className="mt-3 flex flex-wrap gap-3">
                {myCards.map((g) => (
                  <li key={g.code} className="bg-navy px-5 py-4 text-ivory">
                    <p className="font-mono text-sm">{g.code}</p>
                    <p className="mt-1 text-xs text-ivory/70">
                      {tr("Balance", "Saldo")} {money(g.balanceUSD)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="designs" className="mt-8">
          {state.savedDesigns.length === 0 ? (
            <EmptyState title={tr("No saved designs yet.", "Aún no tienes diseños guardados.")}>
              <Button asChild>
                <Link href="/designer">Bespoke Designer</Link>
              </Button>
            </EmptyState>
          ) : (
            <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {state.savedDesigns.map((d) => (
                <li key={d.id}>
                  <div className="bg-paper p-4">
                    <Artwork design={d} />
                  </div>
                  <p className="mt-2 font-display text-lg">{d.name}</p>
                  {d.savedAt ? <p className="text-xs text-ink-soft">{formatDate(d.savedAt, lang)}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="profile" className="mt-8">
          <div className="grid max-w-3xl gap-6 md:grid-cols-2">
            <div className="border border-line p-5 text-sm">
              <p className="eyebrow">{tr("Account", "Cuenta")}</p>
              <p className="mt-3">{me.name}</p>
              <p className="text-ink-soft">{me.email}</p>
              <p className="mt-3 text-xs text-ink-soft">{tr("Simulated account with fictitious data. Authentication would be added in production.", "Cuenta simulada con datos ficticios. La autenticación se agregaría en producción.")}</p>
            </div>
            <div className="border border-line p-5 text-sm">
              <p className="eyebrow">{tr("Default address", "Dirección predeterminada")}</p>
              {me.address ? (
                <p className="mt-3">
                  {me.address.line1}
                  <br />
                  {me.address.city}, {me.address.region} {me.address.postal}
                  <br />
                  {countryByCode(me.address.country).name[lang]}
                </p>
              ) : (
                <p className="mt-3 text-ink-soft">—</p>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
