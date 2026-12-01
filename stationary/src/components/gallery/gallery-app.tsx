"use client";

import { ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, Download, Heart, Lock, Maximize2, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/brand/photo";
import { TestCardPicker } from "@/components/portal/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Progress, Skeleton } from "@/components/ui/misc";
import { fmt } from "@/lib/dates";
import { confirmSelection, galleryMath, payExtras, placeOrder, selectFavorites, setPortalClient, toggleFavorite, toggleSelected } from "@/lib/demo/engine";
import { DEMO_CLIENT_ID } from "@/lib/demo/seed";
import { useAction, useDemo } from "@/lib/demo/store";
import type { DemoState, Gallery, TestCardId } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";

const STATUS = { draft: "Borrador", published: "Elige tus fotografías", confirmed: "Selección enviada · en edición final", delivered: "Entregada" } as const;

function useHashId(): [string | null, (id: string | null) => void] {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setId(window.location.hash.slice(1) || null);
    // Sincronización con la URL (sistema externo).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const set = useCallback((next: string | null) => {
    if (next) window.location.hash = next;
    else window.history.pushState(null, "", window.location.pathname);
    setId(next);
    window.scrollTo({ top: 0 });
  }, []);
  return [id, set];
}

export function GalleryApp() {
  const s = useDemo();
  const run = useAction();
  const [id, setId] = useHashId();
  if (!s) return <div className="p-6"><Skeleton className="h-[70vh]" /></div>;
  const clientId = s.portalClientId;
  if (!clientId) {
    return (
      <div className="mx-auto flex max-w-md flex-1 flex-col justify-center px-6 py-20 text-center">
        <Lock className="mx-auto size-5 text-ink-soft" />
        <h1 className="mt-4 font-display text-5xl">Galerías privadas</h1>
        <p className="mt-3 text-sm text-ink-soft">Cada galería es visible solo para su cliente. Inicia sesión (simulada) para continuar.</p>
        <Button size="lg" className="mt-8" onClick={() => run((st) => setPortalClient(st, DEMO_CLIENT_ID))}>Entrar como Valeria Ortiz (demo)</Button>
        <Button variant="link" className="mx-auto mt-4" asChild><Link href="/portal">Ir al portal de clientes</Link></Button>
      </div>
    );
  }
  const galleries = s.galleries.filter((g) => g.clientId === clientId && g.status !== "draft");
  const gallery = galleries.find((g) => g.id === id);
  if (gallery) return <GalleryView s={s} gallery={gallery} onBack={() => setId(null)} />;
  const client = s.clients.find((c) => c.id === clientId);
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-14 md:px-10 md:py-20">
      <p className="eyebrow">Galerías de {client?.name}</p>
      <h1 className="mt-3 font-display text-5xl md:text-7xl">Tus galerías</h1>
      {galleries.length ? (
        <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {galleries.map((g) => {
            const m = galleryMath(s, g);
            return (
              <button key={g.id} type="button" onClick={() => setId(g.id)} className="group cursor-pointer text-left">
                <Photo id={g.coverMediaId} ratio={4 / 5} label={false} className="transition duration-500 group-hover:opacity-90" />
                <p className="mt-4 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-olive">{STATUS[g.status]}</p>
                <p className="mt-1 font-display text-3xl">{g.title}</p>
                <p className="text-sm text-ink-soft">{g.photos.length} fotografías · {m.selected}/{m.included} elegidas{g.publishedAt ? ` · ${fmt.date(g.publishedAt)}` : ""}</p>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-10 text-ink-soft">Aún no tienes galerías publicadas. Aparecerán aquí cuando el estudio publique tu sesión.</p>
      )}
    </div>
  );
}

type Filter = "todas" | "favoritas" | "seleccion" | "finales";

function GalleryView({ s, gallery: g, onBack }: { s: DemoState; gallery: Gallery; onBack: () => void }) {
  const run = useAction();
  const m = galleryMath(s, g);
  const editable = g.status === "published";
  const delivered = g.status === "delivered";
  const [filter, setFilter] = useState<Filter>(delivered ? "finales" : "todas");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [dialog, setDialog] = useState<null | "extras" | "confirm" | "shop" | "download">(null);
  const photos = g.photos.filter((p) => (filter === "favoritas" ? g.favorites.includes(p.id) : filter === "seleccion" || filter === "finales" ? g.selected.includes(p.id) : true));
  const current = lightbox !== null ? photos[lightbox] : null;
  const project = s.projects.find((p) => p.id === g.projectId);

  const fav = (pid: string) => run((st, n) => toggleFavorite(st, g.id, pid, n));
  const sel = (pid: string) => {
    if (!editable) return toast.message(delivered ? "La galería ya fue entregada." : "Tu selección ya fue enviada al estudio.");
    const r = run((st, n) => toggleSelected(st, g.id, pid, n));
    if (r.ok && r.data) {
      const after = g.selected.length + 1;
      if (after === m.included) toast.success(`Completaste las ${m.included} fotografías de tu paquete.`);
      if (after > m.included + g.extrasPaid) toast.message(`Fotografía adicional: ${money(m.price)}`);
    }
  };

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : Math.min(photos.length - 1, i + 1)));
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : Math.max(0, i - 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, photos.length]);

  return (
    <div className="pb-32">
      {/* Portada */}
      <div className="relative">
        <Photo id={g.coverMediaId} ratio={false} className="h-[56svh] min-h-80 w-full" priority sizes="100vw">
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1400px] px-5 pb-10 text-center text-ivory md:px-10">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-ivory/75">Galería privada · Stationary</p>
            <h1 className="mt-3 font-display text-5xl md:text-7xl">{g.title}</h1>
            <p className="mt-3 text-sm text-ivory/80">
              {project ? fmt.long(project.sessionAt) : ""}{g.expiresAt && !delivered ? ` · disponible hasta el ${fmt.dayMonth(g.expiresAt)}` : ""}
            </p>
          </div>
        </Photo>
        <button type="button" onClick={onBack} className="absolute left-4 top-4 flex cursor-pointer items-center gap-1.5 bg-ivory/85 px-3 py-1.5 text-xs font-semibold backdrop-blur">
          <ArrowLeft className="size-3.5" /> Galerías
        </button>
      </div>

      {/* Barra de herramientas */}
      <div className="sticky top-11 z-20 border-b border-line bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 md:px-10">
          <div role="tablist" className="flex gap-5 text-[0.8rem]">
            {(delivered
              ? ([["finales", `Archivos finales (${g.selected.length})`], ["todas", `Previsualizaciones (${g.photos.length})`], ["favoritas", `Favoritas (${g.favorites.length})`]] as const)
              : ([["todas", `Todas (${g.photos.length})`], ["favoritas", `Favoritas (${g.favorites.length})`], ["seleccion", `Selección (${g.selected.length})`]] as const)
            ).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={cn("cursor-pointer border-b pb-1 transition", filter === k ? "border-ink text-ink" : "border-transparent text-ink-soft hover:text-ink")}>
                {label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {editable && g.favorites.length ? <Button size="sm" variant="ghost" onClick={() => run((st, n) => selectFavorites(st, g.id, n), { notify: true })}><Heart /> Seleccionar favoritas</Button> : null}
            <Button size="sm" variant="outline" onClick={() => setDialog("shop")}><ShoppingBag /> Álbumes e impresiones</Button>
            {delivered ? <Button size="sm" onClick={() => setDialog("download")}><Download /> Descargar finales</Button> : null}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pt-6 md:px-10">
        <p className="mb-6 flex items-center gap-2 text-xs text-ink-soft">
          {filter === "finales" ? (
            <><Check className="size-3.5 text-olive" /> Archivos finales: alta resolución, edición completa, sin marca de agua (simulado).</>
          ) : (
            <><Lock className="size-3.5" /> Previsualizaciones en baja resolución con marca de agua. Los archivos finales se entregan después de confirmar tu selección.</>
          )}
        </p>
        {photos.length ? (
          <div className="columns-2 gap-2 md:columns-3 md:gap-3 lg:columns-4">
            {photos.map((p, i) => {
              const isFav = g.favorites.includes(p.id);
              const isSel = g.selected.includes(p.id);
              const final = filter === "finales";
              return (
                <div key={p.id} className="group relative mb-2 break-inside-avoid md:mb-3">
                  <button type="button" onClick={() => setLightbox(i)} className="block w-full cursor-zoom-in" aria-label={`Ver ${p.name} en pantalla completa`}>
                    <Photo id={p.mediaId} label={false} />
                    {!final ? <Watermark /> : null}
                  </button>
                  <span className={cn("pointer-events-none absolute inset-0 ring-inset transition", isSel && !final ? "ring-[3px] ring-ink" : "")} />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-2 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                    <span className="bg-black/35 px-1.5 py-0.5 text-[0.6rem] text-white/90 backdrop-blur-sm">{p.name}</span>
                    <span className="flex gap-1">
                      <IconToggle on={isFav} onClick={() => fav(p.id)} label={isFav ? "Quitar de favoritas" : "Marcar favorita"}><Heart className={cn("size-4", isFav && "fill-current")} /></IconToggle>
                      {!final ? <IconToggle on={isSel} onClick={() => sel(p.id)} label={isSel ? "Quitar de la selección" : "Seleccionar"}><Check className="size-4" /></IconToggle> : <IconToggle on={false} onClick={() => toast.success(`Descarga simulada: ${p.name} (alta resolución).`)} label="Descargar archivo final"><Download className="size-4" /></IconToggle>}
                    </span>
                  </div>
                  {(isFav || isSel) && !final ? (
                    <span className="absolute right-2 top-2 flex gap-1 md:group-hover:opacity-0">
                      {isFav ? <span className="grid size-6 place-items-center rounded-full bg-ivory/90 text-ink"><Heart className="size-3 fill-current" /></span> : null}
                      {isSel ? <span className="grid size-6 place-items-center rounded-full bg-ink text-ivory"><Check className="size-3" /></span> : null}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-16 text-center text-ink-soft">{filter === "favoritas" ? "Marca fotografías con el corazón para encontrarlas aquí." : "Aún no has seleccionado fotografías."}</p>
        )}
      </div>

      {/* Barra de selección */}
      {!delivered ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-charcoal text-ivory">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3 md:px-10">
            <div className="min-w-48 flex-1">
              <p className="text-sm">
                <span className="font-display text-2xl tabular">{m.selected}</span>
                <span className="text-ivory/60"> / {m.included} incluidas</span>
                {m.extras ? <span className="ml-2 text-sand">+{m.extras} adicionales</span> : null}
              </p>
              <div className="mt-1.5 h-0.5 w-full max-w-xs bg-ivory/15"><div className="h-full bg-sand transition-all" style={{ width: `${Math.min(100, (m.selected / Math.max(1, m.included)) * 100)}%` }} /></div>
            </div>
            {g.status === "confirmed" ? (
              <p className="text-sm text-ivory/75">Selección enviada el {fmt.date(g.confirmedAt!)}. Te avisaremos al entregar los archivos finales.</p>
            ) : (
              <div className="flex items-center gap-2">
                {m.unpaidExtras ? (
                  <Button variant="light" onClick={() => setDialog("extras")}>Pagar {m.unpaidExtras} adicionales · {money(m.due)}</Button>
                ) : null}
                <Button variant={m.unpaidExtras ? "ghost" : "light"} className={m.unpaidExtras ? "text-ivory hover:bg-white/10" : ""} disabled={!m.selected} onClick={() => setDialog("confirm")}>
                  Confirmar selección
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* Visor */}
      <AnimatePresence>
        {current ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex flex-col bg-[#161614] text-ivory" role="dialog" aria-label={current.name}>
            <div className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="text-ivory/70 tabular">{lightbox! + 1} / {photos.length} · {current.name}</span>
              <span className="ml-auto flex gap-1">
                <IconToggle dark on={g.favorites.includes(current.id)} onClick={() => fav(current.id)} label="Favorita"><Heart className={cn("size-4", g.favorites.includes(current.id) && "fill-current")} /></IconToggle>
                {editable ? <IconToggle dark on={g.selected.includes(current.id)} onClick={() => sel(current.id)} label="Seleccionar"><Check className="size-4" /></IconToggle> : null}
                <button type="button" onClick={() => document.fullscreenElement ? void document.exitFullscreen() : void document.documentElement.requestFullscreen().catch(() => undefined)} className="cursor-pointer p-2" aria-label="Pantalla completa"><Maximize2 className="size-4" /></button>
                <button type="button" onClick={() => setLightbox(null)} className="cursor-pointer p-2" aria-label="Cerrar"><X className="size-5" /></button>
              </span>
            </div>
            <div className="relative flex-1">
              <AnimatePresence mode="wait">
                <motion.div key={current.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-4 flex items-center justify-center md:inset-x-20">
                  <Photo id={current.mediaId} label={false} className="h-full max-w-full">
                    {filter !== "finales" ? <Watermark large /> : null}
                  </Photo>
                </motion.div>
              </AnimatePresence>
              <button type="button" disabled={lightbox === 0} onClick={() => setLightbox(lightbox! - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer p-2 disabled:opacity-20" aria-label="Anterior"><ChevronLeft className="size-8" /></button>
              <button type="button" disabled={lightbox === photos.length - 1} onClick={() => setLightbox(lightbox! + 1)} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-2 disabled:opacity-20" aria-label="Siguiente"><ChevronRight className="size-8" /></button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ExtrasDialog open={dialog === "extras"} onClose={() => setDialog(null)} s={s} g={g} />
      <ConfirmDialog open={dialog === "confirm"} onClose={() => setDialog(null)} s={s} g={g} onPay={() => setDialog("extras")} />
      <ShopDialog open={dialog === "shop"} onClose={() => setDialog(null)} s={s} g={g} />
      <DownloadDialog open={dialog === "download"} onClose={() => setDialog(null)} g={g} />
    </div>
  );
}

function Watermark({ large }: { large?: boolean }) {
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      <span className={cn("rotate-[-18deg] font-display tracking-[0.3em] text-white/35 mix-blend-overlay", large ? "text-5xl" : "text-lg")}>STATIONARY · PREVIEW</span>
    </span>
  );
}

function IconToggle({ on, onClick, label, children, dark }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={cn("grid size-8 cursor-pointer place-items-center rounded-full transition", on ? (dark ? "bg-ivory text-ink" : "bg-ink text-ivory") : dark ? "text-ivory hover:bg-white/10" : "bg-ivory/90 text-ink hover:bg-ivory")}
    >
      {children}
    </button>
  );
}

function ExtrasDialog({ open, onClose, s, g }: { open: boolean; onClose: () => void; s: DemoState; g: Gallery }) {
  const run = useAction();
  const m = galleryMath(s, g);
  const [card, setCard] = useState<TestCardId>("approved");
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { onClose(); setError(null); } }}>
      <DialogContent title="Fotografías adicionales" description={`Tu paquete incluye ${m.included}. Elegiste ${m.selected}.`}>
        <dl className="space-y-1.5 border-y border-line py-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Adicionales por pagar</dt><dd className="tabular">{m.unpaidExtras}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-soft">Precio unitario</dt><dd className="tabular">{money(m.price)}</dd></div>
          {g.extrasPaid ? <div className="flex justify-between"><dt className="text-ink-soft">Ya pagadas</dt><dd className="tabular">{g.extrasPaid}</dd></div> : null}
          <div className="flex justify-between pt-1 font-semibold"><dt>Total</dt><dd className="tabular">{money(m.due)}</dd></div>
        </dl>
        <div className="mt-5"><TestCardPicker value={card} onChange={setCard} /></div>
        {error ? <p role="alert" className="mt-4 border-l-2 border-danger bg-danger-soft p-3 text-sm text-danger">{error}</p> : null}
        <Button
          size="lg"
          className="mt-5 w-full"
          onClick={() => {
            const r = run((st, n) => payExtras(st, g.id, card, n));
            if (r.ok) { toast.success(r.message); onClose(); setError(null); } else setError(r.message);
          }}
        >
          Pagar {money(m.due)}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDialog({ open, onClose, s, g, onPay }: { open: boolean; onClose: () => void; s: DemoState; g: Gallery; onPay: () => void }) {
  const run = useAction();
  const m = galleryMath(s, g);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent title="Confirmar selección" description="Después de confirmar, el estudio inicia la edición final y ya no podrás modificar la selección.">
        <dl className="space-y-1.5 border-y border-line py-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Fotografías elegidas</dt><dd className="tabular">{m.selected}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-soft">Incluidas en el paquete</dt><dd className="tabular">{m.included}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-soft">Adicionales</dt><dd className="tabular">{m.extras}{m.unpaidExtras ? ` (${m.unpaidExtras} por pagar)` : ""}</dd></div>
        </dl>
        {m.remaining > 0 ? <p className="mt-4 text-sm text-ink-soft">Aún puedes elegir {m.remaining} fotografías sin costo.</p> : null}
        {m.unpaidExtras ? (
          <Button size="lg" className="mt-5 w-full" onClick={onPay}>Pagar adicionales ({money(m.due)})</Button>
        ) : (
          <Button size="lg" className="mt-5 w-full" onClick={() => { run((st, n) => confirmSelection(st, g.id, n), { notify: true }); onClose(); }}>
            Confirmar {m.selected} fotografías
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ShopDialog({ open, onClose, s, g }: { open: boolean; onClose: () => void; s: DemoState; g: Gallery }) {
  const run = useAction();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [card, setCard] = useState<TestCardId>("approved");
  const [error, setError] = useState<string | null>(null);
  const lines = s.catalog.products.map((p) => ({ productId: p.id, qty: qty[p.id] ?? 0, unitPrice: p.price }));
  const total = lines.reduce((a, l) => a + l.qty * l.unitPrice, 0);
  const orders = s.orders.filter((o) => o.galleryId === g.id);
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { onClose(); setError(null); } }}>
      <DialogContent side="right" title="Álbumes e impresiones" description="Compra simulada. Se diseña con tu selección.">
        <ul className="divide-y divide-line border-y border-line">
          {s.catalog.products.map((p) => (
            <li key={p.id} className="flex items-center gap-4 py-4">
              <span className="grid size-12 shrink-0 place-items-center bg-sand-soft">{p.kind === "album" ? <BookOpen className="size-5 text-ink-soft" /> : <ShoppingBag className="size-5 text-ink-soft" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{p.name}</span>
                <span className="block text-xs text-ink-soft">{p.description} · {money(p.price)}</span>
              </span>
              <span className="flex items-center border border-line">
                <button type="button" className="h-8 w-8 cursor-pointer" aria-label={`Menos ${p.name}`} onClick={() => setQty({ ...qty, [p.id]: Math.max(0, (qty[p.id] ?? 0) - 1) })}>−</button>
                <span className="w-6 text-center text-sm tabular">{qty[p.id] ?? 0}</span>
                <button type="button" className="h-8 w-8 cursor-pointer" aria-label={`Más ${p.name}`} onClick={() => setQty({ ...qty, [p.id]: (qty[p.id] ?? 0) + 1 })}>+</button>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-sm font-semibold"><span>Total</span><span className="tabular">{money(total)}</span></p>
        <div className="mt-5"><TestCardPicker value={card} onChange={setCard} /></div>
        {error ? <p role="alert" className="mt-4 border-l-2 border-danger bg-danger-soft p-3 text-sm text-danger">{error}</p> : null}
        <Button
          size="lg"
          className="mt-5 w-full"
          disabled={!total}
          onClick={() => {
            const r = run((st, n) => placeOrder(st, g.id, lines, card, n));
            if (r.ok) { toast.success(r.message); setQty({}); onClose(); } else setError(r.message);
          }}
        >
          Comprar · {money(total)}
        </Button>
        {orders.length ? (
          <div className="mt-8">
            <p className="eyebrow">Pedidos de esta galería</p>
            <ul className="mt-2 space-y-1 text-sm">
              {orders.map((o) => (
                <li key={o.id} className="flex justify-between"><span>{fmt.date(o.at)} · {o.lines.map((l) => `${l.qty}× ${s.catalog.products.find((p) => p.id === l.productId)?.name}`).join(", ")}</span><span className="tabular">{money(o.total)}</span></li>
              ))}
            </ul>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function DownloadDialog({ open, onClose, g }: { open: boolean; onClose: () => void; g: Gallery }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!open) return;
    // Descarga simulada.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(0);
    const id = window.setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 7)), 120);
    return () => window.clearInterval(id);
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent title="Descargar archivos finales" description={`${g.selected.length} fotografías en alta resolución · ZIP simulado`}>
        <Progress value={progress} label="Progreso de la descarga" />
        <p className="mt-3 text-sm text-ink-soft">{progress < 100 ? `Preparando archivo… ${Math.min(100, progress)}%` : "Listo. En la versión real se descargaría un ZIP desde el almacenamiento del estudio."}</p>
        <Button className="mt-6 w-full" disabled={progress < 100} onClick={() => { toast.success("Descarga simulada completada. No se descargó ningún archivo real."); onClose(); }}>
          <Download /> Descargar ZIP (simulado)
        </Button>
      </DialogContent>
    </Dialog>
  );
}
