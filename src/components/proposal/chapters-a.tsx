"use client";

import { ArrowRight, Brush, Building2, Check, Globe2, LayoutDashboard, ShoppingBag, UserRound, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/art/artwork";
import { MediaImage, Wordmark } from "@/components/brand/media";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/config/demo";
import { defaultDesign } from "@/lib/demo/art";
import { cn } from "@/lib/utils";
import { Chapter, Note } from "./section";

export function Cover() {
  const art = { ...defaultDesign(), composition: "radial" as const, palette: "clay-garden" as const, count: 19, frame: "white" as const, seed: 9, size: "L" as const };
  return (
    <section id="portada" aria-label="Portada" className="relative overflow-hidden bg-ivory">
      <div className="mx-auto grid min-h-[calc(100dvh-2.5rem)] w-full max-w-[1320px] items-center gap-10 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:px-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
          <p className="eyebrow">Propuesta de transformación digital · 2026</p>
          <h1 className="mt-6 font-display text-[3.4rem] leading-[0.92] md:text-[6.2rem]">
            Digital Commerce
            <br />
            <em>&amp; Studio OS</em>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-soft">Una infraestructura digital propia para Iturbide Herrera Studio: vender directo, internacionalizar la marca, administrar la producción artesanal y construir un canal mayorista.</p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Wordmark className="text-xl" />
            <span className="h-8 w-px bg-line-strong" />
            <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">{BRAND.presence.es}</span>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/presentation">Iniciar presentación</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/shop">Ver la demo</Link>
            </Button>
          </div>
        </motion.div>
        <motion.figure initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4, delay: 0.2 }} className="mx-auto w-full max-w-[460px]">
          <div className="bg-paper p-8 shadow-[0_40px_80px_-40px_rgba(41,40,36,0.35)]">
            <Artwork design={art} title="Representación conceptual generada por el Bespoke Designer" />
          </div>
          <figcaption className="mt-4 text-center text-[0.62rem] uppercase tracking-[0.18em] text-ink-soft">Representación conceptual generada en el navegador · no es una obra del estudio</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

export function Analysis() {
  const seen = [
    ["Catálogo con identidad", "Arte geométrico tridimensional en papel, acuarela, piezas infantiles y arte inspirado en la fe."],
    ["Piezas con significado", "Personalización como propuesta de valor: nombres, fechas, palabras y paletas."],
    ["Presencia binacional", "Comunicación de presencia en Texas y México."],
    ["Canales existentes", "Instagram como vitrina y Etsy como canal de venta, con precios publicados de aproximadamente $70 a $120 USD."],
    ["Primer punto físico", "Presencia comercial anunciada en Casa Amariz."],
  ];
  const friction = [
    "La venta y la relación con el cliente viven en plataformas de terceros (comisiones, reglas y datos ajenos).",
    "Los encargos personalizados se coordinan por mensajes: cotizar, aprobar y dar seguimiento consume tiempo de la artista.",
    "No hay una vista única de pedidos, producción, materiales y márgenes por obra.",
    "El crecimiento mayorista (boutiques, galerías, interioristas) requiere condiciones, catálogo y reportes formales.",
    "Vender en USD y MXN implica precios, envíos y cobros distintos por país.",
  ];
  return (
    <Chapter id="analisis" n={1} kicker="Análisis del negocio actual" title="Una marca con alma artesanal y una operación que ya pide estructura." intro="Lectura externa, basada en la información pública de la marca. Las fricciones son hipótesis que validaremos juntos en un diagnóstico.">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Lo que observamos</p>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {seen.map(([t, d]) => (
              <li key={t} className="py-4">
                <p className="font-display text-2xl">{t}</p>
                <p className="mt-1 text-sm text-ink-soft">{d}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Fricciones probables · por validar</p>
          <ol className="mt-4 space-y-5">
            {friction.map((f, i) => (
              <li key={f} className="flex gap-4">
                <span className="font-display text-2xl text-clay tabular">{i + 1}</span>
                <p className="pt-1 leading-relaxed">{f}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3 text-xs">
            <a href={BRAND.instagram} target="_blank" rel="noreferrer" className="border border-line-strong px-3 py-1.5 hover:border-charcoal">
              Instagram ↗
            </a>
            <a href={BRAND.etsy} target="_blank" rel="noreferrer" className="border border-line-strong px-3 py-1.5 hover:border-charcoal">
              Etsy ↗
            </a>
          </div>
        </div>
      </div>
    </Chapter>
  );
}

export function Opportunities() {
  const ops = [
    { k: "01", t: "Venta directa", d: "Una tienda propia, bilingüe, donde la marca controla precio, experiencia, datos y relación con el cliente." },
    { k: "02", t: "Personalización como producto", d: "Convertir el encargo personalizado en una experiencia guiada, cotizada al instante y aprobada en línea." },
    { k: "03", t: "Ticket más alto", d: "Tamaños mayores, marcos, caligrafía y series permiten crecer el ticket sin perder el carácter artesanal." },
    { k: "04", t: "Internacionalización", d: "Precios en USD y MXN, envíos por país y contenidos en inglés y español para Texas, México y más allá." },
    { k: "05", t: "Canal mayorista", d: "Boutiques, galerías, interioristas y hotelería con condiciones claras, consignación y reportes." },
    { k: "06", t: "Operación medible", d: "Saber qué colección, canal y país deja más margen, y cuántas horas de taller hay comprometidas." },
  ];
  return (
    <Chapter id="oportunidades" n={2} kicker="Oportunidades comerciales" title="Seis palancas para crecer sin diluir la marca." tone="paper">
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {ops.map((o) => (
          <div key={o.k} className="bg-paper p-7">
            <p className="font-display text-xl text-petrol">{o.k}</p>
            <p className="mt-6 font-display text-3xl leading-tight">{o.t}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{o.d}</p>
          </div>
        ))}
      </div>
    </Chapter>
  );
}

export function BeforeAfter() {
  const rows = [
    ["Venta", "Marketplace y mensajes directos", "Tienda propia bilingüe + Etsy e Instagram como canales conectados"],
    ["Encargos", "Cotización manual por conversación", "Bespoke Designer con precio inmediato, anticipo y prueba de diseño"],
    ["Aprobación", "Fotos y confirmaciones dispersas", "Aprobación de diseño y solicitudes de cambio en el portal de clientes"],
    ["Producción", "Seguimiento mental o en notas", "Tablero Kanban con fichas, responsables, fechas y materiales"],
    ["Inventario", "Conteo informal de papel y marcos", "Reservas automáticas por obra, faltantes y puntos de reorden"],
    ["Finanzas", "Ingresos sin margen por obra", "Contribución marginal vs. utilidad neta por canal, país y colección"],
    ["Mayoreo", "Acuerdos caso por caso", "IH Studio Trade Program: precios, mínimos, cotizaciones y consignación"],
    ["Cliente", "Pregunta por su pedido", "Ve su etapa, paga saldos, descarga comprobantes y recibe su guía"],
  ];
  const [view, setView] = useState<"both" | "before" | "after">("both");
  return (
    <Chapter id="antes-despues" n={3} kicker="Comparativa" title="Antes y después." intro="El mismo talento, con una infraestructura que trabaja a su favor.">
      <div role="radiogroup" aria-label="Vista" className="mb-6 inline-flex border border-line-strong">
        {(
          [
            ["both", "Comparar"],
            ["before", "Hoy"],
            ["after", "Con Studio OS"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" role="radio" aria-checked={view === k} onClick={() => setView(k)} className={cn("cursor-pointer px-4 py-2 text-xs uppercase tracking-[0.14em]", view === k ? "bg-charcoal text-ivory" : "text-ink-soft")}>
            {l}
          </button>
        ))}
      </div>
      <div className="border-t border-charcoal">
        {rows.map(([area, before, after]) => (
          <div key={area} className={cn("grid gap-3 border-b border-line py-5", view === "both" ? "md:grid-cols-[160px_1fr_1fr]" : "md:grid-cols-[160px_1fr]")}>
            <p className="eyebrow pt-1">{area}</p>
            {view !== "after" ? (
              <p className="flex gap-3 text-ink-soft">
                <X className="mt-1 size-4 shrink-0 text-clay" aria-hidden /> {before}
              </p>
            ) : null}
            {view !== "before" ? (
              <p className="flex gap-3">
                <Check className="mt-1 size-4 shrink-0 text-petrol" aria-hidden /> {after}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </Chapter>
  );
}

const NODES = [
  { id: "shop", label: "Shop", icon: ShoppingBag, x: 18, y: 22, href: "/shop", d: "Tienda bilingüe con catálogo, colecciones, variantes, envíos por país, USD/MXN, códigos y tarjetas de regalo." },
  { id: "designer", label: "Bespoke Designer", icon: Brush, x: 50, y: 10, href: "/designer", d: "Configurador SVG: composición, motivos, paleta, tamaño, marco y dedicatoria. Precio inmediato y ficha de producción." },
  { id: "portal", label: "Client Portal", icon: UserRound, x: 82, y: 22, href: "/account", d: "Seguimiento por etapa, aprobación de diseño, pagos pendientes, comprobantes, mensajes y confirmación de entrega." },
  { id: "studio", label: "Studio Back Office", icon: LayoutDashboard, x: 50, y: 52, href: "/studio", d: "Pedidos de todos los canales, producción Kanban, inventario, catálogo, CRM, finanzas y logística." },
  { id: "trade", label: "Trade Portal", icon: Building2, x: 18, y: 80, href: "/trade", d: "Catálogo mayorista, mínimos, volumen, cotizaciones, consignación, liquidaciones y reportes por distribuidor." },
  { id: "channels", label: "Etsy · Instagram", icon: Globe2, x: 82, y: 80, href: "/studio/orders", d: "Canales existentes conectados a la misma bandeja de pedidos (integraciones simuladas en la demo)." },
];
const EDGES = [
  ["shop", "studio"],
  ["designer", "studio"],
  ["portal", "studio"],
  ["trade", "studio"],
  ["channels", "studio"],
  ["designer", "shop"],
  ["shop", "portal"],
];

export function Ecosystem() {
  const [active, setActive] = useState("studio");
  const node = NODES.find((n) => n.id === active)!;
  const pos = (id: string) => NODES.find((n) => n.id === id)!;
  return (
    <Chapter id="ecosistema" n={4} kicker="Ecosistema tecnológico" title="Seis experiencias, un solo estado compartido." intro="Cuando una clienta compra una obra personalizada se crea el pedido, se registra el pago, se genera la ficha de producción, se reservan materiales y se actualizan finanzas y portal. Selecciona cada pieza del ecosistema." tone="navy">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div className="relative aspect-[4/3] w-full">
          <svg viewBox="0 0 100 92" className="absolute inset-0 h-full w-full" aria-hidden>
            {EDGES.map(([a, b]) => {
              const A = pos(a!);
              const B = pos(b!);
              const on = active === a || active === b;
              return <line key={`${a}-${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={on ? "#D2A38A" : "rgba(247,245,240,.22)"} strokeWidth={on ? 0.45 : 0.25} strokeDasharray={on ? "0" : "1 1"} />;
            })}
          </svg>
          {NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActive(n.id)}
              onMouseEnter={() => setActive(n.id)}
              aria-pressed={active === n.id}
              className={cn("absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-2 text-center transition", active === n.id ? "scale-105" : "opacity-80 hover:opacity-100")}
              style={{ left: `${n.x}%`, top: `${(n.y / 92) * 100}%` }}
            >
              <span className={cn("flex size-14 items-center justify-center rounded-full border transition md:size-16", active === n.id ? "border-clay bg-clay text-navy" : "border-ivory/30 bg-navy text-ivory")}>
                <n.icon className="size-5" strokeWidth={1.4} />
              </span>
              <span className="whitespace-nowrap bg-navy px-1.5 text-[0.7rem] uppercase tracking-[0.14em]">{n.label}</span>
            </button>
          ))}
        </div>
        <div className="border-t border-ivory/20 pt-6" aria-live="polite">
          <p className="font-display text-4xl">{node.label}</p>
          <p className="mt-4 leading-relaxed text-ivory/75">{node.d}</p>
          <Button asChild variant="light" className="mt-8">
            <Link href={node.href}>
              Abrir {node.label} <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </Chapter>
  );
}

export function DirectSales() {
  const steps = [
    ["Descubrir", "Contenido editorial, colecciones y Journal en inglés y español; Instagram dirige a la tienda propia."],
    ["Elegir", "Filtros por colección, disponibilidad, tamaño y precio. Piezas listas para enviar y bajo pedido."],
    ["Personalizar", "Bespoke Designer con vista en muro, precio inmediato y diseños guardados."],
    ["Pagar", "Checkout en USD o MXN, anticipo para encargos, códigos promocionales y tarjetas de regalo."],
    ["Acompañar", "Portal de clientes con etapas, prueba de diseño, mensajes y rastreo."],
    ["Volver", "Tarjetas de regalo, nuevas colecciones y CRM para fechas significativas."],
  ];
  return (
    <Chapter id="venta-directa" n={5} kicker="Estrategia de venta directa" title="Del descubrimiento a la recompra, en un canal propio." intro="Etsy e Instagram siguen siendo valiosos para descubrimiento. La tienda propia se vuelve el lugar donde ocurre la relación, el encargo y la recompra.">
      <ol className="grid gap-px border border-line bg-line md:grid-cols-3">
        {steps.map(([t, d], i) => (
          <li key={t} className="bg-ivory p-6">
            <p className="text-xs tabular text-ink-soft">{String(i + 1).padStart(2, "0")}</p>
            <p className="mt-4 font-display text-3xl">{t}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[
          ["Hoy · referencia Etsy", "$70–120 USD", "Rango aproximado publicado"],
          ["Bespoke · hipotético", "$95–450 USD", "Según tamaño, elementos y acabados"],
          ["Series y proyectos", "Por cotización", "Interioristas y hotelería"],
        ].map(([k, v, h]) => (
          <div key={k} className="border-t border-charcoal pt-4">
            <p className="eyebrow">{k}</p>
            <p className="mt-2 font-display text-4xl">{v}</p>
            <p className="text-xs text-ink-soft">{h}</p>
          </div>
        ))}
      </div>
    </Chapter>
  );
}

export function International() {
  const markets = [
    { m: "México", d: "Precios en MXN, envíos nacionales, transferencia y tarjeta. Presencia física anunciada (Casa Amariz).", s: "Base" },
    { m: "Texas · EE. UU.", d: "Precios en USD, envíos transfronterizos, contenido en inglés y regalos con significado.", s: "Base" },
    { m: "Resto de EE. UU. y Canadá", d: "Envío prioritario, colecciones Faith y Wildlings como entrada.", s: "Fase 2" },
    { m: "España y Europa", d: "Narrativa de arte artesanal mexicano, piezas de formato mediano y envío asegurado.", s: "Fase 3" },
  ];
  return (
    <Chapter id="internacional" n={6} kicker="Estrategia de internacionalización" title="Una marca binacional por naturaleza." intro="La demo ya opera en inglés y español, con selector de país y moneda, tarifas de envío por zona y tipo de cambio congelado por pedido." tone="sand">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {markets.map((x) => (
          <div key={x.m} className="border-t border-charcoal pt-5">
            <p className="text-[0.65rem] uppercase tracking-[0.16em] text-petrol">{x.s}</p>
            <p className="mt-2 font-display text-3xl">{x.m}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{x.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 grid gap-4 text-sm md:grid-cols-4">
        {["Bilingüe EN / ES", "USD y MXN", "Envíos por zona", "Aranceles: por integrar"].map((x) => (
          <p key={x} className="flex items-center gap-2">
            <Check className="size-4 text-petrol" /> {x}
          </p>
        ))}
      </div>
      <Note>Tarifas, aranceles y tiempos de envío son simulados. Su configuración real depende de la paquetería y del régimen fiscal que defina el estudio.</Note>
    </Chapter>
  );
}

export function TradeProgram() {
  return (
    <Chapter id="distribuidores" n={7} kicker="Programa de distribuidores" title="IH Studio Trade Program." intro="Un canal mayorista formal para boutiques, galerías, interioristas y concept stores, operado desde un portal propio.">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {[
            ["Solicitud de alta", "Formulario público que crea el prospecto en el CRM y la solicitud en el Back Office."],
            ["Catálogo y precios especiales", "Descuento por socio y escalas por volumen (ejemplo: 12 y 24 piezas)."],
            ["Pedidos mínimos", "Validación automática de piezas y monto mínimo."],
            ["Cotizaciones y proyectos", "Series a la medida que se convierten en pedido con un clic."],
            ["Consignación", "Piezas en piso, ventas reportadas, liquidaciones y comisiones."],
            ["Reportes por distribuidor", "Compras, margen del socio, consignación y facturas abiertas."],
          ].map(([t, d]) => (
            <li key={t} className="grid gap-1 py-4 md:grid-cols-[220px_1fr]">
              <p className="font-display text-xl">{t}</p>
              <p className="text-sm text-ink-soft">{d}</p>
            </li>
          ))}
        </ul>
        <div>
          <MediaImage mediaKey="trade-01" tone="olive" motif="abstract" className="aspect-[3/2]" />
          <p className="mt-4 text-sm text-ink-soft">
            Casa Amariz se menciona únicamente como presencia comercial anunciada por la marca. Esta propuesta no asume ni muestra sus condiciones comerciales ni utiliza su identidad visual. Los socios del portal de demostración son ficticios.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/trade">
              Abrir Trade Portal <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </Chapter>
  );
}
