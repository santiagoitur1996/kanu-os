/**
 * Motor de reglas de la demostración.
 *
 * Funciones puras: reciben el estado y devuelven { state, result }. Nunca mutan el estado recibido.
 * Todos los módulos (Tienda, Designer, Portal, Back Office, Trade) escriben a través de este archivo,
 * así se garantiza que un pedido actualice pagos, producción, inventario, finanzas y portal a la vez,
 * sin duplicados, sin inventarios negativos y sin cobros inconsistentes.
 */
import { designBom, designSpecs, frameById, quoteDesign, sizeById } from "./art";
import { cartTotals, countryByCode, lineUnitUSD, SHIPPING, shippingFor, variantOf } from "./commerce";
import {
  STAGES,
  type ActionResult,
  type Address,
  type BomLine,
  type CartLine,
  type Channel,
  type Currency,
  type Customer,
  type DemoState,
  type DesignConfig,
  type Distributor,
  type FrameId,
  type JobMaterial,
  type Material,
  type Order,
  type OrderLine,
  type Payment,
  type PaymentMethod,
  type Product,
  type ProductionJob,
  type QuoteLine,
  type Stage,
} from "./types";
import { round2, uid } from "../utils";

type Out<T = undefined> = { state: DemoState; result: ActionResult<T> };

const ok = <T>(state: DemoState, message: string, data: T): Out<T> => ({ state, result: { ok: true, message, data } });
const fail = <T = undefined>(state: DemoState, message: string, code = "invalid"): Out<T> => ({ state, result: { ok: false, message, code } });

const clone = (s: DemoState): DemoState => structuredClone(s);

export const STAGE_INDEX: Record<Stage, number> = Object.fromEntries(STAGES.map((s, i) => [s, i])) as Record<Stage, number>;

/** Etapa en la que se consume cada categoría de material. */
const CONSUME_AT: Record<Material["category"], Stage> = {
  paper: "making",
  watercolor: "making",
  supplies: "making",
  frame: "framing",
  packaging: "packing",
};

export const ROLES = ["Artista principal", "Asistente de taller", "Enmarcado (proveedor)", "Empaque y logística"] as const;

function log(s: DemoState, actor: DemoState["activity"][number]["actor"], text: string, at: string, orderId?: string) {
  s.activity.unshift({ id: uid("act"), at, actor, text, orderId });
  if (s.activity.length > 120) s.activity.length = 120;
}

function nextReceipt(s: DemoState) {
  s.counters.receipt += 1;
  return `REC-${String(s.counters.receipt).padStart(5, "0")}`;
}

function frameMaterialId(frame: FrameId, big: boolean) {
  return frame === "none" ? null : `m-frame-${frame}-${big ? "l" : "m"}`;
}

export function paidUSD(s: Pick<DemoState, "payments">, orderId: string) {
  return round2(s.payments.filter((p) => p.orderId === orderId && p.status === "paid").reduce((t, p) => t + p.amountUSD, 0));
}

export function balanceUSD(s: Pick<DemoState, "payments">, order: Order) {
  return Math.max(0, round2(order.totalUSD + order.giftCardUSD - paidUSD(s, order.id)));
}

function available(m: Material) {
  return round2(m.onHand - m.reserved);
}

/** Reserva lo disponible para cada línea de materiales; lo faltante queda como faltante a cubrir con compras. */
function reserve(s: DemoState, bom: BomLine[]): JobMaterial[] {
  const merged = new Map<string, number>();
  for (const b of bom) merged.set(b.materialId, round2((merged.get(b.materialId) ?? 0) + b.qty));
  return [...merged].map(([materialId, qty]) => {
    const m = s.materials.find((x) => x.id === materialId);
    if (!m) return { materialId, qty, reserved: 0, consumed: false };
    const r = Math.max(0, Math.min(qty, available(m)));
    m.reserved = round2(m.reserved + r);
    return { materialId, qty, reserved: r, consumed: false };
  });
}

/** Libera reservas pendientes de un trabajo (no consumidas). */
function release(s: DemoState, job: ProductionJob) {
  for (const jm of job.materials) {
    if (jm.consumed) continue;
    const m = s.materials.find((x) => x.id === jm.materialId);
    if (m) m.reserved = Math.max(0, round2(m.reserved - jm.reserved));
    jm.reserved = 0;
  }
}

/** Consume los materiales cuya etapa ya se alcanzó. Falla (sin cambios) si algún material es insuficiente. */
function consumeUpTo(s: DemoState, job: ProductionJob, stage: Stage): string | null {
  const due = job.materials.filter((jm) => {
    if (jm.consumed) return false;
    const m = s.materials.find((x) => x.id === jm.materialId);
    return m && STAGE_INDEX[CONSUME_AT[m.category]] <= STAGE_INDEX[stage];
  });
  for (const jm of due) {
    const m = s.materials.find((x) => x.id === jm.materialId)!;
    const shortfall = round2(jm.qty - jm.reserved);
    if (shortfall > available(m) + 1e-9) {
      return `Material insuficiente: ${m.name} (faltan ${round2(shortfall - available(m))} ${m.unit}). Registra una compra en Inventario.`;
    }
  }
  for (const jm of due) {
    const m = s.materials.find((x) => x.id === jm.materialId)!;
    m.onHand = round2(m.onHand - jm.qty);
    m.reserved = Math.max(0, round2(m.reserved - jm.reserved));
    jm.reserved = 0;
    jm.consumed = true;
  }
  return null;
}

/** Asigna material recién recibido a trabajos con faltantes, del más antiguo al más reciente. */
function allocateShortfalls(s: DemoState, materialId?: string) {
  const jobs = [...s.jobs].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const job of jobs) {
    for (const jm of job.materials) {
      if (jm.consumed || (materialId && jm.materialId !== materialId)) continue;
      const m = s.materials.find((x) => x.id === jm.materialId);
      if (!m) continue;
      const need = round2(jm.qty - jm.reserved);
      if (need <= 0) continue;
      const add = Math.min(need, Math.max(0, available(m)));
      if (add > 0) {
        m.reserved = round2(m.reserved + add);
        jm.reserved = round2(jm.reserved + add);
      }
    }
  }
}

/* ----------------------------------------------------------------------------------------------
 * Creación de pedidos (núcleo compartido por tienda, pedidos manuales, Etsy/Instagram simulados y B2B)
 * -------------------------------------------------------------------------------------------- */

export interface DraftLine {
  kind: OrderLine["kind"];
  productId?: string;
  variantId?: string;
  design?: DesignConfig;
  frame: FrameId;
  qty: number;
  unitUSD: number;
  retailUSD?: number;
  giftAmountUSD?: number;
}

export interface NewOrder {
  channel: Channel;
  customerId: string;
  distributorId?: string;
  lines: DraftLine[];
  currency: Currency;
  shipTo: Address;
  discountUSD: number;
  promoCode?: string;
  giftCardCode?: string;
  giftCardUSD: number;
  shippingUSD: number;
  plan: "full" | "deposit" | "net30";
  method: PaymentMethod;
  idempotencyKey?: string;
  note?: string;
}

