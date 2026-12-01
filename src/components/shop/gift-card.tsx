"use client";

import { Gift } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/demo/engine";
import { useDemoAction, useLang } from "@/lib/demo/store";
import { cn } from "@/lib/utils";
import { usePrice } from "./store-shell";

const AMOUNTS = [50, 100, 150, 250];

export function GiftCardBlock() {
  const run = useDemoAction();
  const { tr } = useLang();
  const price = usePrice();
  const [amount, setAmount] = useState(100);
  return (
    <div className="grid gap-8 bg-navy px-6 py-12 text-ivory md:grid-cols-[1fr_auto] md:items-center md:px-12">
      <div>
        <p className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-ivory/60">
          <Gift className="size-3.5" /> {tr("Digital gift card", "Tarjeta de regalo digital")}
        </p>
        <p className="mt-3 font-display text-3xl md:text-4xl">{tr("Give the choice of a piece — or a commission.", "Regala la elección de una pieza, o de un encargo.")}</p>
        <p className="mt-3 text-sm text-ivory/70">{tr("Simulated: the code is issued instantly after checkout and appears in the client portal. Try IH-GIFT-100 at checkout.", "Simulada: el código se emite al pagar y aparece en el portal de clientes. Prueba IH-GIFT-100 al pagar.")}</p>
      </div>
      <div>
        <div role="radiogroup" aria-label={tr("Amount", "Monto")} className="flex gap-2">
          {AMOUNTS.map((a) => (
            <button key={a} type="button" role="radio" aria-checked={amount === a} onClick={() => setAmount(a)} className={cn("cursor-pointer border px-3 py-2 text-sm tabular transition", amount === a ? "border-ivory bg-ivory text-navy" : "border-ivory/30 text-ivory/80 hover:border-ivory")}>
              ${a}
            </button>
          ))}
        </div>
        <Button variant="light" className="mt-3 w-full" onClick={() => run((s) => addToCart(s, { kind: "giftcard", giftAmountUSD: amount, frame: "none", qty: 1 }), { notify: true, success: tr("Gift card added to your bag", "Tarjeta añadida a tu bolsa") })}>
          {tr("Add", "Añadir")} · {price(amount)}
        </Button>
      </div>
    </div>
  );
}
