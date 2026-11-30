import { commercial } from "@/config/commercial";
import { money } from "@/lib/utils";
import { Section } from "./section";

export function InvestmentSection() {
  const inv = commercial.investment;
  return (
    <Section
      id="inversion"
      index="07"
      eyebrow="Inversión"
      title={<>Una alianza tecnológica, no una compra única.</>}
      lead={<p>Cifras provisionales, sujetas al diagnóstico y al contrato.</p>}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl bg-forest p-8 text-cream md:p-10 lg:col-span-7">
          <div className="absolute -bottom-24 -right-16 size-72 rounded-full border-[36px] border-cream/[0.06]" aria-hidden />
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-cream/70">Cuota mensual</p>
          <p className="mt-3 font-display text-[3.4rem] leading-none tabular md:text-[4.6rem]">{money(inv.monthlyFee)}</p>
          <p className="mt-2 text-cream/80">
            {inv.currency} al mes {inv.taxNote}
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-cream/15 pt-6">
            <div>
              <dt className="text-xs text-cream/70">Proyecto inicial</dt>
              <dd className="mt-1 font-display text-2xl">{inv.months} meses</dd>
            </div>
            <div>
              <dt className="text-xs text-cream/70">Inversión total</dt>
              <dd className="mt-1 font-display text-2xl tabular">
                {money(inv.total)} <span className="text-sm font-sans text-cream/70">{inv.taxNote}</span>
              </dd>
            </div>
          </dl>
        </div>
        <div className="grid gap-6 lg:col-span-5">
          <div className="rounded-2xl border border-line bg-paper p-7">
            <h3 className="font-semibold">Incluye</h3>
            <ul className="mt-4 space-y-2.5">
              {inv.includes.map((x) => (
                <li key={x} className="flex gap-2.5 text-sm leading-snug text-ink-soft">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rounded-2xl bg-sand-soft p-7 lg:col-span-7">
          <h3 className="font-semibold">Cubiertos directamente por Kanu</h3>
          <p className="mt-1 text-sm text-ink-soft">Se contratan a nombre de Kanu, sin márgenes de intermediación.</p>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {inv.clientCovers.map((x) => (
              <li key={x} className="flex gap-2.5 text-sm leading-snug">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-clay" aria-hidden />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-dashed border-forest/30 p-7 lg:col-span-5">
          <h3 className="font-semibold">Por acordar en contrato</h3>
          <ul className="mt-4 space-y-2.5">
            {inv.toAgree.map((x) => (
              <li key={x} className="text-sm leading-snug text-ink-soft">
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