function describeLine(s: DemoState, l: DraftLine): Pick<OrderLine, "title" | "detail"> {
  if (l.kind === "giftcard") return { title: { en: "Digital gift card", es: "Tarjeta de regalo digital" }, detail: `$${l.unitUSD} USD` };
  if (l.kind === "bespoke" && l.design) {
    const size = sizeById(l.design.size);
    const title = l.design.personalName.trim() ? `“${l.design.personalName.trim()}”` : l.design.name || "Bespoke";
    return {
      title: { en: `Bespoke commission · ${title}`, es: `Obra personalizada · ${title}` },
      detail: `${size.w}×${size.h} cm · ${frameById(l.design.frame).name.es}`,
    };
  }
  const { product, variant } = variantOf(s, l.productId, l.variantId);
  return {
    title: product?.name ?? { en: "Piece", es: "Pieza" },
    detail: `${variant?.label.es ?? ""} · ${frameById(l.frame).name.es}`,
  };
}

function buildJob(s: DemoState, order: Order, line: OrderLine, idx: number, at: string): ProductionJob | null {
  if (line.kind === "giftcard") return null;
  const code = `${order.number}-${idx + 1}`;
  if (line.kind === "bespoke" && line.design) {
    const q = quoteDesign(line.design);
    const bom = designBom(line.design).map((b) => ({ ...b, qty: round2(b.qty * line.qty) }));
    const path = STAGES.filter((st) => !(st === "framing" && line.design!.frame === "none"));
    return {
      id: uid("job"),
      code,
      orderId: order.id,
      lineId: line.id,
      title: line.title.es,
      path: [...path],
      stage: "received",
      assignee: ROLES[0],
      estHours: round2(q.hours * line.qty),
      dueDate: new Date(new Date(at).getTime() + q.leadDays * 864e5).toISOString(),
      createdAt: at,
      specs: designSpecs(line.design, "es"),
      materials: reserve(s, bom),
      history: [{ stage: "received", at }],
      design: line.design,
      qty: line.qty,
    };
  }
  const { product, variant } = variantOf(s, line.productId, line.variantId);
  if (!product || !variant) return null;
  const fromStock = line.detail.includes("[stock]");
  const included = product.frames[0] ?? "none";
  const big = variant.widthCm >= 45;
  const reframe = line.frame !== included;
  const bom: BomLine[] = [];
  if (fromStock) {
    bom.push(...product.bom.filter((b) => s.materials.find((m) => m.id === b.materialId)?.category === "packaging"));
  } else {
    bom.push(...product.bom);
  }
  const fm = frameMaterialId(line.frame, big);
  if (fm && (!fromStock || reframe)) bom.push({ materialId: fm, qty: 1 });
  const scaled = bom.map((b) => ({ ...b, qty: round2(b.qty * line.qty) }));
  let path: Stage[];
  if (fromStock) path = reframe && line.frame !== "none" ? ["received", "framing", "packing", "shipped", "delivered"] : ["received", "packing", "shipped", "delivered"];
  else path = ["received", "making", ...(line.frame !== "none" ? (["framing"] as Stage[]) : []), "packing", "shipped", "delivered"];
  const hours = fromStock ? 0.5 : product.laborHours;
  return {
    id: uid("job"),
    code,
    orderId: order.id,
    lineId: line.id,
    title: product.name.es,
    path,
    stage: "received",
    assignee: fromStock ? ROLES[3] : ROLES[1],
    estHours: round2(hours * line.qty),
    dueDate: new Date(new Date(at).getTime() + (fromStock ? 3 : variant.leadDays) * 864e5).toISOString(),
    createdAt: at,
    specs: [
      { label: "Pieza", value: product.name.es },
      { label: "Variante", value: variant.label.es },
      { label: "Dimensiones", value: `${variant.widthCm} × ${variant.heightCm} × ${variant.depthCm} cm` },
      { label: "Marco", value: frameById(line.frame).name.es },
      { label: "Origen", value: fromStock ? "Pieza terminada en inventario" : "Elaboración bajo pedido" },
      { label: "Cantidad", value: String(line.qty) },
    ],
    materials: reserve(s, scaled),
    history: [{ stage: "received", at }],
    qty: line.qty,
  };
}

