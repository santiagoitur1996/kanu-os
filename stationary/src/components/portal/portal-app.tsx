"use client";

import { CalendarPlus, Camera, Home, Images, LogOut, User, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/brand/logo";
import { Photo } from "@/components/brand/photo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/misc";
import { fmt, parseLocal, relativeTime } from "@/lib/dates";
import { bookingBalance, createClient, galleryMath, setPortalClient } from "@/lib/demo/engine";
import { DEMO_CLIENT_ID } from "@/lib/demo/seed";
import { bookingLabel, clientStats, stageLabel } from "@/lib/demo/selectors";
import { useAction, useDemo } from "@/lib/demo/store";
import type { Booking, DemoState } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn, money } from "@/lib/utils";
import { BookingFlow } from "./booking-flow";
import { SessionDetail } from "./session-detail";
import { SessionStatus } from "./shared";

type Tab = "inicio" | "reservar" | "sesiones" | "galerias" | "cuenta";

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "reservar", label: "Reservar", icon: CalendarPlus },
  { id: "sesiones", label: "Sesiones", icon: Camera },
  { id: "galerias", label: "Galerías", icon: Images },
  { id: "cuenta", label: "Cuenta", icon: User },
];

function Login({ s }: { s: DemoState }) {
  const run = useAction();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  return (
    <div className="flex min-h-[calc(100svh-2.75rem)] flex-col">
      <Photo id="hero-portrait" ratio={false} className="h-[38svh] min-h-56 w-full" label="Placeholder" />
      <div className="flex-1 px-6 pb-10 pt-8">
        <Wordmark className="text-base" sub={false} />
        <h1 className="mt-6 font-display text-5xl leading-none">Tu portal</h1>
        <p className="mt-3 text-sm text-ink-soft">Reserva, paga, firma tu contrato y elige tus fotografías.</p>
        {!creating ? (
          <div className="mt-8 space-y-3">
            <Button size="lg" className="w-full" onClick={() => run((st) => setPortalClient(st, DEMO_CLIENT_ID))}>
              Entrar como Valeria Ortiz (cuenta demo)
            </Button>
            <Button size="lg" variant="outline" className="w-full" onClick={() => setCreating(true)}>
              Crear cuenta nueva
            </Button>
            <p className="pt-2 text-center text-[0.7rem] text-ink-soft">Inicio de sesión simulado: no hay contraseñas ni datos reales. {s.clients.length} clientes ficticios en la demo.</p>
          </div>
        ) : (
          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              const r = run((st, n) => createClient(st, { name: name.trim(), email: "nuevo@ejemplo.com", phone: "+52 00 0000 0000", source: "Sitio web" }, n));
              if (r.ok) run((st) => setPortalClient(st, r.data.id));
            }}
          >
            <Field label="Nombre (ficticio)" htmlFor="p-name">
              <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Ana Pérez" autoComplete="off" />
            </Field>
            <Button type="submit" size="lg" className="w-full" disabled={!name.trim()}>Crear y entrar</Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setCreating(false)}>Volver</Button>
          </form>
        )}
      </div>
    </div>
  );
}

function SessionRow({ s, b, onOpen }: { s: DemoState; b: Booking; onOpen: () => void }) {
  const bal = bookingBalance(s, b);
  return (
    <button type="button" onClick={onOpen} className="flex w-full cursor-pointer items-center gap-4 border-b border-line py-4 text-left">
      <div className="w-12 text-center">
        <p className="text-[0.6rem] uppercase tracking-[0.12em] text-ink-soft">{fmt.month(parseLocal(b.start))}</p>
        <p className="font-display text-3xl leading-none tabular">{parseLocal(b.start).getDate()}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{bookingLabel(s, b)}</p>
        <p className="text-xs text-ink-soft">{fmt.range(b.start, b.durationMin)} · {b.code}</p>
        {bal > 0 ? <p className="mt-0.5 text-xs text-danger">Saldo {money(bal)}</p> : null}
      </div>
      <SessionStatus b={b} />
    </button>
  );
}

