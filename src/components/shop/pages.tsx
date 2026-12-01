"use client";

import { ArrowRight, Check, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { MediaImage } from "@/components/brand/media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { EmptyState, Progress } from "@/components/ui/misc";
import { JOURNAL, STOCKISTS } from "@/config/content";
import { BRAND } from "@/config/demo";
import { defaultDesign } from "@/lib/demo/art";
import { COUNTRIES } from "@/lib/demo/commerce";
import { addCustomer, applyToTrade } from "@/lib/demo/engine";
import { orderProgress, orderStage, STAGE_LABEL } from "@/lib/demo/selectors";
import { useDemo, useDemoAction, useLang } from "@/lib/demo/store";
import type { Distributor } from "@/lib/demo/types";
import { formatDate } from "@/lib/utils";
import { GiftCardBlock } from "./gift-card";
import { PageLoading, usePrice } from "./store-shell";

function PageHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <header className="mx-auto w-full max-w-[1440px] px-4 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 max-w-4xl font-display text-5xl leading-[0.98] md:text-7xl">{title}</h1>
      {intro ? <p className="mt-6 max-w-2xl leading-relaxed text-ink-soft">{intro}</p> : null}
    </header>
  );
}

export function CollectionsPage() {
  const state = useDemo();
  const { tr, l, lang } = useLang();
  if (!state) return <PageLoading />;
  return (
    <>
      <PageHead eyebrow={tr("Collections", "Colecciones")} title={tr("Five ways into the studio", "Cinco caminos al estudio")} />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 md:px-8">
        {state.collections
          .filter((c) => c.active)
          .sort((a, b) => a.order - b.order)
          .map((c, i) => {
            const items = state.products.filter((p) => p.collectionId === c.id && p.published);
            const lead = items[0];
            return (
              <section key={c.id} className="grid gap-8 border-t border-line py-12 md:grid-cols-[1fr_1.2fr] md:items-center">
                <div className={i % 2 ? "md:order-2" : ""}>
                  <p className="text-xs tabular text-ink-soft">0{i + 1}</p>
                  <h2 className="mt-2 font-display text-4xl md:text-5xl">{l(c.name)}</h2>
                  <p className="mt-4 max-w-md leading-relaxed text-ink-soft">{l(c.description)}</p>
                  <p className="mt-4 text-xs text-ink-soft">
                    {items.length} {tr("pieces", "piezas")}
                  </p>
                  <Button asChild variant="outline" className="mt-6">
                    <Link href={c.id === "bespoke" ? "/shop/bespoke" : `/shop/catalog?collection=${c.id}`}>
                      {tr("Explore", "Explorar")} <ArrowRight />
                    </Link>
                  </Button>
                </div>
                <MediaImage mediaKey={lead?.media[0] ?? "hero-studio"} lang={lang} tone={c.tone} motif={lead?.motif} className="aspect-[3/2]" />
              </section>
            );
          })}
        <div className="mt-12">
          <GiftCardBlock />
        </div>
      </div>
    </>
  );
}

const STEPS = [
  { en: "Design", es: "Diseña", den: "Compose geometry, palette, size, frame and words in the Bespoke Designer.", des: "Compón geometría, paleta, tamaño, marco y palabras en el Bespoke Designer." },
  { en: "Deposit", es: "Anticipo", den: "Reserve your place in the studio calendar with a 50% deposit (simulated).", des: "Reserva tu lugar en el calendario del estudio con un anticipo de 50% (simulado)." },
  { en: "Proof & approval", es: "Prueba y aprobación", den: "The artist sends a design proof to your client portal. Approve it or request changes.", des: "La artista envía una prueba de diseño a tu portal. Apruébala o solicita cambios." },
  { en: "Made by hand", es: "Hecha a mano", den: "Cut, folded, painted and framed. Follow every stage and receive your tracking number.", des: "Cortada, plegada, pintada y enmarcada. Sigue cada etapa y recibe tu número de rastreo." },
];

