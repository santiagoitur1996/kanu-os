"use client";

import { Check, Download, Plus, Search, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { EmptyState, Progress } from "@/components/ui/misc";
import { Switch } from "@/components/ui/switch";
import { frameById } from "@/lib/demo/art";
import { countryByCode, lineUnitUSD } from "@/lib/demo/commerce";
import { advanceJob, createManualOrder, nextStageOf, payPending, resolveRequest, sendMessage, type ManualOrderInput } from "@/lib/demo/engine";
import { balanceUSD, CHANNEL_LABEL, jobsOf, orderEconomics, orderProgress, orderStage, STAGE_LABEL, STAGES } from "@/lib/demo/selectors";
import { useDemo, useDemoAction, useIdempotencyKey } from "@/lib/demo/store";
import type { Channel, DemoState, FrameId, Order } from "@/lib/demo/types";
import { cn, formatDate, money, uid, usd } from "@/lib/utils";
import { StudioLoading, StudioPage } from "./shell";

function OrderSheet({ state, order, onClose }: { state: DemoState; order: Order | null; onClose: () => void }) {
  const run = useDemoAction();
  const [reply, setReply] = useState("");
  if (!order) return null;
  const customer = state.customers.find((c) => c.id === order.customerId);
  const jobs = jobsOf(state, order.id);
  const payments = state.payments.filter((p) => p.orderId === order.id);
  const econ = orderEconomics(state, order);
  return (
    <Dialog open={!!order} onOpenChange={(o) => !o && onClose()}>
      <DialogContent side="right" title={`Pedido ${order.number}`} description={`${CHANNEL_LABEL[order.channel]} · ${formatDate(order.createdAt)} · ${customer?.company ?? customer?.name}`} className="max-w-2xl">
        <div className="space-y-7 text-sm">
          <div className="flex flex-wrap gap-2">
            <Badge tone="petrol">{STAGE_LABEL[orderStage(state, order)].es}</Badge>
            {order.approval === "awaiting_customer" ? <Badge tone="clay">Esperando aprobación de la cliente</Badge> : null}
            {order.approval === "changes_requested" ? <Badge tone="clay">Cambios solicitados</Badge> : null}
            {order.paymentTerms === "net30" ? <Badge tone="navy">Crédito 30 días</Badge> : null}
            <Badge tone="outline">{order.currency}</Badge>
          </div>

          <section>
            <h3 className="eyebrow">Piezas y producción</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {order.lines.map((ln) => {
                const job = jobs.find((j) => j.lineId === ln.id);
                const next = job ? nextStageOf(job) : null;
                return (
                  <li key={ln.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium">{ln.title.es}</p>
                      <p className="text-xs text-ink-soft">
                        {ln.detail.replace(" [stock]", " · de inventario")} · ×{ln.qty} · {usd(ln.unitUSD)}
                        {ln.retailUSD ? ` (público ${usd(ln.retailUSD)})` : ""}
                      </p>
                      {job ? <p className="mt-1 text-xs text-petrol">{job.code} · {STAGE_LABEL[job.stage].es} · {job.assignee}</p> : null}
                    </div>
                    {job && next ? (
                      <Button size="sm" variant="outline" onClick={() => run((s) => advanceJob(s, job.id), { notify: true })}>
                        → {STAGE_LABEL[next].es}
                      </Button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="eyebrow">Pagos</h3>
              <ul className="mt-2 space-y-2">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span>
                      {p.kind} · {p.method}
                      <span className="block text-xs text-ink-soft">{p.status === "paid" ? `${p.receipt} · ${formatDate(p.paidAt!)}` : "Pendiente"}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="tabular">{p.currency === "MXN" ? money(p.amountUSD, "MXN", p.amountLocal / p.amountUSD) : money(p.amountUSD)}</span>
                      {p.status === "pending" ? (
                        <Button size="icon-sm" variant="outline" aria-label="Marcar como cobrado" title="Marcar como cobrado" onClick={() => run((s) => payPending(s, p.id, "studio"), { notify: true })}>
                          <Check />
                        </Button>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-ink-soft">Saldo: {usd(balanceUSD(state, order))}</p>
            </div>
            <div>
              <h3 className="eyebrow">Economía del pedido</h3>
              <dl className="mt-2 space-y-1">
                {[
                  ["Venta neta", econ.salesUSD],
                  ["Materiales", -econ.materialsUSD],
                  ["Mano de obra", -econ.laborUSD],
                  ["Comisiones y pasarela", -econ.feesUSD],
                  ["Costo de envío", -econ.shippingCostUSD],
                ].map(([k, v]) => (
                  <div key={k as string} className="flex justify-between">
                    <dt className="text-ink-soft">{k}</dt>
                    <dd className="tabular">{usd(v as number)}</dd>
                  </div>
                ))}
                <div className="flex justify-between border-t border-line pt-1 font-medium">
                  <dt>Contribución</dt>
                  <dd className="tabular">{usd(econ.contributionUSD)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section>
            <h3 className="eyebrow">Envío</h3>
            <p className="mt-2">
              {order.shipTo.name} · {order.shipTo.line1}, {order.shipTo.city} · {countryByCode(order.shipTo.country).name.es}
            </p>
            {order.tracking ? (
              <p className="mt-1 font-mono text-xs">
                {order.carrier} · {order.tracking}
              </p>
            ) : null}
          </section>

          {order.requests.length ? (
            <section>
              <h3 className="eyebrow">Solicitudes de modificación</h3>
              <ul className="mt-2 space-y-2">
                {order.requests.map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-3 border-l-2 border-clay pl-3">
                    <span>
                      {r.text}
                      <span className="block text-xs text-ink-soft">{formatDate(r.at)}</span>
                    </span>
                    {r.status === "open" ? (
                      <Button size="sm" variant="ghost" onClick={() => run((s) => resolveRequest(s, order.id, r.id), { notify: true })}>
                        Marcar atendida
                      </Button>
                    ) : (
                      <Badge tone="olive">Atendida</Badge>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h3 className="eyebrow">Conversación con la cliente</h3>
            <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto border border-line p-3">
              {order.messages.map((m) => (
                <li key={m.id} className={cn("text-xs", m.from === "studio" ? "text-petrol" : m.from === "system" ? "text-ink-soft" : "")}>
                  <span className="font-semibold uppercase tracking-wider">{m.from === "customer" ? "Cliente" : m.from === "trade" ? "Distribuidor" : m.from === "studio" ? "Estudio" : "Sistema"}</span> · {m.text}
                </li>
              ))}
            </ul>
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const r = run((s) => sendMessage(s, order.id, "studio", reply), { notify: true });
                if (r.ok) setReply("");
              }}
            >
              <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Responder (aparece en el portal de clientes)…" aria-label="Respuesta" />
              <Button type="submit">Enviar</Button>
            </form>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ManualOrderDialog({ state, open, onOpenChange, onCreated }: { state: DemoState; open: boolean; onOpenChange: (o: boolean) => void; onCreated: (id: string) => void }) {
  const run = useDemoAction();
  const products = state.products.filter((p) => p.collectionId !== "bespoke");
  const [channel, setChannel] = useState<ManualOrderInput["channel"]>("instagram");
  const [customerId, setCustomerId] = useState(state.customers.find((c) => c.type === "individual" && c.id !== state.demoCustomerId)?.id ?? "");
  const [items, setItems] = useState<ManualOrderInput["items"]>([{ productId: products[0]!.id, variantId: products[0]!.variants[0]!.id, frame: products[0]!.frames[0]!, qty: 1 }]);
  const [paid, setPaid] = useState(true);
  const [currency, setCurrency] = useState<"USD" | "MXN">("MXN");
  const idem = useIdempotencyKey("man");
  const total = items.reduce((t, i) => t + lineUnitUSD(state, { id: "x", kind: "product", ...i }) * i.qty, 0);
  const setItem = (idx: number, patch: Partial<ManualOrderInput["items"][number]>) =>
    setItems((cur) =>
      cur.map((it, i) => {
        if (i !== idx) return it;
        const next = { ...it, ...patch };
        if (patch.productId) {
          const p = products.find((x) => x.id === patch.productId)!;
          next.variantId = p.variants[0]!.id;
          next.frame = p.frames[0]!;
        }
        return next;
      }),
    );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Nuevo pedido manual" description="Para ventas por Instagram, WhatsApp, ferias o Etsy registradas a mano." className="max-w-2xl">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const r = run((s) => createManualOrder(s, { channel, customerId, items, paid, method: channel === "etsy" ? "etsy" : "card", currency, idempotencyKey: idem.get() }), { notify: true });
            if (r.ok) {
              idem.renew();
              onOpenChange(false);
              onCreated(r.data.id);
            }
          }}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Canal" htmlFor="m-ch">
              <NativeSelect id="m-ch" value={channel} onChange={(e) => setChannel(e.target.value as ManualOrderInput["channel"])}>
                <option value="instagram">Instagram</option>
                <option value="etsy">Etsy</option>
                <option value="manual">Manual / feria</option>
                <option value="web">Tienda en línea</option>
              </NativeSelect>
            </Field>
            <Field label="Cliente" htmlFor="m-cu" className="sm:col-span-2">
              <NativeSelect id="m-cu" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                {state.customers
                  .filter((c) => c.type !== "distributor")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company ?? c.name} · {c.city}
                    </option>
                  ))}
              </NativeSelect>
            </Field>
          </div>
          <div className="space-y-3">
            {items.map((it, idx) => {
              const p = products.find((x) => x.id === it.productId)!;
              return (
                <div key={idx} className="grid items-end gap-2 sm:grid-cols-[1.6fr_1fr_1fr_70px_auto]">
                  <Field label="Pieza" htmlFor={`m-p-${idx}`}>
                    <NativeSelect id={`m-p-${idx}`} value={it.productId} onChange={(e) => setItem(idx, { productId: e.target.value })}>
                      {products.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name.es}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field label="Variante" htmlFor={`m-v-${idx}`}>
                    <NativeSelect id={`m-v-${idx}`} value={it.variantId} onChange={(e) => setItem(idx, { variantId: e.target.value })}>
                      {p.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label.es} · stock {v.stock}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field label="Marco" htmlFor={`m-f-${idx}`}>
                    <NativeSelect id={`m-f-${idx}`} value={it.frame} onChange={(e) => setItem(idx, { frame: e.target.value as FrameId })}>
                      {p.frames.map((f) => (
                        <option key={f} value={f}>
                          {frameById(f).name.es}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field label="Cant." htmlFor={`m-q-${idx}`}>
                    <Input id={`m-q-${idx}`} type="number" min={1} max={20} value={it.qty} onChange={(e) => setItem(idx, { qty: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} />
                  </Field>
                  <Button type="button" variant="ghost" size="icon" aria-label="Quitar pieza" disabled={items.length === 1} onClick={() => setItems((cur) => cur.filter((_, i) => i !== idx))}>
                    <Trash2 />
                  </Button>
                </div>
              );
            })}
            <Button type="button" variant="outline" size="sm" onClick={() => setItems((cur) => [...cur, { productId: products[0]!.id, variantId: products[0]!.variants[0]!.id, frame: products[0]!.frames[0]!, qty: 1 }])}>
              <Plus /> Agregar pieza
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={paid} onCheckedChange={setPaid} aria-label="Pagado" />
              {paid ? "Pagado" : "Pago pendiente (transferencia)"}
            </label>
            <div className="flex items-center gap-3">
              <NativeSelect aria-label="Moneda" value={currency} onChange={(e) => setCurrency(e.target.value as "USD" | "MXN")} className="w-24">
                <option value="MXN">MXN</option>
                <option value="USD">USD</option>
              </NativeSelect>
              <span className="font-display text-2xl tabular">{usd(total)}</span>
              <span className="text-xs text-ink-soft">+ envío</span>
            </div>
          </div>
          <Button type="submit" size="lg">
            Crear pedido
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function OrdersAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [channel, setChannel] = useState<"all" | Channel>("all");
  const [stage, setStage] = useState<"open" | "all" | (typeof STAGES)[number]>("open");
  const [manual, setManual] = useState(false);
  if (!state) return <StudioLoading />;
  const selectedId = params.get("o");
  const selected = state.orders.find((o) => o.id === selectedId) ?? null;
  const customer = (id: string) => state.customers.find((c) => c.id === id);

  const simulateImport = (ch: "etsy" | "instagram") => {
    const pool = state.products.filter((p) => p.published && p.collectionId !== "bespoke" && (p.madeToOrder || p.variants[0]!.stock > 0));
    const p = pool[Math.floor(Math.random() * pool.length)]!;
    const buyers = state.customers.filter((c) => c.type === "individual" && c.id !== state.demoCustomerId);
    const c = buyers[Math.floor(Math.random() * buyers.length)]!;
    const r = run((s) => createManualOrder(s, { channel: ch, customerId: c.id, items: [{ productId: p.id, variantId: p.variants[0]!.id, frame: p.frames[0]!, qty: 1 }], paid: true, method: ch === "etsy" ? "etsy" : "card", currency: c.country === "MX" ? "MXN" : "USD", idempotencyKey: uid(ch) }), {
      notify: true,
      success: `Pedido importado desde ${ch === "etsy" ? "Etsy" : "Instagram"} (simulado)`,
    });
    if (r.ok) router.replace(`/studio/orders?o=${r.data.id}`, { scroll: false });
  };

  const rows = state.orders.filter((o) => {
    const st = orderStage(state, o);
    if (channel !== "all" && o.channel !== channel) return false;
    if (stage === "open" && st === "delivered") return false;
    if (stage !== "open" && stage !== "all" && st !== stage) return false;
    if (q.trim()) {
      const c = customer(o.customerId);
      const hay = `${o.number} ${c?.name} ${c?.company ?? ""} ${o.lines.map((l) => l.title.es).join(" ")}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <StudioPage
      title="Pedidos"
      actions={
        <>
          <Button variant="outline" onClick={() => simulateImport("etsy")}>
            <Download /> Importar de Etsy
          </Button>
          <Button variant="outline" onClick={() => simulateImport("instagram")}>
            <Download /> Importar de Instagram
          </Button>
          <Button onClick={() => setManual(true)}>
            <Plus /> Pedido manual
          </Button>
        </>
      }
    >
      <p className="mb-6 max-w-3xl text-sm text-ink-soft">Tienda, Instagram, Etsy, captura manual y distribuidores en una sola bandeja. Las importaciones de Etsy e Instagram son simuladas: en producción se conectarían mediante sus APIs con credenciales del estudio.</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pedido, cliente o pieza" className="pl-9" aria-label="Buscar" />
        </div>
        <NativeSelect aria-label="Canal" value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="w-48">
          <option value="all">Todos los canales</option>
          {(Object.keys(CHANNEL_LABEL) as Channel[]).filter((c) => c !== "consignment").map((c) => (
            <option key={c} value={c}>
              {CHANNEL_LABEL[c]}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Etapa" value={stage} onChange={(e) => setStage(e.target.value as typeof stage)} className="w-48">
          <option value="open">Abiertos</option>
          <option value="all">Todos</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {STAGE_LABEL[s].es}
            </option>
          ))}
        </NativeSelect>
        <span className="text-xs text-ink-soft">{rows.length} pedidos</span>
      </div>

      {rows.length === 0 ? (
        <EmptyState className="mt-8" title="Sin pedidos con estos filtros." />
      ) : (
        <div className="mt-6 overflow-x-auto border border-line bg-ivory">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
                <th className="px-4 py-3 font-medium">Pedido</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Canal</th>
                <th className="px-4 py-3 font-medium">Piezas</th>
                <th className="px-4 py-3 font-medium">Etapa</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const st = orderStage(state, o);
                const due = balanceUSD(state, o);
                const c = customer(o.customerId);
                return (
                  <tr key={o.id} className="cursor-pointer border-b border-line transition hover:bg-sand-soft/50" onClick={() => router.replace(`/studio/orders?o=${o.id}`, { scroll: false })}>
                    <td className="px-4 py-3">
                      <button type="button" className="cursor-pointer font-medium hover:underline" onClick={(e) => { e.stopPropagation(); router.replace(`/studio/orders?o=${o.id}`, { scroll: false }); }}>
                        {o.number}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{formatDate(o.createdAt, "es", { day: "numeric", month: "short" })}</td>
                    <td className="px-4 py-3">
                      {c?.company ?? c?.name}
                      <span className="block text-xs text-ink-soft">{countryByCode(o.shipTo.country).name.es}</span>
                    </td>
                    <td className="px-4 py-3">{CHANNEL_LABEL[o.channel]}</td>
                    <td className="px-4 py-3 text-ink-soft">{o.lines.reduce((t, l) => t + l.qty, 0)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span>{STAGE_LABEL[st].es}</span>
                        {o.approval === "awaiting_customer" ? <Badge tone="clay">Aprobación</Badge> : null}
                        {o.requests.some((r) => r.status === "open") ? <Badge tone="danger">Cambio</Badge> : null}
                      </div>
                      <Progress value={orderProgress(state, o) * 100} className="mt-1.5 w-28" label="Avance" />
                    </td>
                    <td className="px-4 py-3 text-right tabular">{usd(o.totalUSD + o.giftCardUSD)}</td>
                    <td className={cn("px-4 py-3 text-right tabular", due > 0 ? "text-danger" : "text-ink-soft")}>{due > 0 ? usd(due) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <OrderSheet state={state} order={selected} onClose={() => router.replace("/studio/orders", { scroll: false })} />
      {manual ? <ManualOrderDialog state={state} open={manual} onOpenChange={setManual} onCreated={(id) => router.replace(`/studio/orders?o=${id}`, { scroll: false })} /> : null}
    </StudioPage>
  );
}
