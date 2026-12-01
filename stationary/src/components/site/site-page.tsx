"use client";

import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Instagram, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Wordmark } from "@/components/brand/logo";
import { Photo } from "@/components/brand/photo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/misc";
import { PORTFOLIO } from "@/config/media";
import { BRAND, CATEGORIES, FAQ } from "@/config/studio";
import { addDays, fmt, toISODate } from "@/lib/dates";
import { dayAvailability, upsertLead } from "@/lib/demo/engine";
import { useAction, useDemo } from "@/lib/demo/store";
import { cn, money } from "@/lib/utils";

const NAV = [
  ["portafolio", "Portafolio"],
  ["servicios", "Servicios"],
  ["paquetes", "Paquetes"],
  ["disponibilidad", "Disponibilidad"],
  ["preguntas", "Preguntas"],
  ["contacto", "Contacto"],
] as const;

const SERVICE_IMG: Record<string, string> = { "sv-retrato": "ret-2", "sv-pareja": "par-1", "sv-familia": "fam-1", "sv-maternidad": "mat-2", "sv-marca": "mar-1", "sv-boda": "bod-1" };

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={cn("sticky top-11 z-30 transition-colors duration-300", scrolled ? "border-b border-line bg-ivory/92 backdrop-blur" : "bg-ivory")}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 md:px-10">
        <a href="#inicio" aria-label="Stationary, inicio">
          <Wordmark sub={false} className="text-[1.1rem]" />
        </a>
        <nav aria-label="Secciones del sitio" className="ml-auto hidden items-center gap-6 lg:flex">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="text-[0.78rem] font-medium tracking-[0.04em] text-ink-soft transition hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          <Button variant="link" size="sm" asChild className="hidden sm:inline-flex">
            <Link href="/portal">Acceso de clientes</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/portal#reservar">Reservar</Link>
          </Button>
          <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu />
          </Button>
        </div>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex flex-col bg-ivory p-6" role="dialog" aria-label="Menú">
            <div className="flex items-center justify-between">
              <Wordmark sub={false} className="text-[1.1rem]" />
              <Button variant="ghost" size="icon-sm" aria-label="Cerrar menú" onClick={() => setOpen(false)}>
                <X />
              </Button>
            </div>
            <nav className="mt-12 flex flex-col gap-4">
              {NAV.map(([id, label]) => (
                <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="font-display text-4xl">
                  {label}
                </a>
              ))}
              <Link href="/portal" className="mt-6 font-display text-4xl text-olive">
                Acceso de clientes
              </Link>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  return (
    <section id="inicio" className="scroll-mt-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Photo id="hero" ratio={false} className="h-[62svh] min-h-[380px] w-full md:h-[78svh]" priority sizes="100vw">
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-ivory md:p-12">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.28em] text-ivory/80">Estudio fotográfico · {BRAND.city}</p>
            <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[0.98] md:text-8xl">
              Imágenes con <em className="italic">pausa</em>, luz y oficio.
            </h1>
          </div>
        </Photo>
        <p className="mt-3 text-[0.68rem] text-ink-soft">Texto y fotografías provisionales, pendientes de validación con Stationary.</p>
      </div>
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
        <p className="eyebrow md:col-span-3">El estudio</p>
        <p className="font-display text-[2rem] leading-[1.15] md:col-span-8 md:text-[2.9rem]">
          Creemos en la fotografía que no tiene prisa. Cada sesión se prepara con calma, se dirige con cuidado y se entrega como un objeto que vale la pena conservar.
        </p>
      </div>
    </section>
  );
}