/** Crea un pedido completo: pagos, fichas de producción, reservas, inventario, tarjetas de regalo y bitácora. */
export function createOrder(state: DemoState, input: NewOrder, at = new Date().toISOString()): Out<Order> {
  if (input.idempotencyKey) {
    const dup = state.orders.find((o) => o.idempotencyKey === input.idempotencyKey);
    if (dup) return ok(state, `El pedido ${dup.number} ya estaba registrado.`, dup);
  }
  if (!input.lines.length) return fail(state, "El pedido no tiene piezas.", "empty");
  if (input.lines.some((l) => l.qty < 1 || !Number.isInteger(l.qty))) return fail(state, "Cantidad inválida.", "qty");

  const s = clone(state);
  const customer = s.customers.find((c) => c.id === input.customerId);
  if (!customer) return fail(state, "Cliente no encontrado.", "customer");

  // 1. Validar inventario de piezas terminadas y decidir origen (inventario o bajo pedido).
  const stockUse = new Map<string, number>();
  const resolved: (DraftLine & { fromStock: boolean })[] = [];
  for (const l of input.lines) {
    if (l.kind !== "product") {
      resolved.push({ ...l, fromStock: false });
      continue;
    }
    const { product, variant } = variantOf(s, l.productId, l.variantId);
    if (!product || !variant) return fail(state, "Una de las piezas ya no está disponible.", "missing");
    const key = `${product.id}:${variant.id}`;
    const used = stockUse.get(key) ?? 0;
    if (variant.stock - used >= l.qty) {
      stockUse.set(key, used + l.qty);
      resolved.push({ ...l, fromStock: true });
    } else if (product.madeToOrder) {
      resolved.push({ ...l, fromStock: false });
    } else {
      return fail(state, `“${product.name.es}” (${variant.label.es}) está agotada.`, "sold_out");
    }
  }

  // 2. Tarjeta de regalo.
  let gift = input.giftCardUSD;
  if (gift > 0) {
    const card = s.giftCards.find((g) => g.code === input.giftCardCode);
    if (!card || card.balanceUSD + 1e-9 < gift) return fail(state, "Saldo insuficiente en la tarjeta de regalo.", "giftcard");
    card.balanceUSD = round2(card.balanceUSD - gift);
  } else gift = 0;

  // 3. Importes.
  const subtotal = round2(resolved.reduce((t, l) => t + l.unitUSD * l.qty, 0));
  const total = round2(subtotal - input.discountUSD + input.shippingUSD - gift);
  if (total < -0.01) return fail(state, "Importe inconsistente.", "amount");

  s.counters.order += 1;
  const order: Order = {
    id: uid("ord"),
    number: `IH-${s.counters.order}`,
    idempotencyKey: input.idempotencyKey,
    channel: input.channel,
    customerId: input.customerId,
    distributorId: input.distributorId,
    createdAt: at,
    currency: input.currency,
    fx: s.settings.fxMXN,
    lines: resolved.map((l) => {
      const d = describeLine(s, l);
      return {
        id: uid("ln"),
        kind: l.kind,
        productId: l.productId,
        variantId: l.variantId,
        design: l.design,
        title: d.title,
        detail: l.kind === "product" ? `${d.detail}${l.fromStock ? " [stock]" : ""}` : d.detail,
        frame: l.frame,
        qty: l.qty,
        unitUSD: l.unitUSD,
        retailUSD: l.retailUSD,
      };
    }),
    subtotalUSD: subtotal,
    discountUSD: round2(input.discountUSD),
    promoCode: input.promoCode || undefined,
    giftCardUSD: gift,
    giftCardCode: gift > 0 ? input.giftCardCode : undefined,
    shippingUSD: round2(input.shippingUSD),
    totalUSD: Math.max(0, total),
    shipTo: input.shipTo,
    approval: resolved.some((l) => l.kind === "bespoke") ? "pending_proof" : "not_required",
    proofVersion: 0,
    messages: [],
    requests: [],
    paymentTerms: input.plan === "net30" ? "net30" : input.plan === "deposit" ? "deposit" : "prepaid",
    issuedGiftCards: [],
  };

  // 4. Inventario de piezas terminadas.
  for (const [key, qty] of stockUse) {
    const [pid, vid] = key.split(":");
    const v = s.products.find((p) => p.id === pid)!.variants.find((x) => x.id === vid)!;
    v.stock = Math.max(0, v.stock - qty);
  }

  // 5. Pagos simulados.
  const pay = (amountUSD: number, method: PaymentMethod, kind: Payment["kind"], status: Payment["status"]) => {
    if (amountUSD <= 0.004) return;
    s.payments.push({
      id: uid("pay"),
      orderId: order.id,
      createdAt: at,
      paidAt: status === "paid" ? at : undefined,
      amountUSD: round2(amountUSD),
      currency: input.currency,
      amountLocal: input.currency === "MXN" ? Math.round(amountUSD * s.settings.fxMXN) : round2(amountUSD),
      method,
      kind,
      status,
      receipt: status === "paid" ? nextReceipt(s) : "",
    });
  };
  if (gift > 0) pay(gift, "giftcard", "full", "paid");
  const due = order.totalUSD;
  if (input.plan === "net30") pay(due, "net30", "full", "pending");
  else if (input.plan === "deposit") {
    const bespoke = order.lines.filter((l) => l.kind === "bespoke").reduce((t, l) => t + l.unitUSD * l.qty, 0);
    const deposit = Math.max(0, Math.min(due, round2(due - bespoke * (1 - s.settings.depositPct))));
    pay(deposit, input.method, "deposit", input.method === "transfer" ? "pending" : "paid");
    pay(round2(due - deposit), input.method === "transfer" ? "transfer" : "card", "balance", "pending");
  } else pay(due, input.method, "full", input.method === "transfer" ? "pending" : "paid");

  // 6. Fichas de producción y reserva de materiales.
  order.lines.forEach((line, i) => {
    const job = buildJob(s, order, line, i, at);
    if (job) s.jobs.push(job);
  });

  // 7. Tarjetas de regalo compradas (se emiten con pago confirmado).
  for (const line of order.lines.filter((l) => l.kind === "giftcard")) {
    for (let k = 0; k < line.qty; k++) {
      const code = `IH-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.round(line.unitUSD)}`;
      s.giftCards.push({ code, initialUSD: line.unitUSD, balanceUSD: line.unitUSD, issuedAt: at, orderId: order.id });
      order.issuedGiftCards.push(code);
    }
  }

  // 8. Comunicación y CRM.
  order.messages.push({
    id: uid("msg"),
    at,
    from: "system",
    text:
      order.approval === "pending_proof"
        ? "Pedido recibido. La artista preparará una prueba de diseño para tu aprobación antes de comenzar. · Order received. The artist will prepare a design proof for your approval before starting."
        : "Pedido recibido y en cola de producción. · Order received and queued for production.",
  });
  if (input.note?.trim()) order.messages.push({ id: uid("msg"), at, from: input.channel === "trade" ? "trade" : "customer", text: input.note.trim() });
  if (customer.stage !== "client") customer.stage = "client";
  if (!customer.address && input.shipTo.line1) customer.address = input.shipTo;

  s.orders.unshift(order);
  const channelLabel: Record<Channel, string> = { web: "tienda en línea", instagram: "Instagram", etsy: "Etsy", trade: "Trade Program", manual: "captura manual", consignment: "consignación" };
  log(s, input.channel === "trade" ? "trade" : input.channel === "web" ? "customer" : "studio", `Nuevo pedido ${order.number} vía ${channelLabel[input.channel]} · ${customer.name}`, at, order.id);
  return ok(s, `Pedido ${order.number} creado.`, order);
}

/* ---------------------------------------------- Carrito ---------------------------------------------- */

export function addToCart(state: DemoState, line: Omit<CartLine, "id">): Out<CartLine> {
  const s = clone(state);
  if (line.kind === "product") {
    const { product, variant } = variantOf(s, line.productId, line.variantId);
    if (!product || !variant || !product.published) return fail(state, "Pieza no disponible.", "missing");
    const existing = s.cart.find((c) => c.kind === "product" && c.productId === line.productId && c.variantId === line.variantId && c.frame === line.frame);
    const inCart = s.cart.filter((c) => c.productId === line.productId && c.variantId === line.variantId).reduce((t, c) => t + c.qty, 0);
    if (!product.madeToOrder && inCart + line.qty > variant.stock) return fail(state, "No hay más piezas disponibles de esta variante.", "stock");
    if (existing) {
      existing.qty += line.qty;
      return ok(s, "Cantidad actualizada.", existing);
    }
  }
  if (line.kind === "bespoke" && line.design && s.cart.some((c) => c.kind === "bespoke" && c.design?.id === line.design?.id && line.design?.id !== "draft")) {
    return fail(state, "Esta obra ya está en el carrito.", "duplicate");
  }
  const created: CartLine = { ...line, id: uid("cart") };
  s.cart.push(created);
  return ok(s, "Añadido al carrito.", created);
}

export function updateCartQty(state: DemoState, lineId: string, qty: number): Out {
  const s = clone(state);
  const line = s.cart.find((c) => c.id === lineId);
  if (!line) return fail(state, "Línea no encontrada.");
  if (qty <= 0) {
    s.cart = s.cart.filter((c) => c.id !== lineId);
    return ok(s, "Pieza retirada del carrito.", undefined);
  }
  if (line.kind === "bespoke" && qty > 1) return fail(state, "Cada obra personalizada es única. Duplica el diseño si necesitas otra.", "unique");
  if (line.kind === "product") {
    const { product, variant } = variantOf(s, line.productId, line.variantId);
    const others = s.cart.filter((c) => c.id !== lineId && c.productId === line.productId && c.variantId === line.variantId).reduce((t, c) => t + c.qty, 0);
    if (product && variant && !product.madeToOrder && qty + others > variant.stock) return fail(state, "No hay más piezas disponibles.", "stock");
  }
  line.qty = Math.min(20, qty);
  return ok(s, "Cantidad actualizada.", undefined);
}

