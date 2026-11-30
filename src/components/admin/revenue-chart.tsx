"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { compactMoney, money } from "@/lib/utils";

export function RevenueChart({ data, height = 240 }: { data: { label: string; ingresos: number }[]; height?: number }) {
  return (
    <div style={{ height }} role="img" aria-label={`Ingresos por mes: ${data.map((d) => `${d.label} ${money(d.ingresos)}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="var(--kanu-line)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--kanu-ink-soft)" }} />
          <YAxis tickLine={false} axisLine={false} width={52} tick={{ fontSize: 11, fill: "var(--kanu-ink-soft)" }} tickFormatter={(v: number) => compactMoney(v)} />
          <Tooltip cursor={{ fill: "var(--kanu-forest)", fillOpacity: 0.06 }} content={(p) => <ChartTooltip {...p} format={money} />} />
          <Bar dataKey="ingresos" name="Ingresos cobrados" fill="var(--kanu-forest)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
