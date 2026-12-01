"use client";

/** Tooltip consistente para todas las gráficas (texto en tintas del sistema, no en el color de la serie). */
export function ChartTooltip({
  active,
  payload,
  label,
  format,
  labelFormat,
}: {
  active?: boolean;
  payload?: readonly { value?: unknown; name?: unknown; color?: string }[];
  label?: unknown;
  format: (v: number) => string;
  labelFormat?: (l: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-paper px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-ink">{labelFormat ? labelFormat(String(label)) : String(label)}</p>
      {payload.map((p, i) => (
        <p key={i} className="mt-0.5 flex items-center gap-1.5 text-ink-soft">
          <span className="size-2 rounded-full" style={{ background: p.color }} aria-hidden />
          {String(p.name)}: <span className="font-semibold text-ink tabular">{format(Number(p.value))}</span>
        </p>
      ))}
    </div>
  );
}