export function removeCartLine(state: DemoState, lineId: string): Out {
  return updateCartQty(state, lineId, 0);
}

export interface CheckoutInput {
  idempotencyKey: string;
  customer: { name: string; email: string };
  shipTo: Address;
  currency: Currency;
  promoCode?: string;
  giftCardCode?: string;
  method: "card" | "transfer" | "paypal";
  plan: "full" | "deposit";
  card?: "approved" | "declined";
}

export function checkout(state: DemoState, input: CheckoutInput, at = new Date().toISOString()): Out<Order> {
  const dup = state.orders.find((o) => o.idempotencyKey === input.idempotencyKey);
  if (dup) return ok(state, `El pedido ${dup.number} ya estaba registrado.`, dup);
  if (!state.cart.length) return fail(state, "Tu carrito está vacío.", "empty");
  if (!input.shipTo.line1.trim() || !input.shipTo.city.trim() || !input.customer.name.trim()) return fail(state, "Completa nombre y dirección de envío.", "address");
  if (input.method === "card" && input.card === "declined") return fail(state, "Pago rechazado por el banco (simulación). No se realizó ningún cargo.", "declined");
  const totals = cartTotals(state, state.cart, { country: input.shipTo.country, promoCode: input.promoCode, giftCardCode: input.giftCardCode });
  if (input.promoCode?.trim() && !totals.promo.ok) return fail(state, totals.promo.message.es, "promo");
  if (totals.giftCardError) return fail(state, totals.giftCardError.es, "giftcard");
  if (input.plan === "deposit" && !totals.hasBespoke) return fail(state, "El anticipo solo aplica a obras personalizadas.", "plan");

  const pre = clone(state);
  const customer = pre.customers.find((c) => c.id === pre.demoCustomerId)!;
  customer.name = input.customer.name.trim();
  customer.email = input.customer.email.trim() || customer.email;
  const res = createOrder(
    pre,
    {
      channel: "web",
      customerId: customer.id,
      lines: state.cart.map((c) => ({ kind: c.kind, productId: c.productId, variantId: c.variantId, design: c.design, frame: c.frame, qty: c.qty, unitUSD: lineUnitUSD(state, c), giftAmountUSD: c.giftAmountUSD })),
      currency: input.currency,
      shipTo: input.shipTo,
      discountUSD: totals.discountUSD,
      promoCode: totals.discountUSD > 0 || totals.promo.freeShipping ? input.promoCode?.trim().toUpperCase() : undefined,
      giftCardCode: input.giftCardCode?.trim().toUpperCase(),
      giftCardUSD: totals.giftCardUSD,
      shippingUSD: totals.shippingUSD,
      plan: input.plan,
      method: input.method,
      idempotencyKey: input.idempotencyKey,
    },
    at,
  );
  if (!res.result.ok) return fail(state, res.result.message, res.result.code);
  const s = res.state;
  s.cart = [];
  customer.address = input.shipTo;
  const placed = s.customers.find((c) => c.id === customer.id)!;
  placed.address = input.shipTo;
  return ok(s, res.result.message, res.result.data);
}

/* -------------------------------------------- Producción -------------------------------------------- */

function setStage(s: DemoState, job: ProductionJob, stage: Stage, at: string) {
  job.stage = stage;
  job.history.push({ stage, at });
}

export function nextStageOf(job: ProductionJob): Stage | null {
  const i = job.path.indexOf(job.stage);
  return job.path[i + 1] ?? null;
}

const STAGE_ES: Record<Stage, string> = {
  received: "Pedido recibido",
  design: "Diseño",
  approval: "Aprobación",
  making: "En elaboración",
  framing: "Enmarcado",
  packing: "Empaque",
  shipped: "Enviado",
  delivered: "Entregado",
};

function trackingNumber(order: Order) {
  const z = countryByCode(order.shipTo.country).zone;
  const prefix = z === "MX" ? "MXP" : z === "US" ? "XBX" : "INT";
  const n = [...order.id].reduce((t, ch) => (t * 31 + ch.charCodeAt(0)) % 1e9, 7);
  return `${prefix}${String(n).padStart(9, "0")}SIM`;
}

/** Avanza una ficha a la siguiente etapa aplicando las reglas del estudio. */
export function advanceJob(state: DemoState, jobId: string, at = new Date().toISOString(), opts: { carrier?: string } = {}): Out<Stage> {
  const s = clone(state);
  const job = s.jobs.find((j) => j.id === jobId);
  if (!job) return fail(state, "Ficha no encontrada.");
  const order = s.orders.find((o) => o.id === job.orderId);
  if (!order) return fail(state, "Pedido no encontrado.");
  const next = nextStageOf(job);
  if (!next) return fail(state, "La pieza ya fue entregada.", "done");

  if (job.stage === "approval" && order.approval !== "approved") {
    return fail(state, "La cliente aún no aprueba el diseño. Espera su aprobación en el portal de clientes.", "approval");
  }

  if (next === "shipped" || next === "delivered") {
    const siblings = s.jobs.filter((j) => j.orderId === order.id);
    if (next === "shipped") {
      const notReady = siblings.filter((j) => STAGE_INDEX[j.stage] < STAGE_INDEX.packing);
      if (notReady.length) return fail(state, `No se puede enviar: ${notReady.length} pieza(s) del pedido ${order.number} siguen en producción.`, "siblings");
      const due = balanceUSD(s, order);
      if (due > 0.5 && order.paymentTerms !== "net30") return fail(state, `No se puede enviar: saldo pendiente de $${due.toFixed(0)} USD.`, "balance");
      for (const j of siblings) {
        const err = consumeUpTo(s, j, "packing");
        if (err) return fail(state, err, "materials");
      }
      for (const j of siblings) if (j.stage !== "shipped") setStage(s, j, "shipped", at);
      order.carrier = opts.carrier ?? SHIPPING[countryByCode(order.shipTo.country).zone].carrier;
      order.tracking = trackingNumber(order);
      order.shippedAt = at;
      order.messages.push({ id: uid("msg"), at, from: "studio", text: `Tu pedido va en camino. Guía ${order.tracking} (${order.carrier}). · Your order is on its way.` });
      log(s, "studio", `Pedido ${order.number} enviado · guía ${order.tracking}`, at, order.id);
      return ok(s, `Pedido ${order.number} enviado. Guía ${order.tracking}.`, "shipped");
    }
    for (const j of siblings) if (j.stage !== "delivered") setStage(s, j, "delivered", at);
    order.deliveredAt = at;
    order.deliveryConfirmedBy = "studio";
    log(s, "studio", `Pedido ${order.number} marcado como entregado`, at, order.id);
    return ok(s, `Pedido ${order.number} entregado.`, "delivered");
  }

  const err = consumeUpTo(s, job, next);
  if (err) return fail(state, err, "materials");

  if (next === "approval") {
    order.approval = "awaiting_customer";
    order.proofVersion += 1;
    order.messages.push({ id: uid("msg"), at, from: "studio", text: `Prueba de diseño v${order.proofVersion} lista para tu aprobación. · Design proof v${order.proofVersion} is ready for your approval.` });
  }
  if (next === "design" && order.approval === "pending_proof") order.approval = "pending_proof";
  setStage(s, job, next, at);
  log(s, "studio", `${job.code} · ${job.title} → ${STAGE_ES[next]}`, at, order.id);
  return ok(s, `${job.code} avanzó a “${STAGE_ES[next]}”.`, next);
}

