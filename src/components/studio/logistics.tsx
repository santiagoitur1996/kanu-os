"use client";

import { PackageCheck, Truck } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { countryByCode, SHIPPING } from "@/lib/demo/commerce";
import { advanceJob } from "@/lib/demo/engine";
import { balanceUSD, jobsOf, orderStage, STAGE_LABEL } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import type { DemoState, Order } from "@/lib/demo/types";
import { formatDate, usd } from "@/lib/utils";
import { Kpi, Panel, StudioLoading, StudioPage } from "./shell";

const CARRIERS = ["Paquetería nacional (simulada)", "Cross-border express (simulated)", "International priority (simulated)", "Entrega en mano / recolección"];

function ShipRow({ state, order }: { state: DemoState; order: Order }) {
  const run = useDemoAction();
  const zone = countryByCode(order.shipTo.country).zone;
  const [carrier, setCarrier] = useState(SHIPPING[zone].carrier);
  const jobs = jobsOf(state, order.id);
  const ready = jobs.every((j) => j.stage === "packing");
  const due = balanceUSD(state, order);
  const customer = state.customers.find((c) => c.id === order.customerId);
  return (
    <li className="grid gap-3 border-b border-line py-4 lg:grid-cols-[1fr_1.3fr_auto] lg:items-center">
      <div>
        <p className="font-medium">
          {order.number} · {customer?.company ?? customer?.name}
        </p>
        <p className="text-xs text-ink-soft">
          {jobs.length} pieza(s) · {ready ? "todo empacado" : `${jobs.filter((j) => j.stage === "packing").length}/${jobs.length} empacadas`}
          {due > 0.5 && order.paymentTerms !== "net30" ? <span className="text-danger"> · saldo {usd(due)}</span> : null}
        </p>
      </div>
      <p className="text-sm text-ink-soft">
        {order.shipTo.line1}, {order.shipTo.city} {order.shipTo.region} · {countryByCode(order.shipTo.country).name.es}
      </p>
      <div className="flex items-center gap-2">
        <NativeSelect aria-label="Paquetería" value={carrier} onChange={(e) => setCarrier(e.target.value)} className="h-8 w-56 text-xs">
          {CARRIERS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </NativeSelect>
        <Button size="sm" disabled={!ready} onClick={() => run((s) => advanceJob(s, jobs[0]!.id, undefined, { carrier }), { notify: true })}>
          <Truck /> Generar guía
        </Button>
      </div>
    </li>
  );
}

export function LogisticsAdmin() {
  const state = useDemo();
  const run = useDemoAction();
  if (!state) return <StudioLoading />;
  const withJobs = state.orders.filter((o) => jobsOf(state, o.id).length);
  const toShip = withJobs.filter((o) => {
    const jobs = jobsOf(state, o.id);
    return jobs.some((j) => j.stage === "packing") && !o.shippedAt;
  });
  const preparing = withJobs.filter((o) => ["making", "framing", "received", "design", "approval"].includes(orderStage(state, o)));
  const transit = withJobs.filter((o) => o.shippedAt && !o.deliveredAt);
  const delivered = withJobs.filter((o) => o.deliveredAt).slice(0, 8);

  return (
    <StudioPage title="Logística">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="Por enviar" value={String(toShip.length)} hint="Pedidos con piezas en empaque" />
        <Kpi label="En preparación" value={String(preparing.length)} hint="Aún en taller" />
        <Kpi label="En tránsito" value={String(transit.length)} />
        <Kpi label="Entregados" value={String(withJobs.filter((o) => o.deliveredAt).length)} />
      </div>
      <div className="mt-6 space-y-6">
        <Panel title="Pedidos por enviar">
          {toShip.length ? (
            <ul>
              {toShip.map((o) => (
                <ShipRow key={o.id} state={state} order={o} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">No hay pedidos empacados. Avanza piezas a “Empaque” en Producción.</p>
          )}
          <p className="mt-3 text-xs text-ink-soft">Las guías y estatus son simulados. No se puede enviar con saldo pendiente (excepto crédito B2B) ni con piezas del pedido aún en taller.</p>
        </Panel>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="En tránsito">
            <ul className="divide-y divide-line text-sm">
              {transit.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    {o.number} · {countryByCode(o.shipTo.country).name.es}
                    <span className="block font-mono text-xs text-ink-soft">
                      {o.tracking} · {o.carrier}
                    </span>
                    <span className="block text-xs text-ink-soft">Salió {formatDate(o.shippedAt!)}</span>
                  </span>
                  <Button size="sm" variant="outline" onClick={() => run((s) => advanceJob(s, jobsOf(s, o.id)[0]!.id), { notify: true })}>
                    <PackageCheck /> Entregado
                  </Button>
                </li>
              ))}
              {!transit.length ? <li className="py-3 text-ink-soft">Sin envíos en tránsito.</li> : null}
            </ul>
          </Panel>
          <Panel title="En preparación">
            <ul className="divide-y divide-line text-sm">
              {preparing.slice(0, 10).map((o) => (
                <li key={o.id} className="flex justify-between py-2.5">
                  <span>
                    {o.number} · {o.shipTo.city}
                  </span>
                  <Badge tone="petrol">{STAGE_LABEL[orderStage(state, o)].es}</Badge>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
        <Panel title="Entregas recientes">
          <ul className="grid gap-x-8 text-sm md:grid-cols-2">
            {delivered.map((o) => (
              <li key={o.id} className="flex justify-between border-b border-line py-2.5">
                <span>
                  {o.number} · {o.shipTo.city}
                </span>
                <span className="text-xs text-ink-soft">
                  {formatDate(o.deliveredAt!)} · {o.deliveryConfirmedBy === "customer" ? "confirmó cliente" : "confirmó estudio"}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </StudioPage>
  );
}