function Portfolio() {
  const [cat, setCat] = useState<string>("todas");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const items = useMemo(() => (cat === "todas" ? PORTFOLIO : PORTFOLIO.filter((p) => p.category === cat)), [cat]);
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, items.length]);
  const current = lightbox !== null ? items[lightbox] : null;
  return (
    <section id="portafolio" className="scroll-mt-28 bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Portafolio</p>
            <h2 className="mt-4 font-display text-5xl md:text-7xl">Trabajo reciente</h2>
          </div>
          <div role="tablist" aria-label="Categorías" className="flex flex-wrap gap-x-5 gap-y-2">
            {[{ id: "todas", name: "Todas" }, ...CATEGORIES].map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={cat === c.id}
                onClick={() => setCat(c.id)}
                className={cn("cursor-pointer border-b pb-1 text-[0.8rem] transition", cat === c.id ? "border-ink text-ink" : "border-transparent text-ink-soft hover:text-ink")}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
        {cat !== "todas" ? <p className="mt-6 max-w-lg text-sm text-ink-soft">{CATEGORIES.find((c) => c.id === cat)?.blurb}</p> : null}
        <motion.div layout className="mt-12 columns-2 gap-3 md:columns-3 md:gap-4">
          <AnimatePresence mode="popLayout">
            {items.map((m, i) => (
              <motion.button
                layout
                key={m.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                type="button"
                onClick={() => setLightbox(i)}
                className="group mb-3 block w-full cursor-zoom-in break-inside-avoid md:mb-4"
                aria-label={`Ver ${m.alt} en pantalla completa`}
              >
                <Photo id={m.id} className="transition duration-500 group-hover:opacity-90" />
                <span className="mt-2 flex justify-between text-[0.7rem] text-ink-soft">
                  <span>{m.alt}</span>
                  <span>{CATEGORIES.find((c) => c.id === m.category)?.name}</span>
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
        <p className="mt-6 text-xs text-ink-soft">Categorías ficticias y configurables en <code>src/config/studio.ts</code>; fotografías en <code>src/config/media.ts</code>.</p>
      </div>
      <AnimatePresence>
        {current ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/96 p-4" role="dialog" aria-label={current.alt} onClick={() => setLightbox(null)}>
            <div className="relative h-[82vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <Photo id={current.id} ratio={false} className="h-full w-full bg-transparent" sizes="100vw" />
            </div>
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs text-ivory/70">{current.alt} · {lightbox! + 1} / {items.length}</p>
            <button type="button" aria-label="Cerrar" className="absolute right-4 top-4 cursor-pointer p-2 text-ivory" onClick={() => setLightbox(null)}><X /></button>
            <button type="button" aria-label="Anterior" className="absolute left-3 top-1/2 cursor-pointer p-2 text-ivory" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox! - 1 + items.length) % items.length); }}><ChevronLeft className="size-7" /></button>
            <button type="button" aria-label="Siguiente" className="absolute right-3 top-1/2 cursor-pointer p-2 text-ivory" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox! + 1) % items.length); }}><ChevronRight className="size-7" /></button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function Services() {
  const s = useDemo();
  return (
    <section id="servicios" className="scroll-mt-28 py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <p className="eyebrow">Servicios</p>
        <h2 className="mt-4 max-w-3xl font-display text-5xl md:text-7xl">Sesiones pensadas para cada historia</h2>
        <div className="mt-16 border-t border-line">
          {(s?.catalog.services ?? []).filter((x) => x.active).map((sv, i) => {
            const pkgs = s!.catalog.packages.filter((p) => p.serviceId === sv.id && p.active);
            const from = Math.min(...pkgs.map((p) => p.price));
            return (
              <a key={sv.id} href="#paquetes" className="group grid grid-cols-12 items-center gap-4 border-b border-line py-6 md:py-8">
                <span className="col-span-1 font-display text-xl text-taupe tabular">{String(i + 1).padStart(2, "0")}</span>
                <span className="col-span-11 font-display text-3xl transition group-hover:translate-x-1 md:col-span-4 md:text-5xl">{sv.name}</span>
                <span className="col-span-12 text-sm text-ink-soft md:col-span-4">{sv.description}</span>
                <span className="col-span-8 text-sm md:col-span-2 md:text-right">Desde <span className="font-semibold tabular">{money(from)}</span></span>
                <span className="col-span-4 flex justify-end md:col-span-1"><Photo id={SERVICE_IMG[sv.id] ?? "ret-1"} ratio={1} label={false} className="w-14 transition duration-500 group-hover:w-20" /></span>
              </a>
            );
          })}
          {!s ? <Skeleton className="h-72" /> : null}
        </div>
        <p className="mt-4 text-xs text-ink-soft">Precios de ejemplo, pendientes de validación.</p>
      </div>
    </section>
  );
}