export function updateJob(state: DemoState, jobId: string, patch: Partial<Pick<ProductionJob, "assignee" | "dueDate" | "estHours">>): Out {
  const s = clone(state);
  const job = s.jobs.find((j) => j.id === jobId);
  if (!job) return fail(state, "Ficha no encontrada.");
  if (patch.estHours !== undefined && (patch.estHours <= 0 || patch.estHours > 200)) return fail(state, "Horas inválidas.");
  Object.assign(job, patch);
  return ok(s, "Ficha actualizada.", undefined);
}

/* ----------------------------------------- Portal de clientes ----------------------------------------- */

export function approveDesign(state: DemoState, orderId: string, at = new Date().toISOString()): Out {
  const s = clone(state);
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return fail(state, "Pedido no encontrado.");
  if (order.approval !== "awaiting_customer") return fail(state, "No hay una prueba pendiente de aprobación.", "state");
  order.approval = "approved";
  order.messages.push({ id: uid("msg"), at, from: "customer", text: `Diseño aprobado (v${order.proofVersion}). · Design approved.` });
  log(s, "customer", `Diseño aprobado por la cliente · ${order.number}`, at, order.id);
  let note = "Diseño aprobado. La pieza pasa a elaboración.";
  for (const job of s.jobs.filter((j) => j.orderId === orderId && j.stage === "approval")) {
    const err = consumeUpTo(s, job, "making");
    if (err) {
      note = "Diseño aprobado. El estudio iniciará la elaboración en cuanto lleguen los materiales.";
      continue;
    }
    setStage(s, job, "making", at);
  }
  return ok(s, note, undefined);
}

export function requestModification(state: DemoState, orderId: string, text: string, at = new Date().toISOString()): Out {
  const s = clone(state);
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return fail(state, "Pedido no encontrado.");
  if (!text.trim()) return fail(state, "Describe la modificación que necesitas.", "empty");
  const jobs = s.jobs.filter((j) => j.orderId === orderId);
  if (jobs.length && jobs.every((j) => STAGE_INDEX[j.stage] >= STAGE_INDEX.shipped)) return fail(state, "El pedido ya fue enviado; escribe al estudio por mensaje.", "shipped");
  order.requests.unshift({ id: uid("req"), at, text: text.trim(), status: "open" });
  order.messages.push({ id: uid("msg"), at, from: "customer", text: `Solicitud de modificación: ${text.trim()}` });
  if (order.approval === "awaiting_customer") {
    order.approval = "changes_requested";
    for (const job of jobs.filter((j) => j.stage === "approval")) setStage(s, job, "design", at);
  }
  log(s, "customer", `Solicitud de modificación · ${order.number}`, at, order.id);
  return ok(s, "Solicitud enviada al estudio.", undefined);
}

export function resolveRequest(state: DemoState, orderId: string, requestId: string, at = new Date().toISOString()): Out {
  const s = clone(state);
  const order = s.orders.find((o) => o.id === orderId);
  const req = order?.requests.find((r) => r.id === requestId);
  if (!order || !req) return fail(state, "Solicitud no encontrada.");
  req.status = "resolved";
  order.messages.push({ id: uid("msg"), at, from: "studio", text: "Hemos atendido tu solicitud de modificación. · We have addressed your change request." });
  return ok(s, "Solicitud marcada como atendida.", undefined);
}

export function sendMessage(state: DemoState, orderId: string, from: "customer" | "studio" | "trade", text: string, at = new Date().toISOString()): Out {
  if (!text.trim()) return fail(state, "Escribe un mensaje.", "empty");
  const s = clone(state);
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return fail(state, "Pedido no encontrado.");
  order.messages.push({ id: uid("msg"), at, from, text: text.trim().slice(0, 800) });
  if (from !== "studio") log(s, from, `Mensaje nuevo en ${order.number}`, at, order.id);
  return ok(s, "Mensaje enviado.", undefined);
}

export function updateShipTo(state: DemoState, orderId: string, address: Address): Out {
  const s = clone(state);
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return fail(state, "Pedido no encontrado.");
  if (order.shippedAt) return fail(state, "El pedido ya fue enviado; no es posible cambiar la dirección.", "shipped");
  if (!address.line1.trim() || !address.city.trim()) return fail(state, "Completa la dirección.", "address");
  if (countryByCode(address.country).zone !== countryByCode(order.shipTo.country).zone) return fail(state, "Para cambiar de país contacta al estudio (cambia el costo de envío).", "zone");
  order.shipTo = address;
  log(s, "customer", `Dirección de envío actualizada · ${order.number}`, new Date().toISOString(), order.id);
  return ok(s, "Dirección actualizada.", undefined);
}

/** Pago simulado del saldo o de pagos pendientes. method=card liquida de inmediato. */
export function payPending(state: DemoState, paymentId: string, by: "customer" | "studio", at = new Date().toISOString()): Out {
  const s = clone(state);
  const p = s.payments.find((x) => x.id === paymentId);
  if (!p) return fail(state, "Pago no encontrado.");
  if (p.status === "paid") return fail(state, "Este pago ya estaba registrado.", "duplicate");
  p.status = "paid";
  p.paidAt = at;
  if (by === "customer" && p.method === "transfer") p.method = "card";
  p.receipt = nextReceipt(s);
  const order = s.orders.find((o) => o.id === p.orderId);
  if (order) {
    order.messages.push({ id: uid("msg"), at, from: "system", text: `Pago recibido: $${p.amountUSD.toFixed(2)} USD · comprobante ${p.receipt}.` });
    log(s, by, `Pago registrado ${p.receipt} · ${order.number}`, at, order.id);
  }
  if (p.settlementId) {
    const st = s.settlements.find((x) => x.id === p.settlementId);
    if (st) {
      st.status = "paid";
      st.paidAt = at;
    }
  }
  return ok(s, `Pago registrado · ${p.receipt}.`, undefined);
}