function HomeTab({ s, clientId, go, open }: { s: DemoState; clientId: string; go: (t: Tab) => void; open: (b: Booking) => void }) {
  const [now] = useState(() => new Date());
  const client = s.clients.find((c) => c.id === clientId)!;
  const st = clientStats(s, clientId);
  const next = st.bookings.filter((b) => b.status === "confirmed" && parseLocal(b.start) >= now).sort((a, b) => a.start.localeCompare(b.start))[0];
  const activeGallery = st.galleries.find((g) => g.status === "published");
  const active = st.bookings
    .filter((b) => b.status !== "cancelled")
    .map((b) => ({ b, p: s.projects.find((p) => p.id === b.projectId) }))
    .filter((x) => x.p && x.p.stage !== "delivered" && x.p.stage !== "booked");
  return (
    <div className="px-5 pb-12 pt-7">
      <p className="eyebrow">Hola</p>
      <h1 className="mt-1 font-display text-5xl leading-none">{client.name.split(" ")[0]}</h1>

      {next ? (
        <button type="button" onClick={() => open(next)} className="mt-8 block w-full cursor-pointer text-left">
          <Photo id="studio" ratio={16 / 9} label={false}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-ivory">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ivory/75">Próxima sesión · {relativeTime(next.start, now)}</p>
              <p className="mt-1 font-display text-2xl">{bookingLabel(s, next)}</p>
              <p className="text-xs text-ivory/80">{fmt.long(next.start)} · {fmt.range(next.start, next.durationMin)}</p>
            </div>
          </Photo>
          <div className="flex items-center justify-between border-b border-line py-3 text-xs">
            <span className="text-ink-soft">{next.contractSignedAt ? "Contrato aceptado" : "Contrato pendiente"}</span>
            <span className={cn(bookingBalance(s, next) > 0 ? "text-danger" : "text-ink-soft")}>Saldo {money(bookingBalance(s, next))}</span>
          </div>
        </button>
      ) : (
        <div className="mt-8 border border-dashed border-ink/25 p-6 text-center">
          <p className="font-display text-2xl">No tienes sesiones próximas</p>
          <Button className="mt-4" onClick={() => go("reservar")}><CalendarPlus /> Reservar una sesión</Button>
        </div>
      )}

      {activeGallery ? (
        <Link href={`/galerias#${activeGallery.id}`} className="mt-6 flex items-center gap-4 bg-charcoal p-4 text-ivory">
          <Photo id={activeGallery.coverMediaId} ratio={1} label={false} className="w-16 shrink-0" />
          <span className="flex-1">
            <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ivory/60">Galería lista</span>
            <span className="block font-display text-xl">{activeGallery.title}</span>
            <span className="text-xs text-ivory/70">{galleryMath(s, activeGallery).selected} de {galleryMath(s, activeGallery).included} fotografías elegidas</span>
          </span>
        </Link>
      ) : null}

      {st.balance > 0 ? (
        <div className="mt-6 flex items-center justify-between border-y border-line py-4">
          <span className="flex items-center gap-2 text-sm"><Wallet className="size-4 text-ink-soft" /> Saldos pendientes</span>
          <span className="font-display text-2xl tabular text-danger">{money(st.balance)}</span>
        </div>
      ) : null}

      {active.length ? (
        <section className="mt-8">
          <p className="eyebrow mb-2">Proyectos en curso</p>
          {active.map(({ b, p }) => (
            <button key={b.id} type="button" onClick={() => open(b)} className="flex w-full cursor-pointer items-center justify-between border-b border-line py-3 text-left text-sm">
              <span>{bookingLabel(s, b)}</span>
              <span className="text-xs text-olive">{stageLabel(p!.stage)}</span>
            </button>
          ))}
        </section>
      ) : null}
    </div>
  );
}