function Packages() {
  const s = useDemo();
  const [svc, setSvc] = useState("sv-retrato");
  if (!s) return <Skeleton className="mx-auto my-24 h-96 max-w-[1400px]" />;
  const services = s.catalog.services.filter((x) => x.active);
  const pkgs = s.catalog.packages.filter((p) => p.serviceId === svc && p.active);
  return (
    <section id="paquetes" className="scroll-mt-28 bg-sand-soft py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow">Paquetes</p>
            <h2 className="mt-4 font-display text-5xl md:text-6xl">Elige tu sesión</h2>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft">
              Apartas tu fecha con un anticipo del {s.catalog.settings.depositPct}%. Cada fotografía adicional a las incluidas cuesta {money(s.catalog.settings.extraPhotoPrice)}.
            </p>
            <ul className="mt-8 space-y-1" role="tablist" aria-label="Servicio">
              {services.map((sv) => (
                <li key={sv.id}>
                  <button role="tab" aria-selected={svc === sv.id} onClick={() => setSvc(sv.id)} className={cn("flex w-full cursor-pointer items-center justify-between py-2 text-left text-[0.95rem] transition", svc === sv.id ? "text-ink" : "text-ink-soft hover:text-ink")}>
                    {sv.name}
                    <span className={cn("h-px transition-all", svc === sv.id ? "w-10 bg-ink" : "w-0")} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-2 md:col-span-8 lg:grid-cols-3">
            {pkgs.map((p) => (
              <div key={p.id} className={cn("flex flex-col p-7", p.featured ? "bg-charcoal text-ivory" : "bg-ivory")}>
                <div className="flex items-center justify-between">
                  <p className={cn("eyebrow", p.featured && "text-ivory/55")}>{p.durationMin} min</p>
                  {p.featured ? <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-sand">Recomendado</span> : null}
                </div>
                <p className="mt-6 font-display text-4xl">{p.name}</p>
                <p className="mt-2 font-display text-3xl tabular">{money(p.price)}</p>
                <ul className={cn("mt-6 space-y-2 text-sm", p.featured ? "text-ivory/75" : "text-ink-soft")}>
                  {p.highlights.map((h) => (
                    <li key={h}>— {h}</li>
                  ))}
                </ul>
                <Button variant={p.featured ? "light" : "outline"} className="mt-auto w-full translate-y-0 pt-0" asChild>
                  <Link href={`/portal#reservar=${p.id}`} className="mt-8">
                    Reservar <ArrowRight />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Availability() {
  const s = useDemo();
  const [svc, setSvc] = useState("sv-retrato");
  const [now] = useState(() => new Date());
  if (!s) return <Skeleton className="mx-auto my-24 h-96 max-w-[1400px]" />;
  const pkg = s.catalog.packages.find((p) => p.serviceId === svc && p.featured) ?? s.catalog.packages.find((p) => p.serviceId === svc)!;
  const days = Array.from({ length: 28 }, (_, i) => toISODate(addDays(now, i + 1)));
  const label = { closed: "Cerrado", full: "Lleno", few: "Pocos horarios", open: "Disponible" } as const;
  return (
    <section id="disponibilidad" className="scroll-mt-28 py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Disponibilidad</p>
            <h2 className="mt-4 font-display text-5xl md:text-6xl">Próximas cuatro semanas</h2>
          </div>
          <NativeSelect value={svc} onChange={(e) => setSvc(e.target.value)} className="w-60" aria-label="Tipo de sesión">
            {s.catalog.services.filter((x) => x.active).map((sv) => (
              <option key={sv.id} value={sv.id}>{sv.name}</option>
            ))}
          </NativeSelect>
        </div>
        <div className="mt-12 grid grid-cols-4 gap-px bg-line sm:grid-cols-7">
          {days.map((d) => {
            const a = dayAvailability(s, d, pkg.durationMin, svc, now);
            return (
              <Link
                key={d}
                href={a === "open" || a === "few" ? `/portal#reservar=${pkg.id}` : "#disponibilidad"}
                aria-label={`${fmt.long(d)}: ${label[a]}`}
                className={cn("flex min-h-24 flex-col justify-between bg-ivory p-3 transition", a === "open" || a === "few" ? "hover:bg-paper" : "pointer-events-none text-ink-soft/50")}
              >
                <span className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{fmt.weekday(d)}</span>
                <span className="font-display text-3xl tabular">{Number(d.slice(8))}</span>
                <span className="flex items-center gap-1.5 text-[0.65rem]">
                  <span className={cn("size-1.5 rounded-full", a === "open" ? "bg-olive" : a === "few" ? "bg-taupe" : "bg-ink/15")} />
                  {label[a]}
                </span>
              </Link>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-ink-soft">Calculado con la agenda compartida de la demostración ({pkg.name}, {pkg.durationMin} min). Al reservar en el portal, el horario se bloquea aquí también.</p>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="preguntas" className="scroll-mt-28 bg-paper py-24 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-4">
          <p className="eyebrow">Preguntas frecuentes</p>
          <h2 className="mt-4 font-display text-5xl">Antes de reservar</h2>
        </div>
        <Accordion type="single" collapsible className="md:col-span-8">
          {FAQ.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="font-display text-2xl font-normal">{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function Contact() {
  const s = useDemo();
  const run = useAction();
  const [form, setForm] = useState({ name: "", email: "", serviceId: "sv-retrato", message: "" });
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Escribe tu nombre.");
    const pkg = s?.catalog.packages.find((p) => p.serviceId === form.serviceId && p.featured);
    run((st, now) => upsertLead(st, { name: form.name.trim(), serviceId: form.serviceId, stage: "new", value: pkg?.price ?? 0, source: "Sitio web", note: form.message || "Solicitud desde el formulario de contacto." }, now));
    setSent(true);
    toast.success("Mensaje simulado: el prospecto ya aparece en el CRM del Back Office.");
  };
  return (
    <section id="contacto" className="scroll-mt-28 py-24 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="eyebrow">Contacto</p>
          <h2 className="mt-4 font-display text-5xl md:text-6xl">Conversemos sobre tu sesión</h2>
          <Photo id="studio" ratio={4 / 3} className="mt-10" />
          <dl className="mt-6 space-y-1 text-sm text-ink-soft">
            <div>{BRAND.email} · {BRAND.phone}</div>
            <div>Datos de contacto de ejemplo.</div>
          </dl>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          {sent ? (
            <div className="border-t border-ink pt-8">
              <p className="font-display text-4xl">Gracias, {form.name.split(" ")[0]}.</p>
              <p className="mt-4 text-ink-soft">En la versión real recibirías una respuesta automática con paquetes y disponibilidad. En esta demo, tu solicitud se creó como prospecto en el CRM.</p>
              <div className="mt-8 flex gap-3">
                <Button asChild><Link href="/admin/crm">Ver en el CRM <ArrowUpRight /></Link></Button>
                <Button variant="ghost" onClick={() => { setSent(false); setForm({ name: "", email: "", serviceId: "sv-retrato", message: "" }); }}>Enviar otra</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5 border-t border-ink pt-8">
              <Field label="Nombre" htmlFor="c-name"><Input id="c-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Tu nombre" autoComplete="off" /></Field>
              <Field label="Correo (opcional, no se envía nada)" htmlFor="c-email"><Input id="c-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nombre@ejemplo.com" autoComplete="off" /></Field>
              <Field label="Tipo de sesión" htmlFor="c-svc">
                <NativeSelect id="c-svc" value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
                  {(s?.catalog.services ?? []).map((sv) => <option key={sv.id} value={sv.id}>{sv.name}</option>)}
                </NativeSelect>
              </Field>
              <Field label="Cuéntanos tu idea" htmlFor="c-msg"><Textarea id="c-msg" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
              <Button type="submit" size="lg">Enviar solicitud</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-charcoal text-ivory">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-16 md:grid-cols-12 md:px-10">
        <div className="md:col-span-6">
          <Wordmark sub={false} className="text-3xl" />
          <p className="mt-4 max-w-sm text-sm text-ivory/60">{BRAND.tagline} (texto provisional)</p>
        </div>
        <div className="space-y-2 text-sm md:col-span-3">
          {NAV.map(([id, l]) => <a key={id} href={`#${id}`} className="block text-ivory/70 hover:text-ivory">{l}</a>)}
        </div>
        <div className="space-y-2 text-sm md:col-span-3">
          <Link href="/portal" className="block text-ivory/70 hover:text-ivory">Acceso de clientes</Link>
          <a href={BRAND.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-ivory/70 hover:text-ivory"><Instagram className="size-4" /> {BRAND.instagram}</a>
        </div>
      </div>
      <p className="border-t border-ivory/10 px-5 py-5 text-center text-[0.68rem] text-ivory/45">Prototipo de demostración. Contenido, precios e imágenes de ejemplo.</p>
    </footer>
  );
}

export function SitePage() {
  return (
    <main className="bg-ivory">
      <SiteHeader />
      <Hero />
      <Portfolio />
      <Services />
      <Packages />
      <Availability />
      <Faq />
      <Contact />
      <Footer />
    </main>
  );
}
