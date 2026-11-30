"use client";

import { CreditCard } from "lucide-react";
import { type CardOutcome, TEST_CARDS } from "@/lib/demo/engine";
import { cn } from "@/lib/utils";

/** Selector de tarjetas de prueba. Nunca se piden datos bancarios reales. */
export function CardPicker({ value, onChange }: { value: CardOutcome; onChange: (v: CardOutcome) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-ink-soft">Tarjeta de prueba</legend>
      <div className="space-y-2">
        {TEST_CARDS.map((c) => (
          <label
            key={c.id}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-forest",
              value === c.id ? "border-forest bg-sage-soft" : "border-line",
            )}
          >
            <input type="radio" name="test-card" value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} className="sr-only" />
            <CreditCard className="size-4 text-forest" aria-hidden />
            <span className="flex-1">
              <span className="block text-sm font-semibold">•••• {c.last4}</span>
              <span className="block text-xs text-ink-soft">{c.label}. {c.hint}</span>
            </span>
            <span className={cn("size-4 rounded-full border-2", value === c.id ? "border-forest bg-forest shadow-[inset_0_0_0_2px_var(--kanu-sage-soft)]" : "border-forest/30")} aria-hidden />
          </label>
        ))}
      </div>
      <p className="mt-2 text-[0.7rem] text-ink-soft">Simulación: no se solicitan ni procesan datos bancarios.</p>
    </fieldset>
  );
}
