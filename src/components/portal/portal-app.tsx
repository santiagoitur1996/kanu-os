"use client";

import { Bell, CalendarDays, CalendarPlus, Home, Loader2, Lock, Package, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { KanuMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/misc";
import { demoAccount } from "@/config/demo";
import { ageInMonths, formatAge, relativeTime } from "@/lib/dates";
import { markNotificationsRead } from "@/lib/demo/engine";
import { byId } from "@/lib/demo/selectors";
import { useDemo, useDemoAction } from "@/lib/demo/store";
import type { DemoState } from "@/lib/demo/types";
import { cn } from "@/lib/utils";
import { BookingFlow } from "./booking-sheet";
import { PhoneSheet } from "./phone-sheet";
import { AccountScreen, BookScreen, ClassesScreen, HomeScreen, PackagesScreen, type Tab } from "./screens";

const SESSION_KEY = "kanu-portal-session";

// Sesión simulada del portal: persiste en localStorage, con respaldo en memoria.
let memorySession = false;
const sessionListeners = new Set<() => void>();
function readSession(): boolean {
  try {
    return window.localStorage.getItem(SESSION_KEY) === "1" || memorySession;
  } catch {
    return memorySession;
  }
}
function subscribeSession(listener: () => void) {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}
function writeSession(v: boolean) {
  memorySession = v;
  try {
    if (v) window.localStorage.setItem(SESSION_KEY, "1");
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* sin persistencia */
  }
  sessionListeners.forEach((l) => l());
}

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Inicio", icon: Home },
  { id: "book", label: "Reservar", icon: CalendarPlus },
  { id: "classes", label: "Mis clases", icon: CalendarDays },
  { id: "packages", label: "Paquetes", icon: Package },
  { id: "account", label: "Cuenta", icon: UserRound },
];

export function PortalApp() {
  const state = useDemo();
  const logged = useSyncExternalStore(subscribeSession, readSession, () => null);
  const setSession = writeSession;

  return (
    <div className="flex flex-1 justify-center gap-14 md:px-8 md:py-10 lg:items-start">
      <Guide />
      <div className="relative flex h-[calc(100dvh-3.5rem)] w-full flex-col overflow-hidden bg-cream md:h-[820px] md:max-h-[calc(100dvh-8rem)] md:w-[400px] md:shrink-0 md:rounded-[2.75rem] md:border-[9px] md:border-ink md:shadow-[0_40px_90px_-35px_rgba(36,51,42,0.55)]">
        {!state || logged === null ? (
          <div className="space-y-4 p-6" aria-busy="true" aria-label="Cargando portal">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-28" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        ) : logged ? (
          <PortalShell state={state} onLogout={() => setSession(false)} />
        ) : (
          <Login onSuccess={() => setSession(true)} />
        )}
      </div>
    </div>
  );
}

function Guide() {
  return (
    <aside className="hidden max-w-sm pt-6 lg:block">
      <p className="eyebrow">Portal de padres · Demo</p>
      <h1 className="mt-4 font-display text-4xl leading-tight">Así lo vivirían las familias de Kanu.</h1>
      <p className="mt-4 leading-relaxed text-ink-soft">Diseñado primero para celular. Cada acción se refleja en el Back Office con los mismos datos.</p>
      <p className="mt-8 text-sm font-semibold">Prueba estos escenarios</p>
      <ul className="mt-3 space-y-2.5 text-sm text-ink-soft">
        {[
          "Reserva con un crédito y observa cómo baja el saldo del paquete.",
          "Paga una clase con la tarjeta de prueba •••• 0002 para ver un rechazo.",
          "Busca una clase llena de Exploración sensorial y únete a la lista de espera.",
          "Cancela una clase: la regla de 12 horas decide si se devuelve el crédito.",
          "Cambia entre Emma y Mateo: solo verás programas para su edad.",
          "Registra un nuevo hijo ficticio y compra un paquete.",
        ].map((t, i) => (
          <li key={t} className="flex gap-3">
            <span className="font-display text-forest tabular">{i + 1}</span>
            {t}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/calendario">Ver en el Back Office</Link>
        </Button>
      </div>
      <p className="mt-6 text-xs text-ink-soft">Tip: abre el Back Office en otra pestaña; los cambios se sincronizan entre pestañas.</p>
    </aside>
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState(demoAccount.email);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto p-7">
      <div className="pt-8">
        <div className="flex items-center gap-2">
          <KanuMark className="size-9" />
          <span className="font-display text-2xl italic text-forest">kanu</span>
        </div>
        <h1 className="mt-10 font-display text-[2.1rem] leading-tight">Hola de nuevo.</h1>
        <p className="mt-2 text-ink-soft">Entra para reservar las clases de tus hijos.</p>
        <form
          className="mt-8 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError(null);
            await new Promise((r) => setTimeout(r, 900));
            setLoading(false);
            if (email.trim().toLowerCase() !== demoAccount.email) {
              setError(`No encontramos esa cuenta. En esta demo usa ${demoAccount.email}.`);
              return;
            }
            onSuccess();
          }}
        >
          <Field label="Correo" htmlFor="login-email">
            <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" aria-invalid={!!error} />
          </Field>
          <Field label="Contraseña" htmlFor="login-pass" hint="Inicio de sesión simulado: no se valida ninguna contraseña.">
            <Input id="login-pass" type="password" value="demostracion" readOnly />
          </Field>
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Lock />}
            {loading ? "Entrando…" : "Entrar"}
          </Button>
        </form>
      </div>
      <p className="mt-8 text-center text-xs text-ink-soft">Cuenta de demostración · Familia ficticia</p>
    </div>
  );
}

function PortalShell({ state, onLogout }: { state: DemoState; onLogout: () => void }) {
  const run = useDemoAction();
  const familyId = state.demoFamilyId;
  const family = byId(state.families, familyId)!;
  const kids = state.children.filter((c) => c.familyId === familyId);
  const [childId, setChildId] = useState(kids[0]?.id ?? "");
  const [tab, setTab] = useState<Tab>("home");
  const [bookParams, setBookParams] = useState<{ programId?: string; date?: string; nonce: number }>({ nonce: 0 });
  const [bookingSession, setBookingSession] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifications = state.notifications.filter((n) => n.audience === "family" && n.familyId === familyId);
  const unread = notifications.filter((n) => !n.read).length;

  // Si el niño seleccionado ya no existe (p. ej. tras restablecer datos), vuelve al primero.
  const activeChild = kids.find((k) => k.id === childId) ?? kids[0];
  if (!activeChild) return null;

  const go = (t: Tab, opts?: { programId?: string; date?: string }) => {
    if (t === "book") setBookParams((p) => ({ ...opts, nonce: p.nonce + 1 }));
    setTab(t);
  };

  const ctx = { state, familyId, childId: activeChild.id, go, openBooking: setBookingSession };
  const firstName = family.tutorName.split(" ")[0];

  return (
    <>
      <header className="border-b border-line bg-cream/95 px-5 pb-3 pt-5 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-soft">Hola, {firstName}</p>
            <p className="font-display text-xl leading-tight">{TABS.find((t) => t.id === tab)?.label}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotifOpen(true);
            }}
            className="relative grid size-10 cursor-pointer place-items-center rounded-full bg-paper"
            aria-label={`Notificaciones${unread ? `, ${unread} sin leer` : ""}`}
          >
            <Bell className="size-4" />
            {unread ? <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-danger text-[0.6rem] font-bold text-paper">{unread}</span> : null}
          </button>
        </div>
        <div className="-mx-5 mt-3 overflow-x-auto px-5 scrollbar-none">
          <div className="flex gap-2" role="radiogroup" aria-label="Seleccionar hijo">
            {kids.map((k) => {
              const on = k.id === activeChild.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setChildId(k.id)}
                  className={cn("flex shrink-0 cursor-pointer items-center gap-2 rounded-full py-1 pl-1 pr-3 transition", on ? "bg-forest text-cream" : "bg-paper")}
                >
                  <span className={cn("grid size-7 place-items-center rounded-full text-xs font-bold", on ? "bg-sand text-ink" : "bg-sage-soft text-forest")}>{k.name[0]}</span>
                  <span className="text-left leading-tight">
                    <span className="block text-xs font-semibold">{k.name}</span>
                    <span className={cn("block text-[0.62rem]", on ? "text-cream/70" : "text-ink-soft")}>{formatAge(ageInMonths(k.birthDate))}</span>
                  </span>
                </button>
              );
            })}
            <button type="button" onClick={() => go("account")} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-dashed border-forest/40 text-forest" aria-label="Registrar a otro hijo">
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5" key={tab + activeChild.id}>
        {tab === "home" ? <HomeScreen {...ctx} /> : null}
        {tab === "book" ? <BookScreen key={bookParams.nonce} {...ctx} initialProgram={bookParams.programId} initialDate={bookParams.date} /> : null}
        {tab === "classes" ? <ClassesScreen {...ctx} /> : null}
        {tab === "packages" ? <PackagesScreen {...ctx} /> : null}
        {tab === "account" ? <AccountScreen {...ctx} onLogout={onLogout} onChildAdded={setChildId} /> : null}
      </main>

      <nav aria-label="Navegación del portal" className="border-t border-line bg-paper px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
        <ul className="grid grid-cols-5">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <li key={t.id}>
                <button type="button" onClick={() => go(t.id)} aria-current={on ? "page" : undefined} className={cn("flex w-full cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1.5 text-[0.62rem] font-semibold transition", on ? "text-forest" : "text-ink-soft")}>
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", on && "bg-sage-soft")}>
                    <t.icon className="size-[1.1rem]" aria-hidden />
                  </span>
                  {t.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <PhoneSheet open={!!bookingSession} onClose={() => setBookingSession(null)} title="Reservar clase">
        {bookingSession ? (
          <BookingFlow
            state={state}
            sessionId={bookingSession}
            childId={activeChild.id}
            onClose={() => setBookingSession(null)}
            onViewClasses={() => {
              setBookingSession(null);
              setTab("classes");
            }}
          />
        ) : null}
      </PhoneSheet>

      <PhoneSheet
        open={notifOpen}
        onClose={() => {
          setNotifOpen(false);
          run((s) => markNotificationsRead(s, "family", familyId));
        }}
        title="Notificaciones"
      >
        <ul className="divide-y divide-line">
          {notifications.length === 0 ? <li className="py-6 text-center text-sm text-ink-soft">Sin notificaciones.</li> : null}
          {notifications.slice(0, 30).map((n) => (
            <li key={n.id} className="flex gap-3 py-3">
              <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : n.tone === "warning" ? "bg-danger" : "bg-forest")} aria-hidden />
              <span>
                <span className="block text-sm font-semibold">{n.title}</span>
                <span className="block text-sm text-ink-soft">{n.body}</span>
                <span className="mt-0.5 block text-[0.68rem] text-ink-soft">{relativeTime(n.createdAt)}</span>
              </span>
            </li>
          ))}
        </ul>
      </PhoneSheet>
    </>
  );
}