export function confirmDelivery(state: DemoState, orderId: string, at = new Date().toISOString()): Out {
  const s = clone(state);
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return fail(state, "Pedido no encontrado.");
  const jobs = s.jobs.filter((j) => j.orderId === orderId);
  if (!order.shippedAt || jobs.some((j) => STAGE_INDEX[j.stage] < STAGE_INDEX.shipped)) return fail(state, "El pedido aún no ha sido enviado.", "state");
  if (order.deliveredAt) return fail(state, "La entrega ya estaba confirmada.", "duplicate");
  for (const j of jobs) if (j.stage !== "delivered") setStage(s, j, "delivered", at);
  order.deliveredAt = at;
  order.deliveryConfirmedBy = "customer";
  order.messages.push({ id: uid("msg"), at, from: "customer", text: "Recibí mi pedido. ¡Gracias! · Delivery confirmed." });
  log(s, "customer", `Entrega confirmada por la cliente · ${order.number}`, at, order.id);
  return ok(s, "Entrega confirmada. ¡Gracias!", undefined);
}

/* --------------------------------------------- Inventario --------------------------------------------- */

export function receiveMaterial(state: DemoState, materialId: string, qty: number, at = new Date().toISOString()): Out {
  if (!(qty > 0) || qty > 10000) return fail(state, "Cantidad inválida.", "qty");
  const s = clone(state);
  const m = s.materials.find((x) => x.id === materialId);
  if (!m) return fail(state, "Material no encontrado.");
  m.onHand = round2(m.onHand + qty);
  allocateShortfalls(s, materialId);
  log(s, "studio", `Compra registrada: ${qty} ${m.unit} de ${m.name}`, at);
  return ok(s, `Entrada registrada: ${qty} ${m.unit} de ${m.name}.`, undefined);
}

export function adjustMaterial(state: DemoState, materialId: string, onHand: number): Out {
  const s = clone(state);
  const m = s.materials.find((x) => x.id === materialId);
  if (!m) return fail(state, "Material no encontrado.");
  if (!(onHand >= 0)) return fail(state, "El inventario no puede ser negativo.", "negative");
  if (onHand < m.reserved) return fail(state, `No puedes dejar menos de lo reservado (${m.reserved} ${m.unit}).`, "reserved");
  m.onHand = round2(onHand);
  allocateShortfalls(s, materialId);
  return ok(s, "Inventario ajustado.", undefined);
}

export function setVariantStock(state: DemoState, productId: string, variantId: string, stock: number): Out {
  if (!Number.isInteger(stock) || stock < 0) return fail(state, "El inventario debe ser un entero ≥ 0.", "negative");
  const s = clone(state);
  const v = s.products.find((p) => p.id === productId)?.variants.find((x) => x.id === variantId);
  if (!v) return fail(state, "Variante no encontrada.");
  v.stock = stock;
  return ok(s, "Piezas terminadas actualizadas.", undefined);
}

/* ---------------------------------------------- Catálogo ---------------------------------------------- */

export function upsertProduct(state: DemoState, product: Product): Out {
  if (!product.name.es.trim() || !product.name.en.trim()) return fail(state, "El nombre es obligatorio en ambos idiomas.", "name");
  if (!product.variants.length) return fail(state, "Agrega al menos una variante.", "variants");
  if (product.variants.some((v) => !(v.priceUSD > 0) || v.stock < 0 || v.widthCm <= 0 || v.heightCm <= 0)) return fail(state, "Revisa precios, dimensiones e inventario de las variantes.", "variants");
  const s = clone(state);
  const i = s.products.findIndex((p) => p.id === product.id);
  if (i >= 0) s.products[i] = product;
  else s.products.push(product);
  log(s, "studio", `Catálogo actualizado · ${product.name.es}`, new Date().toISOString());
  return ok(s, i >= 0 ? "Producto actualizado." : "Producto creado.", undefined);
}

export function upsertCollection(state: DemoState, c: DemoState["collections"][number]): Out {
  if (!c.name.es.trim()) return fail(state, "El nombre es obligatorio.");
  const s = clone(state);
  const i = s.collections.findIndex((x) => x.id === c.id);
  if (i >= 0) s.collections[i] = c;
  else s.collections.push(c);
  return ok(s, "Colección guardada.", undefined);
}

/* ------------------------------------------------ CRM ------------------------------------------------ */

export function addCustomer(state: DemoState, c: Omit<Customer, "id" | "createdAt">): Out<Customer> {
  if (!c.name.trim()) return fail(state, "El nombre es obligatorio.");
  const s = clone(state);
  const created: Customer = { ...c, id: uid("cus"), createdAt: new Date().toISOString() };
  s.customers.unshift(created);
  return ok(s, "Contacto agregado.", created);
}

export function updateCustomer(state: DemoState, id: string, patch: Partial<Customer>): Out {
  const s = clone(state);
  const c = s.customers.find((x) => x.id === id);
  if (!c) return fail(state, "Contacto no encontrado.");
  Object.assign(c, patch);
  return ok(s, "Contacto actualizado.", undefined);
}

/* ------------------------------------------- Pedido manual ------------------------------------------- */

export interface ManualOrderInput {
  channel: Exclude<Channel, "trade" | "consignment">;
  customerId: string;
  items: { productId: string; variantId: string; frame: FrameId; qty: number }[];
  paid: boolean;
  method: PaymentMethod;
  currency: Currency;
  idempotencyKey: string;
}

export function createManualOrder(state: DemoState, input: ManualOrderInput, at = new Date().toISOString()): Out<Order> {
  const customer = state.customers.find((c) => c.id === input.customerId);
  if (!customer) return fail(state, "Selecciona un cliente.", "customer");
  if (!input.items.length) return fail(state, "Agrega al menos una pieza.", "empty");
  const lines: DraftLine[] = input.items.map((i) => {
    const cl: CartLine = { id: "x", kind: "product", productId: i.productId, variantId: i.variantId, frame: i.frame, qty: i.qty };
    return { kind: "product", productId: i.productId, variantId: i.variantId, frame: i.frame, qty: i.qty, unitUSD: lineUnitUSD(state, cl) };
  });
  const merch = lines.reduce((t, l) => t + l.unitUSD * l.qty, 0);
  const country = customer.address?.country ?? customer.country;
  const shipTo: Address = customer.address ?? { name: customer.name, line1: "Dirección por confirmar", city: customer.city, region: "", postal: "", country };
  const method: PaymentMethod = input.channel === "etsy" ? "etsy" : input.method;
  return createOrder(
    state,
    {
      channel: input.channel,
      customerId: customer.id,
      lines,
      currency: input.currency,
      shipTo,
      discountUSD: 0,
      giftCardUSD: 0,
      shippingUSD: shippingFor(country, lines.reduce((t, l) => t + l.qty, 0), merch),
      plan: "full",
      method: input.paid ? method : "transfer",
      idempotencyKey: input.idempotencyKey,
    },
    at,
  );
}

/* --------------------------------------------- Trade Program --------------------------------------------- */

export function wholesaleUnit(state: Pick<DemoState, "settings">, d: Distributor, retailUSD: number, totalUnits: number) {
  const tier = [...state.settings.volumeTiers].sort((a, b) => b.minUnits - a.minUnits).find((t) => totalUnits >= t.minUnits);
  const pct = d.discountPct + (tier?.extraPct ?? 0);
  return round2(retailUSD * (1 - pct / 100));
}

