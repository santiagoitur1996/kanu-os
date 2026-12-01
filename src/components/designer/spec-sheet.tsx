"use client";

import { Printer } from "lucide-react";
import { Artwork } from "@/components/art/artwork";
import { Button } from "@/components/ui/button";
import { designBom, designSpecs, quoteDesign } from "@/lib/demo/art";
import type { DemoState, DesignConfig, Lang } from "@/lib/demo/types";
import { formatDate } from "@/lib/utils";

/** Ficha de producción: especificaciones, materiales, horas y plazo de una obra personalizada. */
export function SpecSheet({ design, state, lang, code, dueDate }: { design: DesignConfig; state: DemoState; lang: Lang; code?: string; dueDate?: string }) {
  const es = lang === "es";
  const q = quoteDesign(design);
  const bom = designBom(design);
  const cost = bom.reduce((t, b) => t + b.qty * (state.materials.find((m) => m.id === b.materialId)?.unitCostUSD ?? 0), 0);
  return (
    <div className="spec-sheet">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="eyebrow">{es ? "Ficha de producción" : "Production sheet"}</p>
          <p className="mt-1 font-display text-2xl">{code ?? (es ? "Borrador" : "Draft")} · {design.personalName || design.name || (es ? "Sin título" : "Untitled")}</p>
          <p className="mt-1 text-xs text-ink-soft">
            {es ? "Plazo estimado" : "Estimated lead time"}: {q.leadDays} {es ? "días" : "days"}
            {dueDate ? ` · ${es ? "Entrega comprometida" : "Due"} ${formatDate(dueDate, lang)}` : ""}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
          <Printer /> {es ? "Imprimir" : "Print"}
        </Button>
      </div>
      <div className="mt-5 grid gap-6 sm:grid-cols-[180px_1fr]">
        <div>
          <Artwork design={design} />
          <p className="mt-2 text-[0.65rem] leading-snug text-ink-soft">{es ? "Representación conceptual. La pieza final requiere aprobación de la artista." : "Conceptual render. Final piece requires the artist's approval."}</p>
        </div>
        <div className="space-y-5">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {designSpecs(design, lang).map((s) => (
              <div key={s.label} className="border-b border-line pb-1.5">
                <dt className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{s.label}</dt>
                <dd className="mt-0.5">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="eyebrow">{es ? "Materiales requeridos" : "Required materials"}</p>
            <table className="mt-2 w-full text-sm">
              <tbody>
                {bom.map((b) => {
                  const m = state.materials.find((x) => x.id === b.materialId);
                  return (
                    <tr key={b.materialId} className="border-b border-line">
                      <td className="py-1.5">{m?.name ?? b.materialId}</td>
                      <td className="py-1.5 text-right tabular text-ink-soft">
                        {b.qty} {m?.unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{es ? "Horas estimadas" : "Est. hours"}</p>
              <p className="font-display text-2xl tabular">{q.hours}</p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{es ? "Costo materiales" : "Materials cost"}</p>
              <p className="font-display text-2xl tabular">${cost.toFixed(0)}</p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{es ? "Precio de venta" : "Retail price"}</p>
              <p className="font-display text-2xl tabular">${q.totalUSD}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