export function BespokePage() {
  const { tr } = useLang();
  const samples = [
    { ...defaultDesign(), composition: "radial" as const, palette: "wildlings" as const, count: 13, personalName: "Lucía", size: "S" as const, frame: "white" as const, seed: 4 },
    { ...defaultDesign(), composition: "grid" as const, motif: "books" as const, palette: "olive-grove" as const, count: 9, frame: "walnut" as const, seed: 8, watercolorWash: false },
    { ...defaultDesign(), composition: "constellation" as const, motif: "abstract" as const, palette: "clay-garden" as const, count: 16, dedication: "Casa · 2026", frame: "black" as const, seed: 12 },
  ];
  return (
    <>
      <PageHead eyebrow="Bespoke Art" title={tr("Commission a piece that could only be yours", "Encarga una pieza que solo puede ser tuya")} intro={tr("Births, weddings, first homes, faith milestones, a library of shared books. Bespoke commissions begin in the Designer and end on your wall.", "Nacimientos, bodas, primeros hogares, momentos de fe, una biblioteca compartida. Los encargos comienzan en el Designer y terminan en tu muro.")} />
      <section className="mx-auto grid w-full max-w-[1440px] gap-6 px-4 py-16 md:grid-cols-3 md:px-8">
        {samples.map((d, i) => (
          <figure key={i} className="bg-paper p-8">
            <Artwork design={d} />
            <figcaption className="mt-3 text-center text-[0.62rem] uppercase tracking-[0.16em] text-ink-soft">{tr("Conceptual render · example", "Representación conceptual · ejemplo")}</figcaption>
          </figure>
        ))}
      </section>
      <section className="mx-auto w-full max-w-[1440px] px-4 md:px-8">
        <ol className="grid gap-px border border-line bg-line md:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.en} className="bg-ivory p-6">
              <p className="font-display text-4xl text-petrol">{i + 1}</p>
              <p className="mt-4 font-display text-2xl">{tr(s.en, s.es)}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{tr(s.den, s.des)}</p>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-6 py-16">
          <p className="max-w-xl text-sm text-ink-soft">{tr("Bespoke prices in this demo are hypothetical and calculated from size, elements, finishes and lettering. Final quotes are confirmed by the artist.", "Los precios de obra personalizada en esta demo son hipotéticos y se calculan por tamaño, elementos, acabados y caligrafía. La cotización final la confirma la artista.")}</p>
          <Button asChild size="lg">
            <Link href="/designer">
              {tr("Open the Bespoke Designer", "Abrir el Bespoke Designer")} <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

export function StoryPage() {
  const { tr, lang } = useLang();
  return (
    <>
      <PageHead eyebrow={tr("Our Story", "Nuestra historia")} title={tr("Paper, patience and meaning.", "Papel, paciencia y significado.")} />
      <section className="mx-auto grid w-full max-w-[1440px] gap-12 px-4 py-16 md:grid-cols-2 md:px-8">
        <MediaImage mediaKey="story-artist" lang={lang} tone="sand" motif="circles" className="aspect-[4/5]" />
        <div className="space-y-6 self-center text-[1.05rem] leading-relaxed text-ink-soft">
          <Badge tone="clay">{tr("Placeholder copy · to be written with the artist", "Texto provisional · por redactar con la artista")}</Badge>
          <p className="font-display text-3xl leading-snug text-charcoal">{tr("Iturbide Herrera Studio creates art pieces with emotional meaning, through paper, watercolour and dimensional art.", "Iturbide Herrera Studio crea piezas de arte con significado emocional mediante papel, acuarela y arte dimensional.")}</p>
          <p>{tr("The studio's work moves between three-dimensional geometric paper art, watercolour, children's pieces and faith-inspired art — and between homes in Texas and Mexico.", "El trabajo del estudio se mueve entre el arte geométrico tridimensional en papel, la acuarela, las piezas infantiles y el arte inspirado en la fe, y entre hogares de Texas y México.")}</p>
          <p>{tr("Many pieces are personalised: a name, a date, a verse, a palette chosen for a specific room. That is the heart of the bespoke programme.", "Muchas piezas son personalizadas: un nombre, una fecha, un versículo, una paleta elegida para un espacio. Ese es el corazón del programa bespoke.")}</p>
          <p className="text-sm">{tr("This section is intentionally generic: biography, process photographs and quotes must come from the studio.", "Esta sección es intencionalmente genérica: biografía, fotografías del proceso y citas deben provenir del estudio.")}</p>
        </div>
      </section>
      <section className="mx-auto grid w-full max-w-[1440px] gap-px border-y border-line bg-line md:grid-cols-3">
        {[
          [tr("Hand-cut", "Corte a mano"), tr("Every element is drawn and cut individually.", "Cada elemento se dibuja y corta individualmente.")],
          [tr("Archival", "De conservación"), tr("Acid-free papers and cotton watercolour paper.", "Papeles libres de ácido y papel de algodón.")],
          [tr("Approved together", "Aprobada en conjunto"), tr("Bespoke work starts only after you approve the proof.", "La obra personalizada inicia solo tras aprobar la prueba.")],
        ].map(([t, d]) => (
          <div key={t} className="bg-ivory p-8 md:p-12">
            <p className="font-display text-3xl">{t}</p>
            <p className="mt-3 text-sm text-ink-soft">{d}</p>
          </div>
        ))}
      </section>
    </>
  );
}

export function TradePage() {
  const state = useDemo();
  const run = useDemoAction();
  const { tr, lang } = useLang();
  const [form, setForm] = useState({ business: "", contact: "", email: "", kind: "boutique" as Distributor["kind"], city: "", country: "US", message: "" });
  const [sent, setSent] = useState(false);
  if (!state) return <PageLoading />;
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <>
      <PageHead eyebrow="IH Studio Trade Program" title={tr("For boutiques, galleries and interior designers", "Para boutiques, galerías e interioristas")} intro={tr("Wholesale pricing, volume tiers, custom projects and consignment — managed from a private trade portal.", "Precios mayoristas, compras por volumen, proyectos a la medida y consignación, gestionados desde un portal privado.")} />
      <section className="mx-auto grid w-full max-w-[1440px] gap-12 px-4 py-16 md:px-8 lg:grid-cols-[1fr_480px]">
        <div>
          <MediaImage mediaKey="trade-01" lang={lang} tone="olive" motif="abstract" className="aspect-[3/2]" />
          <dl className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2">
            {[
              [tr("Wholesale pricing", "Precio mayorista"), tr("Example: 40–45% off retail, plus volume tiers at 12 and 24 units.", "Ejemplo: 40–45% sobre precio público, más escalas por volumen en 12 y 24 piezas.")],
              [tr("Minimum order", "Pedido mínimo"), tr("Example: 6 pieces or $450 USD at wholesale.", "Ejemplo: 6 piezas o $450 USD a precio mayorista.")],
              [tr("Custom projects", "Proyectos a la medida"), tr("Quotes for hospitality, lobbies and residential projects.", "Cotizaciones para hotelería, lobbies y proyectos residenciales.")],
              [tr("Consignment", "Consignación"), tr("Selected partners can hold pieces on consignment with monthly settlements.", "Socios seleccionados pueden tener piezas en consignación con liquidaciones mensuales.")],
            ].map(([t, d]) => (
              <div key={t} className="bg-ivory p-6">
                <dt className="font-display text-2xl">{t}</dt>
                <dd className="mt-2 text-sm text-ink-soft">{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-ink-soft">{tr("All trade conditions shown are hypothetical examples to be defined by the studio.", "Todas las condiciones mostradas son ejemplos hipotéticos por definir con el estudio.")}</p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/trade">{tr("Partner login (demo) → Trade Portal", "Acceso socios (demo) → Trade Portal")}</Link>
          </Button>
        </div>
        <div className="border border-line bg-paper p-6 md:p-8">
          {sent ? (
            <div className="py-10 text-center">
              <Check className="mx-auto size-8 text-petrol" />
              <p className="mt-4 font-display text-3xl">{tr("Application received", "Solicitud recibida")}</p>
              <p className="mt-2 text-sm text-ink-soft">{tr("It now appears in the studio CRM and Trade module for review.", "Ya aparece en el CRM y en el módulo Trade del estudio para su revisión.")}</p>
              <div className="mt-6 flex justify-center gap-2">
                <Button asChild variant="outline">
                  <Link href="/studio/crm">{tr("See in Back Office", "Ver en Back Office")}</Link>
                </Button>
                <Button variant="ghost" onClick={() => { setSent(false); setForm({ business: "", contact: "", email: "", kind: "boutique", city: "", country: "US", message: "" }); }}>
                  {tr("New application", "Nueva solicitud")}
                </Button>
              </div>
            </div>
          ) : (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                const r = run((s) => applyToTrade(s, form), { notify: true });
                if (r.ok) setSent(true);
              }}
            >
              <p className="font-display text-3xl">{tr("Apply", "Solicitud de alta")}</p>
              <Field label={tr("Business name", "Nombre del negocio")} htmlFor="t-biz">
                <Input id="t-biz" required value={form.business} onChange={(e) => set("business", e.target.value)} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={tr("Contact name", "Contacto")} htmlFor="t-contact">
                  <Input id="t-contact" required value={form.contact} onChange={(e) => set("contact", e.target.value)} />
                </Field>
                <Field label={tr("Email", "Correo")} htmlFor="t-email">
                  <Input id="t-email" type="email" required value={form.email} placeholder="name@example.com" onChange={(e) => set("email", e.target.value)} />
                </Field>
                <Field label={tr("Type", "Tipo")} htmlFor="t-kind">
                  <NativeSelect id="t-kind" value={form.kind} onChange={(e) => set("kind", e.target.value)}>
                    <option value="boutique">Boutique</option>
                    <option value="gallery">{tr("Gallery", "Galería")}</option>
                    <option value="interior">{tr("Interior designer", "Interiorismo")}</option>
                    <option value="concept">Concept store</option>
                  </NativeSelect>
                </Field>
                <Field label={tr("Country", "País")} htmlFor="t-country">
                  <NativeSelect id="t-country" value={form.country} onChange={(e) => set("country", e.target.value)}>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name[lang]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
              <Field label={tr("City", "Ciudad")} htmlFor="t-city">
                <Input id="t-city" required value={form.city} onChange={(e) => set("city", e.target.value)} />
              </Field>
              <Field label={tr("Tell us about your space", "Cuéntanos sobre tu espacio")} htmlFor="t-msg">
                <Textarea id="t-msg" value={form.message} onChange={(e) => set("message", e.target.value)} />
              </Field>
              <p className="text-xs text-ink-soft">{tr("Use fictitious data only — this is a demo.", "Usa solo datos ficticios: es una demostración.")}</p>
              <Button type="submit" size="lg">
                {tr("Submit application", "Enviar solicitud")}
              </Button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

export function StockistsPage() {
  const state = useDemo();
  const { tr, l } = useLang();
  if (!state) return <PageLoading />;
  const partners = state.distributors.filter((d) => d.status === "active");
  return (
    <>
      <PageHead eyebrow={tr("Stockists", "Puntos de venta")} title={tr("Where to find the work", "Dónde encontrar la obra")} />
      <section className="mx-auto w-full max-w-[1100px] px-4 py-16 md:px-8">
        <h2 className="eyebrow">{tr("Announced presence", "Presencia anunciada")}</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {STOCKISTS.map((s) => (
            <li key={s.id} className="grid gap-2 py-6 md:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="font-display text-3xl">{s.name}</p>
                <Badge tone="sand" className="mt-2">
                  {l(s.kind)}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">{l(s.note)}</p>
            </li>
          ))}
        </ul>
        <h2 className="eyebrow mt-14">{tr("Online", "En línea")}</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          <li className="flex items-center justify-between py-5">
            <span className="font-display text-2xl">{tr("This website (proposed)", "Este sitio (propuesto)")}</span>
            <Link href="/shop/catalog" className="text-sm underline underline-offset-4">
              {tr("Shop", "Tienda")}
            </Link>
          </li>
          <li className="flex items-center justify-between py-5">
            <span className="font-display text-2xl">Etsy</span>
            <a href={BRAND.etsy} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">
              AndreaIturbideStudio ↗
            </a>
          </li>
          <li className="flex items-center justify-between py-5">
            <span className="font-display text-2xl">Instagram</span>
            <a href={BRAND.instagram} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">
              @iturbideherrera.studio ↗
            </a>
          </li>
        </ul>
        <h2 className="eyebrow mt-14">{tr("Trade partners · fictitious demo data", "Socios Trade · datos ficticios de demo")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {partners.map((d) => (
            <li key={d.id} className="border border-dashed border-line-strong p-5">
              <p className="font-display text-2xl">{d.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                <MapPin className="size-3.5" /> {d.city}, {d.country}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function JournalPage() {
  const { tr, l, lang } = useLang();
  return (
    <>
      <PageHead eyebrow="Journal" title={tr("Notes from the studio", "Notas del estudio")} />
      <div className="mx-auto w-full max-w-[1100px] px-4 py-16 md:px-8">
        {JOURNAL.map((j) => (
          <article key={j.id} id={j.id} className="scroll-mt-40 border-t border-line py-14">
            <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
              <MediaImage mediaKey={j.media} lang={lang} tone={j.tone} motif={j.motif} className="aspect-[3/2]" />
              <div>
                <p className="eyebrow">{l(j.kicker)}</p>
                <h2 className="mt-2 font-display text-4xl leading-tight">{l(j.title)}</h2>
                <p className="mt-3 italic text-ink-soft">{l(j.excerpt)}</p>
                <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
                  {j.body.map((p, i) => (
                    <p key={i}>{l(p)}</p>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
        <p className="text-xs text-ink-soft">{tr("Editorial placeholder content, to be replaced with the studio's own writing.", "Contenido editorial provisional, para sustituir con textos del estudio.")}</p>
      </div>
    </>
  );
}

export function ContactPage() {
  const run = useDemoAction();
  const { tr } = useLang();
  const [form, setForm] = useState({ name: "", email: "", topic: "bespoke", message: "" });
  const [sent, setSent] = useState(false);
  return (
    <>
      <PageHead eyebrow={tr("Contact", "Contacto")} title={tr("Write to the studio", "Escribe al estudio")} intro={tr("Commissions, trade enquiries, press. Messages in this demo create a lead in the studio CRM — nothing is emailed.", "Encargos, mayoreo, prensa. En esta demo los mensajes crean un prospecto en el CRM del estudio; no se envían correos.")} />
      <section className="mx-auto grid w-full max-w-[1100px] gap-12 px-4 py-16 md:grid-cols-[1fr_1.3fr] md:px-8">
        <div className="space-y-4 text-sm text-ink-soft">
          <p className="flex items-center gap-2">
            <Mail className="size-4" /> {BRAND.email} <span className="text-xs">({tr("placeholder", "provisional")})</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-4" /> Texas · México
          </p>
        </div>
        {sent ? (
          <div className="border border-line bg-paper p-8 text-center">
            <Check className="mx-auto size-8 text-petrol" />
            <p className="mt-4 font-display text-3xl">{tr("Message received", "Mensaje recibido")}</p>
            <p className="mt-2 text-sm text-ink-soft">{tr("A new lead was added to the studio CRM (simulated).", "Se creó un nuevo prospecto en el CRM del estudio (simulado).")}</p>
            <Button className="mt-6" variant="outline" onClick={() => { setSent(false); setForm({ name: "", email: "", topic: "bespoke", message: "" }); }}>
              {tr("Send another", "Enviar otro")}
            </Button>
          </div>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const r = run((s) => addCustomer(s, { name: form.name, email: form.email, type: form.topic === "trade" ? "boutique" : "prospect", city: "—", country: "—", source: "Formulario de contacto", stage: "lead", notes: `[${form.topic}] ${form.message}` }), { notify: true, success: tr("Message sent (simulated)", "Mensaje enviado (simulado)") });
              if (r.ok) setSent(true);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={tr("Name", "Nombre")} htmlFor="ct-name">
                <Input id="ct-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label={tr("Email", "Correo")} htmlFor="ct-email">
                <Input id="ct-email" type="email" required value={form.email} placeholder="name@example.com" onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
            </div>
            <Field label={tr("Topic", "Tema")} htmlFor="ct-topic">
              <NativeSelect id="ct-topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                <option value="bespoke">{tr("Bespoke commission / consultation", "Encargo personalizado / asesoría")}</option>
                <option value="order">{tr("An existing order", "Un pedido existente")}</option>
                <option value="trade">{tr("Trade & wholesale", "Mayoreo")}</option>
                <option value="press">{tr("Press & collaborations", "Prensa y colaboraciones")}</option>
              </NativeSelect>
            </Field>
            <Field label={tr("Message", "Mensaje")} htmlFor="ct-msg">
              <Textarea id="ct-msg" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </Field>
            <Button type="submit" size="lg">
              {tr("Send", "Enviar")}
            </Button>
          </form>
        )}
      </section>
    </>
  );
}

export function MyOrdersPage() {
  const state = useDemo();
  const { tr, l, lang } = useLang();
  const price = usePrice();
  if (!state) return <PageLoading />;
  const orders = state.orders.filter((o) => o.customerId === state.demoCustomerId);
  return (
    <>
      <PageHead eyebrow={tr("My Orders", "Mis pedidos")} title={tr("Your orders", "Tus pedidos")} intro={tr("Signed in as the demo client. Full tracking, approvals and messages live in the client portal.", "Sesión iniciada como cliente de demo. El seguimiento, aprobaciones y mensajes están en el portal de clientes.")} />
      <section className="mx-auto w-full max-w-[1100px] px-4 py-14 md:px-8">
        {orders.length === 0 ? (
          <EmptyState title={tr("No orders yet.", "Aún no hay pedidos.")} />
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {orders.map((o) => {
              const stage = orderStage(state, o);
              return (
                <li key={o.id} className="grid gap-4 py-6 md:grid-cols-[1fr_1fr_auto] md:items-center">
                  <div>
                    <p className="font-display text-2xl">{o.number}</p>
                    <p className="text-xs text-ink-soft">
                      {formatDate(o.createdAt, lang)} · {o.lines.map((ln) => l(ln.title)).join(", ")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm">{l(STAGE_LABEL[stage])}</p>
                    <Progress value={orderProgress(state, o) * 100} className="mt-2" label={tr("Progress", "Avance")} />
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm tabular">{price(o.totalUSD + o.giftCardUSD)}</span>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/account?order=${o.id}`}>{tr("Track", "Seguimiento")}</Link>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
