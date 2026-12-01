/**
 * Pruebas del motor compartido (tienda → pedido → pagos → producción → inventario → finanzas → portal).
 * Ejecutar: npm run test:engine
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultDesign } from "../src/lib/demo/art";
import { cartTotals } from "../src/lib/demo/commerce";
import { addToCart, advanceJob, approveDesign, balanceUSD, checkout, confirmDelivery, payPending, placeConsignment, placeTradeOrder, receiveMaterial, requestModification } from "../src/lib/demo/engine";
import { createSeed } from "../src/lib/demo/seed";
import { dashboard, finance, orderStage } from "../src/lib/demo/selectors";
import type { DemoState } from "../src/lib/demo/types";

const fresh = () => createSeed(new Date());
const shipTo = { name: "Test", line1: "Calle 1", city: "Monterrey", region: "NL", postal: "64000", country: "MX" };

function noNegatives(s: DemoState) {
  for (const m of s.materials) {
    assert.ok(m.onHand >= 0, `${m.id} onHand negativo`);
    assert.ok(m.reserved >= -1e-9 && m.reserved <= m.onHand + 1e-9, `${m.id} reservado inconsistente ${m.reserved}/${m.onHand}`);
  }
  for (const p of s.products) for (const v of p.variants) assert.ok(v.stock >= 0, `${p.id} stock negativo`);
  for (const g of s.giftCards) assert.ok(g.balanceUSD >= 0);
}

test("la semilla es coherente", () => {
  const s = fresh();
  noNegatives(s);
  assert.ok(s.orders.length > 40, `pedidos: ${s.orders.length}`);
  assert.ok(s.orders.some((o) => o.customerId === s.demoCustomerId && o.approval === "awaiting_customer"), "pedido demo esperando aprobación");
  for (const o of s.orders) {
    const paid = s.payments.filter((p) => p.orderId === o.id).reduce((t, p) => t + p.amountUSD, 0);
    assert.ok(Math.abs(paid - (o.totalUSD + o.giftCardUSD)) < 0.05, `${o.number}: pagos ${paid} vs total ${o.totalUSD}`);
  }
  const k = dashboard(s);
  console.log({ orders: s.orders.length, total: Math.round(k.totalSales), margin: k.contributionMargin.toFixed(2), prod: k.piecesInProduction, fin: finance(s).net });
});

test("flujo completo: personalizar → comprar → producir → aprobar → enviar → entregar", () => {
  let s = fresh();
  const before = finance(s).sales;
  const d = { ...defaultDesign(), id: "dsg-t", personalName: "Leo" };
  s = addToCart(s, { kind: "bespoke", design: d, frame: d.frame, qty: 1 }).state;
  const totals = cartTotals(s, s.cart, { country: "MX" });
  const r = checkout(s, { idempotencyKey: "k1", customer: { name: "Test", email: "t@example.com" }, shipTo, currency: "MXN", method: "card", plan: "deposit" });
  assert.ok(r.result.ok, r.result.message);
  s = r.state;
  const order = s.orders[0]!;
  assert.equal(s.cart.length, 0);
  // idempotencia
  const again = checkout(s, { idempotencyKey: "k1", customer: { name: "Test", email: "t@example.com" }, shipTo, currency: "MXN", method: "card", plan: "deposit" });
  assert.equal(again.state.orders.length, s.orders.length);
  assert.ok(Math.abs(order.totalUSD - totals.totalUSD) < 0.01);
  assert.ok(balanceUSD(s, order) > 0, "saldo pendiente tras anticipo");
  const job = s.jobs.find((j) => j.orderId === order.id)!;
  assert.ok(job.materials.length > 3);
  assert.ok(finance(s).sales > before);
  s = advanceJob(s, job.id).state; // design
  s = advanceJob(s, job.id).state; // approval
  assert.equal(s.orders.find((o) => o.id === order.id)!.approval, "awaiting_customer");
  const blocked = advanceJob(s, job.id);
  assert.equal(blocked.result.ok, false);
  s = requestModification(s, order.id, "Más azul").state;
  assert.equal(s.jobs.find((j) => j.id === job.id)!.stage, "design");
  s = advanceJob(s, job.id).state;
  s = approveDesign(s, order.id).state;
  assert.equal(s.jobs.find((j) => j.id === job.id)!.stage, "making");
  s = advanceJob(s, job.id).state; // framing
  s = advanceJob(s, job.id).state; // packing
  const noBalance = advanceJob(s, job.id);
  assert.equal(noBalance.result.ok, false, "no envía con saldo");
  for (const p of s.payments.filter((p) => p.orderId === order.id && p.status === "pending")) s = payPending(s, p.id, "customer").state;
  const shipped = advanceJob(s, job.id);
  assert.ok(shipped.result.ok, shipped.result.message);
  s = shipped.state;
  assert.equal(orderStage(s, s.orders.find((o) => o.id === order.id)!), "shipped");
  s = confirmDelivery(s, order.id).state;
  assert.equal(orderStage(s, s.orders.find((o) => o.id === order.id)!), "delivered");
  noNegatives(s);
});

test("no permite inventario negativo ni sobreventa", () => {
  let s = fresh();
  const p = s.products.find((x) => x.id === "p-coast")!; // no es bajo pedido
  const stock = p.variants[0]!.stock;
  for (let i = 0; i < stock; i++) s = addToCart(s, { kind: "product", productId: p.id, variantId: "m", frame: "white", qty: 1 }).state;
  const over = addToCart(s, { kind: "product", productId: p.id, variantId: "m", frame: "white", qty: 1 });
  assert.equal(over.result.ok, false);
  const cons = placeConsignment(fresh(), "d-umbral", "p-coast", "m", 999);
  assert.equal(cons.result.ok, false);
  const mat = s.materials[0]!;
  const r = receiveMaterial(s, mat.id, -5);
  assert.equal(r.result.ok, false);
  noNegatives(s);
});

test("pedido mayorista valida mínimos y llega a producción y finanzas", () => {
  let s = fresh();
  const small = placeTradeOrder(s, "d-umbral", [{ productId: "p-radiant", variantId: "m", qty: 1 }], "t1");
  assert.equal(small.result.ok, false);
  const before = s.jobs.length;
  const r = placeTradeOrder(s, "d-umbral", [{ productId: "p-radiant", variantId: "m", qty: 6 }, { productId: "p-fox", variantId: "m", qty: 6 }], "t2");
  assert.ok(r.result.ok, r.result.message);
  s = r.state;
  assert.ok(s.jobs.length >= before + 2);
  const id = r.result.ok ? r.result.data.id : "";
  assert.ok(s.payments.some((p) => p.orderId === id && p.method === "net30"));
  assert.ok(finance(s).receivables > finance(fresh()).receivables);
  noNegatives(s);
});