export interface TradeApplication {
  business: string;
  contact: string;
  email: string;
  kind: Distributor["kind"];
  city: string;
  country: string;
  message: string;
}

export function applyToTrade(state: DemoState, app: TradeApplication, at = new Date().toISOString()): Out<Distributor> {
  if (!app.business.trim() || !app.contact.trim() || !app.email.includes("@")) return fail(state, "Completa negocio, contacto y un correo válido.", "form");
  if (state.distributors.some((d) => d.name.trim().toLowerCase() === app.business.trim().toLowerCase())) return fail(state, "Ya existe una solicitud para este negocio.", "duplicate");
  const s = clone(state);
  const typeMap: Record<Distributor["kind"], Customer["type"]> = { boutique: "boutique", gallery: "gallery", interior: "designer", concept: "boutique" };
  const customer: Customer = {
    id: uid("cus"),
    name: app.contact.trim(),
    company: app.business.trim(),
    type: typeMap[app.kind],
    city: app.city.trim(),
    country: app.country,
    email: app.email.trim(),
    source: "Trade Program",
    stage: "lead",
    notes: app.message.trim(),
    createdAt: at,
  };
  const d: Distributor = {
    id: uid("dis"),
    customerId: customer.id,
    name: app.business.trim(),
    kind: app.kind,
    city: app.city.trim(),
    country: app.country,
    status: "applied",
    discountPct: 40,
    consignmentCommissionPct: 30,
    minUnits: 6,
    minOrderUSD: 450,
    since: at,
    message: app.message.trim(),
  };
  s.customers.unshift(customer);
  s.distributors.push(d);
  log(s, "trade", `Nueva solicitud al Trade Program · ${d.name}`, at);
  return ok(s, "Solicitud enviada. El estudio la revisará.", d);
}

export function setDistributorStatus(state: DemoState, id: string, status: Distributor["status"]): Out {
  const s = clone(state);
  const d = s.distributors.find((x) => x.id === id);
  if (!d) return fail(state, "Distribuidor no encontrado.");
  d.status = status;
  const c = s.customers.find((x) => x.id === d.customerId);
  if (c && status === "active") {
    c.type = "distributor";
    c.stage = "client";
  }
  log(s, "studio", `${d.name} → ${status === "active" ? "activo" : status === "paused" ? "en pausa" : "solicitud"}`, new Date().toISOString());
  return ok(s, status === "active" ? `${d.name} aprobado en el Trade Program.` : "Estatus actualizado.", undefined);
}

export function validateTradeLines(state: DemoState, d: Distributor, lines: { productId: string; variantId: string; qty: number }[]) {
  const units = lines.reduce((t, l) => t + l.qty, 0);
  const priced = lines.map((l) => {
    const { product, variant } = variantOf(state, l.productId, l.variantId);
    return { ...l, product, variant, unit: variant ? wholesaleUnit(state, d, variant.priceUSD, units) : 0 };
  });
  const totalUSD = round2(priced.reduce((t, l) => t + l.unit * l.qty, 0));
  const errors: string[] = [];
  if (units < d.minUnits) errors.push(`Pedido mínimo: ${d.minUnits} piezas (llevas ${units}).`);
  if (totalUSD < d.minOrderUSD) errors.push(`Monto mínimo: $${d.minOrderUSD} USD a precio mayorista.`);
  for (const l of priced) {
    if (!l.product || !l.variant || !l.product.wholesale) errors.push("Una pieza no está disponible para mayoreo.");
    else if (!l.product.madeToOrder && l.variant.stock < l.qty) errors.push(`${l.product.name.es}: solo ${l.variant.stock} disponibles.`);
  }
  return { units, totalUSD, priced, errors };
}

export function placeTradeOrder(
  state: DemoState,
  distributorId: string,
  lines: { productId: string; variantId: string; qty: number }[],
  idempotencyKey: string,
  note = "",
  at = new Date().toISOString(),
): Out<Order> {
  const d = state.distributors.find((x) => x.id === distributorId);
  if (!d) return fail(state, "Distribuidor no encontrado.");
  if (d.status !== "active") return fail(state, "La cuenta mayorista aún no está activa.", "inactive");
  const clean = lines.filter((l) => l.qty > 0);
  const v = validateTradeLines(state, d, clean);
  if (v.errors.length) return fail(state, v.errors[0]!, "minimum");
  const country = d.country;
  return createOrder(
    state,
    {
      channel: "trade",
      customerId: d.customerId,
      distributorId: d.id,
      lines: v.priced.map((l) => ({ kind: "product", productId: l.productId, variantId: l.variantId, frame: l.product!.frames[0] ?? "none", qty: l.qty, unitUSD: l.unit, retailUSD: l.variant!.priceUSD })),
      currency: country === "MX" ? "MXN" : "USD",
      shipTo: { name: d.name, line1: "Entrega en tienda", city: d.city, region: "", postal: "", country },
      discountUSD: 0,
      giftCardUSD: 0,
      shippingUSD: round2(shippingFor(country, v.units, 0) * 0.6),
      plan: "net30",
      method: "net30",
      idempotencyKey,
      note,
    },
    at,
  );
}

export function requestQuote(state: DemoState, distributorId: string, lines: QuoteLine[], notes: string, at = new Date().toISOString()): Out {
  const d = state.distributors.find((x) => x.id === distributorId);
  if (!d || d.status !== "active") return fail(state, "La cuenta mayorista no está activa.", "inactive");
  if (!lines.length || lines.some((l) => l.qty < 1)) return fail(state, "Agrega al menos una pieza.", "empty");
  const s = clone(state);
  s.counters.quote += 1;
  s.quotes.unshift({
    id: uid("quo"),
    number: `COT-${s.counters.quote}`,
    distributorId,
    createdAt: at,
    lines,
    notes: notes.trim(),
    status: "sent",
    validUntil: new Date(new Date(at).getTime() + 15 * 864e5).toISOString(),
  });
  log(s, "trade", `Cotización COT-${s.counters.quote} emitida · ${d.name}`, at);
  return ok(s, `Cotización COT-${s.counters.quote} lista (precios calculados automáticamente; sujeta a validación del estudio).`, undefined);
}

