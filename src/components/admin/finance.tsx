"use client";

import { Check, RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { Input, NativeSelect } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/misc";
import { fmt } from "@/lib/dates";
import { markPaid, refundPayment, toggleReconciled } from "@/lib/demo/engine";
import { byId, monthKey, revenueByMonth, salesByPlan, salesByProgram } from "@/lib/demo/selectors";
import { useDemoAction } from "@/lib/demo/store";
import type { PaymentMethod, PaymentStatus } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { PaymentStatusBadge } from "../portal/status";
import { HBars, Kpi, PageHeader, Panel, useAdminState } from "./admin-shell";
import { RevenueChart } from "./revenue-chart";

const methodLabel: Record<PaymentMethod, string> = { card: "Tarjeta", transfer: "Transferencia", cash: "Recepción" };

export function Finance() {
  const state = useAdminState();
  const run = useDemoAction();
  const now = new Date();
  const [status, setStatus] = useState<PaymentStatus | "all" | "unreconciled">("all");
  const [method, setMethod] = useState<PaymentMethod | "all">("all");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(25);
  const [refundId, setRefundId] = useState<string | null>(null);

  const thisMonth = monthKey(now);
  const monthPays = state.payments.filter((p) => monthKey(new Date(p.createdAt)) === thisMonth);
  const collected = monthPays.filter((p) => p.status === "paid").reduce((a, p) => a + p.amount, 0);
  const pending = state.payments.filter((p) => p.status === "pending");
  const refunded = monthPays.filter((p) => p.status === "refunded").reduce((a, p) => a + p.amount, 0);
  const unreconciled = state.payments.filter((p) => p.status === "paid" && !p.reconciled);
  const failed = monthPays.filter((p) => p.status === "failed").length;

  const tx = state.payments
    .filter((p) => (status === "all" ? true : status === "unreconciled" ? p.status === "paid" && !p.reconciled : p.status === status))
    .filter((p) => method === "all" || p.method === method)
    .filter((p) => !q || `${p.concept} ${byId(state.families, p.familyId)?.tutorName}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const refundTarget = refundId ? byId(state.payments, refundId) : undefined;

  return (
    <div>
      <PageHeader title="Finanzas" description="Pagos simulados. Ningún movimiento es real." />

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-5">
        <Kpi label="Cobrado este mes" value={money(collected)} hint={`${monthPays.filter((p) => p.status === "paid").length} pagos`} />
        <Kpi label="Por cobrar" value={money(pending.reduce((a, p) => a + p.amount, 0))} hint={`${pending.length} pendientes`} tone={pending.length ? "warn" : undefined} />
        <Kpi label="Reembolsado (mes)" value={money(refunded)} />
        <Kpi label="Por conciliar" value={String(unreconciled.length)} hint={money(unreconciled.reduce((a, p) => a + p.amount, 0))} />
        <Kpi label="Pagos rechazados (mes)" value={String(failed)} hint="Tarjetas de prueba" tone={failed ? "warn" : undefined} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Ingresos cobrados · 6 meses" className="xl:col-span-1">
          <RevenueChart data={revenueByMonth(state, 6, now)} height={220} />
        </Panel>
        <Panel title="Ventas por programa" action={<span className="text-xs text-ink-soft">Clases consumidas, valuadas</span>}>
          <HBars rows={salesByProgram(state)} format={money} label="Ventas por programa" />
        </Panel>
        <Panel title="Ventas por paquete" action={<span className="text-xs text-ink-soft">Histórico cobrado</span>}>
          <HBars rows={salesByPlan(state)} format={money} label="Ventas por paquete" />
        </Panel>
      </div>

      <Panel className="mt-6" title="Transacciones">
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <Input aria-label="Buscar transacción" placeholder="Familia o concepto" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <NativeSelect aria-label="Estado" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-48">
            <option value="all">Todos los estados</option>
            <option value="paid">Pagados</option>
            <option value="pending">Pendientes</option>
            <option value="unreconciled">Sin conciliar</option>
            <option value="failed">Rechazados</option>
            <option value="refunded">Reembolsados</option>
          </NativeSelect>
          <NativeSelect aria-label="Método" value={method} onChange={(e) => setMethod(e.target.value as typeof method)} className="sm:w-44">
            <option value="all">Todos los métodos</option>
            <option value="card">Tarjeta</option>
            <option value="transfer">Transferencia</option>
            <option value="cash">Recepción</option>
          </NativeSelect>
          <p className="self-center text-xs text-ink-soft sm:ml-auto">{tx.length} movimientos</p>
        </div>
        <div className="-mx-5 overflow-x-auto md:-mx-6">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-y border-line text-left text-xs text-ink-soft">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold md:px-6">Fecha</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Familia</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Concepto</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Método</th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">Monto</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Estado</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Conciliado</th>
                <th scope="col" className="px-5 py-2.5 text-right font-semibold md:px-6">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tx.slice(0, limit).map((p) => (
                <tr key={p.id} className={cn(p.status === "failed" && "bg-danger-soft/40")}>
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-ink-soft md:px-6">{fmt.dateTime(p.createdAt)}</td>
                  <td className="px-3 py-3 font-medium">{byId(state.families, p.familyId)?.tutorName}</td>
                  <td className="px-3 py-3">
                    {p.concept}
                    {p.failureReason ? <span className="block text-xs text-danger">{p.failureReason}</span> : null}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-xs">{methodLabel[p.method]}{p.last4 ? ` •••• ${p.last4}` : ""}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular">{money(p.amount)}</td>
                  <td className="px-3 py-3"><PaymentStatusBadge status={p.status} /></td>
                  <td className="px-3 py-3">
                    {p.status === "paid" ? (
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                        <input type="checkbox" checked={p.reconciled} onChange={() => run((s) => toggleReconciled(s, p.id), { notify: true })} className="size-4 accent-[var(--kanu-forest)]" />
                        {p.reconciled ? "Sí" : "No"}
                      </label>
                    ) : <span className="text-xs text-ink-soft">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right md:px-6">
                    {p.status === "pending" ? (
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="soft" onClick={() => run((s) => markPaid(s, p.id, p.method === "transfer" ? "transfer" : "cash"), { notify: true })}><Check /> Registrar pago</Button>
                      </div>
                    ) : p.status === "paid" ? (
                      <Button size="sm" variant="ghost" onClick={() => setRefundId(p.id)}><RotateCcw /> Reembolsar</Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {tx.length === 0 ? <EmptyState className="mt-4" title="Sin movimientos" body="No hay transacciones con estos filtros." /> : null}
        {tx.length > limit ? (
          <div className="mt-4 text-center">
            <Button variant="outline" size="sm" onClick={() => setLimit((l) => l + 25)}>Ver más ({tx.length - limit})</Button>
          </div>
        ) : null}
      </Panel>

      <Dialog open={!!refundTarget} onOpenChange={(o) => !o && setRefundId(null)}>
        {refundTarget ? (
          <DialogContent title="Reembolso simulado" description={`${refundTarget.concept} · ${byId(state.families, refundTarget.familyId)?.tutorName}`}>
            <p className="text-sm text-ink-soft">
              Se marcará como reembolsado {money(refundTarget.amount)}.
              {refundTarget.familyPackageId ? " El paquete asociado se cancelará." : ""}
              {refundTarget.bookingId ? " Si la clase aún no ocurre, la reservación se cancelará y se liberará el lugar." : ""} No se mueve dinero real.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <DialogClose asChild><Button variant="ghost">Cancelar</Button></DialogClose>
              <Button variant="danger" onClick={() => { run((s) => refundPayment(s, refundTarget.id), { notify: true }); setRefundId(null); }}>Confirmar reembolso</Button>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