export function PortalApp() {
  const s = useDemo();
  const run = useAction();
  const [tab, setTab] = useState<Tab>("inicio");
  const [openId, setOpenId] = useState<string | null>(null);
  const [prePkg, setPrePkg] = useState<string | undefined>();
  const [flowKey, setFlowKey] = useState(0);

  useEffect(() => {
    // Enlaces desde el sitio: /portal#reservar o /portal#reservar=<paquete>.
    const h = window.location.hash.slice(1);
    if (h.startsWith("reservar")) {
      // Sincronización única con la URL al montar.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTab("reservar");
      setPrePkg(h.split("=")[1]);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  if (!s) return <div className="mx-auto w-full max-w-[440px] p-5"><Skeleton className="h-[70vh]" /></div>;
  const clientId = s.portalClientId && s.clients.some((c) => c.id === s.portalClientId) ? s.portalClientId : null;

  const content = !clientId ? (
    <Login s={s} />
  ) : openId && s.bookings.some((b) => b.id === openId) ? (
    <SessionDetail s={s} booking={s.bookings.find((b) => b.id === openId)!} onBack={() => setOpenId(null)} />
  ) : tab === "inicio" ? (
    <HomeTab s={s} clientId={clientId} go={setTab} open={(b) => setOpenId(b.id)} />
  ) : tab === "reservar" ? (
    <BookingFlow
      key={flowKey}
      s={s}
      clientId={clientId}
      initialPackageId={prePkg}
      onDone={() => { setTab("inicio"); setFlowKey((k) => k + 1); setPrePkg(undefined); }}
      onViewSession={(b) => { setOpenId(b.id); setTab("sesiones"); setFlowKey((k) => k + 1); setPrePkg(undefined); }}
    />
  ) : tab === "sesiones" ? (
    <SessionsTab s={s} clientId={clientId} open={(b) => setOpenId(b.id)} />
  ) : tab === "galerias" ? (
    <GalleriesTab s={s} clientId={clientId} />
  ) : (
    <AccountTab s={s} clientId={clientId} onLogout={() => { run((st) => setPortalClient(st, null)); setTab("inicio"); setOpenId(null); }} />
  );

  return (
    <div className="flex flex-1 justify-center bg-sand-soft md:py-8">
      <div className="relative flex w-full max-w-[440px] flex-col bg-ivory md:min-h-[780px] md:shadow-[0_30px_80px_-40px_rgba(37,37,34,0.45)]">
        <main className={cn("flex-1", clientId && "pb-16")}>{content}</main>
        {clientId ? (
          <nav aria-label="Portal" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory md:sticky">
            <ul className="mx-auto grid max-w-[440px] grid-cols-5">
              {TABS.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => { setTab(t.id); setOpenId(null); }}
                    aria-current={tab === t.id && !openId ? "page" : undefined}
                    className={cn("flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-[0.62rem] font-semibold transition", tab === t.id ? "text-ink" : "text-ink-soft/70 hover:text-ink")}
                  >
                    <t.icon className="size-[18px]" strokeWidth={tab === t.id ? 2 : 1.5} />
                    {t.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
      {clientId ? <LiveFeed s={s} clientId={clientId} /> : null}
    </div>
  );
}

function SessionsTab({ s, clientId, open }: { s: DemoState; clientId: string; open: (b: Booking) => void }) {
  const [now] = useState(() => new Date());
  const all = s.bookings.filter((b) => b.clientId === clientId);
  const upcoming = all.filter((b) => b.status === "confirmed" && parseLocal(b.start) >= now).sort((a, b) => a.start.localeCompare(b.start));
  const past = all.filter((b) => !upcoming.includes(b)).sort((a, b) => b.start.localeCompare(a.start));
  return (
    <div className="px-5 pb-12 pt-7">
      <h1 className="font-display text-5xl">Mis sesiones</h1>
      <p className="eyebrow mt-8">Próximas</p>
      {upcoming.length ? upcoming.map((b) => <SessionRow key={b.id} s={s} b={b} onOpen={() => open(b)} />) : <p className="py-4 text-sm text-ink-soft">Sin sesiones próximas.</p>}
      <p className="eyebrow mt-8">Historial</p>
      {past.length ? past.map((b) => <SessionRow key={b.id} s={s} b={b} onOpen={() => open(b)} />) : <p className="py-4 text-sm text-ink-soft">Aún no hay historial.</p>}
    </div>
  );
}

function GalleriesTab({ s, clientId }: { s: DemoState; clientId: string }) {
  const list = s.galleries.filter((g) => g.clientId === clientId && g.status !== "draft");
  const label = { draft: "Borrador", published: "Por elegir", confirmed: "Selección enviada", delivered: "Entregada" } as const;
  return (
    <div className="px-5 pb-12 pt-7">
      <h1 className="font-display text-5xl">Galerías</h1>
      <div className="mt-6 space-y-6">
        {list.length ? (
          list.map((g) => (
            <Link key={g.id} href={`/galerias#${g.id}`} className="block">
              <Photo id={g.coverMediaId} ratio={3 / 2} label={false} />
              <div className="mt-2 flex items-baseline justify-between">
                <p className="font-display text-2xl">{g.title}</p>
                <p className="text-xs text-olive">{label[g.status]}</p>
              </div>
              <p className="text-xs text-ink-soft">{g.photos.length} fotografías · {g.favorites.length} favoritas</p>
            </Link>
          ))
        ) : (
          <p className="text-sm text-ink-soft">Tus galerías aparecerán aquí después de tu sesión.</p>
        )}
      </div>
    </div>
  );
}

function AccountTab({ s, clientId, onLogout }: { s: DemoState; clientId: string; onLogout: () => void }) {
  const c = s.clients.find((x) => x.id === clientId)!;
  const st = clientStats(s, clientId);
  const pays = s.payments.filter((p) => p.clientId === clientId).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div className="px-5 pb-12 pt-7">
      <h1 className="font-display text-5xl">{c.name}</h1>
      <p className="mt-2 text-sm text-ink-soft">{c.email} · {c.phone}</p>
      <dl className="mt-6 grid grid-cols-2 border-y border-line py-4">
        <div><dt className="text-xs text-ink-soft">Pagado a la fecha</dt><dd className="font-display text-2xl tabular">{money(st.lifetime)}</dd></div>
        <div><dt className="text-xs text-ink-soft">Saldo pendiente</dt><dd className="font-display text-2xl tabular">{money(st.balance)}</dd></div>
      </dl>
      <p className="eyebrow mt-8">Pagos</p>
      <ul>
        {pays.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 border-b border-line py-3 text-sm">
            <span className="min-w-0">
              <span className="block truncate">{p.note}</span>
              <span className="text-xs text-ink-soft">{fmt.date(p.at)} · {p.method}</span>
            </span>
            <span className={cn("shrink-0 tabular", p.status === "declined" ? "text-danger line-through" : p.amount < 0 ? "text-olive" : "")}>{money(p.amount)}</span>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="mt-8 w-full" onClick={onLogout}><LogOut /> Cerrar sesión</Button>
    </div>
  );
}

/** Panel lateral (escritorio): lo que el Back Office registra en tiempo real. */
function LiveFeed({ s, clientId }: { s: DemoState; clientId: string }) {
  const now = useNow();
  const items = s.notifications.slice(0, 8);
  return (
    <aside className="sticky top-20 ml-8 hidden h-fit w-72 xl:block" aria-label="Actividad en el Back Office">
      <p className="eyebrow">En el Back Office</p>
      <p className="mt-2 text-xs text-ink-soft">Cada acción del portal se registra al instante. Mensajes simulados: no se envía nada.</p>
      <ul className="mt-5 space-y-4">
        {items.map((n) => (
          <li key={n.id} className={cn("border-l-2 pl-3", n.clientId === clientId ? "border-olive" : "border-line")}>
            <p className="text-xs font-semibold">{n.title}</p>
            <p className="text-xs text-ink-soft">{n.body}</p>
            <p className="mt-0.5 text-[0.65rem] text-ink-soft/70">{n.channel === "sistema" ? "Sistema" : n.channel === "email" ? "Correo (simulado)" : "WhatsApp (simulado)"} · {relativeTime(n.at, now)}</p>
          </li>
        ))}
      </ul>
      <Button asChild variant="outline" size="sm" className="mt-6"><Link href="/admin">Abrir Back Office</Link></Button>
    </aside>
  );
}