export function respondQuote(state: DemoState, quoteId: string, accept: boolean, at = new Date().toISOString()): Out<Order | undefined> {
  const q = state.quotes.find((x) => x.id === quoteId);
  if (!q) return fail(state, "Cotización no encontrada.");
  if (q.status !== "sent") return fail(state, "Esta cotización ya fue atendida.", "state");
  if (!accept) {
    const s = clone(state);
    s.quotes.find((x) => x.id === quoteId)!.status = "declined";
    return ok(s, "Cotización declinada.", undefined);
  }
  const d = state.distributors.find((x) => x.id === q.distributorId)!;
  const lines: DraftLine[] = q.lines.map((l) => {
    if (l.custom) {
      return {
        kind: "bespoke",
        design: { id: uid("dsg"), name: l.title, composition: "grid", motif: "circles", palette: "sand-dune", count: 12, size: "M", frame: "oak", dedication: "", personalName: "", watercolorWash: false, seed: 11 },
        frame: "oak",
        qty: l.qty,
        unitUSD: l.unitUSD,
        retailUSD: l.retailUSD,
      };
    }
    const { product } = variantOf(state, l.productId, l.variantId);
    return { kind: "product", productId: l.productId, variantId: l.variantId, frame: product?.frames[0] ?? "none", qty: l.qty, unitUSD: l.unitUSD, retailUSD: l.retailUSD };
  });
  const units = lines.reduce((t, l) => t + l.qty, 0);
  const res = createOrder(
    state,
    {
      channel: "trade",
      customerId: d.customerId,
      distributorId: d.id,
      lines,
      currency: d.country === "MX" ? "MXN" : "USD",
      shipTo: { name: d.name, line1: "Entrega en tienda", city: d.city, region: "", postal: "", country: d.country },
      discountUSD: 0,
      giftCardUSD: 0,
      shippingUSD: round2(shippingFor(d.country, units, 0) * 0.6),
      plan: "net30",
      method: "net30",
      idempotencyKey: `quote-${q.id}`,
      note: q.notes,
    },
    at,
  );
  if (!res.result.ok) return fail(state, res.result.message, res.result.code);
  const s = res.state;
  const qq = s.quotes.find((x) => x.id === quoteId)!;
  qq.status = "converted";
  qq.orderId = res.result.data.id;
  return ok(s, `Cotización convertida en pedido ${res.result.data.number}.`, res.result.data);
}

export function placeConsignment(state: DemoState, distributorId: string, productId: string, variantId: string, qty: number, at = new Date().toISOString()): Out {
  const d = state.distributors.find((x) => x.id === distributorId);
  if (!d || d.status !== "active") return fail(state, "Distribuidor no activo.");
  if (!Number.isInteger(qty) || qty < 1) return fail(state, "Cantidad inválida.", "qty");
  const s = clone(state);
  const product = s.products.find((p) => p.id === productId);
  const v = product?.variants.find((x) => x.id === variantId);
  if (!product || !v) return fail(state, "Pieza no encontrada.");
  if (v.stock < qty) return fail(state, `Solo hay ${v.stock} pieza(s) terminada(s) de ${product.name.es}.`, "stock");
  v.stock -= qty;
  s.consignments.push({ id: uid("con"), distributorId, productId, variantId, placedAt: at, qty, sold: 0, settled: 0, retailUSD: v.priceUSD });
  log(s, "studio", `${qty} pieza(s) en consignación con ${d.name} · ${product.name.es}`, at);
  return ok(s, `${qty} pieza(s) enviadas a consignación.`, undefined);
}

export function reportConsignmentSale(state: DemoState, consignmentId: string, qty: number, at = new Date().toISOString()): Out {
  const s = clone(state);
  const c = s.consignments.find((x) => x.id === consignmentId);
  if (!c) return fail(state, "Registro no encontrado.");
  if (!Number.isInteger(qty) || qty < 1 || c.sold + qty > c.qty) return fail(state, `Solo quedan ${c.qty - c.sold} pieza(s) en consignación.`, "qty");
  c.sold += qty;
  const d = s.distributors.find((x) => x.id === c.distributorId);
  log(s, "trade", `Venta reportada en consignación · ${d?.name ?? ""} (${qty})`, at);
  return ok(s, "Venta registrada. Se incluirá en la próxima liquidación.", undefined);
}

export function createSettlement(state: DemoState, distributorId: string, at = new Date().toISOString()): Out {
  const d = state.distributors.find((x) => x.id === distributorId);
  if (!d) return fail(state, "Distribuidor no encontrado.");
  const s = clone(state);
  const items = s.consignments.filter((c) => c.distributorId === distributorId && c.sold > c.settled).map((c) => ({ consignmentId: c.id, qty: c.sold - c.settled, retailUSD: c.retailUSD }));
  if (!items.length) return fail(state, "No hay ventas en consignación pendientes de liquidar.", "empty");
  const gross = round2(items.reduce((t, i) => t + i.qty * i.retailUSD, 0));
  const commission = round2((gross * d.consignmentCommissionPct) / 100);
  s.counters.settlement += 1;
  const id = uid("set");
  s.settlements.unshift({ id, number: `LIQ-${s.counters.settlement}`, distributorId, createdAt: at, items, grossUSD: gross, commissionUSD: commission, netUSD: round2(gross - commission), status: "pending" });
  for (const i of items) s.consignments.find((c) => c.id === i.consignmentId)!.settled += i.qty;
  s.payments.push({
    id: uid("pay"),
    settlementId: id,
    createdAt: at,
    amountUSD: round2(gross - commission),
    currency: d.country === "MX" ? "MXN" : "USD",
    amountLocal: d.country === "MX" ? Math.round((gross - commission) * s.settings.fxMXN) : round2(gross - commission),
    method: "transfer",
    kind: "settlement",
    status: "pending",
    receipt: "",
  });
  log(s, "studio", `Liquidación LIQ-${s.counters.settlement} generada · ${d.name}`, at);
  return ok(s, `Liquidación LIQ-${s.counters.settlement} generada.`, undefined);
}

/* ------------------------------------------- Designer y ajustes ------------------------------------------- */

export function saveDesign(state: DemoState, design: DesignConfig, at = new Date().toISOString()): Out<DesignConfig> {
  const s = clone(state);
  const saved: DesignConfig = { ...design, id: design.id === "draft" ? uid("dsg") : design.id, savedAt: at, name: design.name.trim() || `Composición ${s.savedDesigns.length + 1}` };
  const i = s.savedDesigns.findIndex((d) => d.id === saved.id);
  if (i >= 0) s.savedDesigns[i] = saved;
  else s.savedDesigns.unshift(saved);
  return ok(s, "Diseño guardado.", saved);
}

export function deleteDesign(state: DemoState, id: string): Out {
  const s = clone(state);
  s.savedDesigns = s.savedDesigns.filter((d) => d.id !== id);
  return ok(s, "Diseño eliminado.", undefined);
}

export function setPrefs(state: DemoState, patch: Partial<DemoState["prefs"]>): Out {
  const s = clone(state);
  Object.assign(s.prefs, patch);
  return ok(s, "", undefined);
}

export function setSettings(state: DemoState, patch: Partial<DemoState["settings"]>): Out {
  const s = clone(state);
  Object.assign(s.settings, patch);
  return ok(s, "Configuración actualizada.", undefined);
}

export function togglePromo(state: DemoState, code: string): Out {
  const s = clone(state);
  const p = s.promoCodes.find((x) => x.code === code);
  if (!p) return fail(state, "Código no encontrado.");
  p.active = !p.active;
  return ok(s, p.active ? "Código activado." : "Código desactivado.", undefined);
}

export function materialShortfall(s: Pick<DemoState, "jobs">, materialId: string) {
  return round2(s.jobs.flatMap((j) => j.materials).filter((m) => m.materialId === materialId && !m.consumed).reduce((t, m) => t + (m.qty - m.reserved), 0));
}
